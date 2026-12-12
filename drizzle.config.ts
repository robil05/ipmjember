import "./src/db/load-env";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "drizzle-kit";

const dbUrl = process.env.DATABASE_URL || "file:./data/ipm-jember.db";

if (dbUrl.startsWith("file:") && !process.env.VERCEL) {
  const filePath = dbUrl.replace(/^file:/, "");
  const dir = path.dirname(path.resolve(process.cwd(), filePath));
  fs.mkdirSync(dir, { recursive: true });
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: dbUrl,
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  },
});
