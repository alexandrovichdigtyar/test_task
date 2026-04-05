import { existsSync, copyFileSync } from "fs";
import { execSync } from "child_process";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SERVER = join(ROOT, "server");
const ENV_FILE = join(SERVER, ".env");
const ENV_EXAMPLE = join(SERVER, ".env.example");
const DB_FILE = join(SERVER, "prisma", "dev.db");

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: "inherit" });

if (!existsSync(ENV_FILE)) {
  copyFileSync(ENV_EXAMPLE, ENV_FILE);
  console.log("✅ Created server/.env from .env.example");
  console.log("   → Add your OPENAI_API_KEY to server/.env for AI features\n");
}

if (!existsSync(DB_FILE)) {
  console.log("📦 Creating database...");
  run("npx prisma db push", SERVER);
  console.log("🌱 Seeding demo data...");
  run("npm run db:seed", SERVER);
  console.log("✅ Database ready\n");
}
