import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __libsqlClient?: Client;
  __drizzleDb?: LibSQLDatabase<typeof schema>;
};

function resolveDatabaseUrl(): string {
  const url = process.env.DATABASE_URL || "file:./data/ipm-jember.db";
  if (url.startsWith("file:")) {
    const relativePath = url.replace(/^file:/, "");
    const absPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), relativePath);
    if (!process.env.VERCEL) {
      fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(absPath), { recursive: true });
    }
    return `file:${absPath.replace(/\\/g, "/")}`;
  }
  return url;
}

function createDbInstance() {
  const url = resolveDatabaseUrl();
  const client =
    globalForDb.__libsqlClient ??
    createClient({
      url,
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });

  const instance = globalForDb.__drizzleDb ?? drizzle(client, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__libsqlClient = client;
    globalForDb.__drizzleDb = instance;
  }

  return instance;
}

export const db = createDbInstance();
