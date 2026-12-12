import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";

export type UserRole = "ADMIN" | "PIMPINAN" | "ANGGOTA";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      jabatan: string | null;
      bidang: string | null;
      isActive: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: UserRole;
    jabatan?: string | null;
    bidang?: string | null;
    isActive?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: UserRole;
    jabatan: string | null;
    bidang: string | null;
    isActive: boolean;
  }
}
