import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, type UserRecord } from "@/db/schema";
import { normalizeUserRole, type UserRole } from "@/lib/constants";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function isDevLoginEnabled(): boolean {
  return process.env.NODE_ENV === "development" &&
    process.env.ENABLE_DEV_LOGIN === "true" &&
    !process.env.VERCEL &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(process.env.NEXTAUTH_URL ?? "");
}

function getAdminEmailSet(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || "";
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

const providers: NextAuthOptions["providers"] = [];

if (isGoogleAuthConfigured()) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!.trim(),
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    })
  );
}

if (isDevLoginEnabled()) {
  providers.push(
    CredentialsProvider({
      id: "demo-login",
      name: "Demo Login Lokal",
      credentials: {
        email: { label: "Email", type: "email" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        if (!email) return null;

        const [existing] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        if (!existing) return null;
        if (!existing.isActive) {
          throw new Error("AccountDisabled");
        }

        return {
          id: existing.id,
          email: existing.email,
          name: existing.name,
          image: existing.image,
          role: normalizeUserRole(existing.role),
          jabatan: existing.jabatan,
          bidang: existing.bidang,
          isActive: existing.isActive,
        };
      },
    })
  );
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && (profile as { email_verified?: boolean } | undefined)?.email_verified !== true) return false;
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;

      const adminEmails = getAdminEmailSet();
      const now = new Date();

      const [existing] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existing) {
        if (!existing.isActive) {
          return "/login?error=AccountDisabled";
        }

        const normalized = normalizeUserRole(existing.role);
        const nextRole: UserRole = adminEmails.has(email) ? "ADMIN" : normalized;
        if (account?.provider === "google" || existing.role !== nextRole) {
          await db
            .update(users)
            .set({
              image: existing.image || user.image || null,
              role: nextRole,
              updatedAt: now,
            })
            .where(eq(users.id, existing.id));
        }

        return true;
      }

      const initialRole: UserRole = adminEmails.has(email) ? "ADMIN" : "USER";
      await db.insert(users).values({
        id: `usr-${crypto.randomUUID()}`,
        email,
        name: user.name?.trim() || email.split("@")[0],
        image: user.image || null,
        role: initialRole,
        jabatan: initialRole === "ADMIN" ? "Admin PD IPM Jember" : null,
        bidang: null,
        asalPimpinan: "PD IPM Kabupaten Jember",
        bio: null,
        phone: null,
        instagram: null,
        isActive: true,
        showInLeadership: false,
        leadershipOrder: 100,
        createdAt: now,
        updatedAt: now,
      });

      return true;
    },

    async jwt({ token, user }) {
      const email = (user?.email || token.email)?.trim().toLowerCase();
      if (!email) return token;

      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (dbUser) {
        token.id = dbUser.id;
        token.email = dbUser.email;
        token.name = dbUser.name;
        token.picture = dbUser.image;
        token.role = normalizeUserRole(dbUser.role);
        token.jabatan = dbUser.jabatan;
        token.bidang = dbUser.bidang;
        token.isActive = dbUser.isActive;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name ?? session.user.name;
        session.user.image =
          (typeof token.picture === "string" ? token.picture : null) ??
          session.user.image;
        session.user.role = normalizeUserRole(token.role);
        session.user.jabatan = token.jabatan ?? null;
        session.user.bidang = token.bidang ?? null;
        session.user.isActive = token.isActive ?? true;
      }
      return session;
    },
  },
};

export async function getCurrentUser(): Promise<UserRecord | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user || !user.isActive) return null;
  return {
    ...user,
    role: normalizeUserRole(user.role),
  };
}

type GuardResult =
  | { user: UserRecord; error?: never }
  | { user?: never; error: NextResponse };

export async function requireAuth(): Promise<GuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireAdmin(): Promise<GuardResult> {
  const auth = await requireAuth();
  if (auth.error) return auth;

  if (auth.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Akses ditolak. Khusus Admin PD IPM Jember." },
        { status: 403 }
      ),
    };
  }

  return auth;
}
