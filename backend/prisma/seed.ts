import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client.js";

const BCRYPT_ROUNDS = 12;

const DEFAULT_CATEGORIES: string[] = [
  "Technical Support",
  "Billing & Payments",
  "Account & Access",
  "Hardware",
  "Software",
  "Network & Connectivity",
  "Feature Request",
  "General Inquiry",
];

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is missing in your .env file.`);
  }
  return value;
}

function validateEmail(email: string): void {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error("SEED_ADMIN_EMAIL is not a valid email address.");
  }
}

function validatePassword(password: string): void {
  const problems: string[] = [];
  if (password.length < 12) problems.push("at least 12 characters");
  if (!/[a-z]/.test(password)) problems.push("a lowercase letter");
  if (!/[A-Z]/.test(password)) problems.push("an uppercase letter");
  if (!/[0-9]/.test(password)) problems.push("a number");
  if (!/[^A-Za-z0-9]/.test(password)) problems.push("a symbol");
  if (problems.length > 0) {
    throw new Error(
      `SEED_ADMIN_PASSWORD is too weak. It needs: ${problems.join(", ")}.`
    );
  }
  // bcrypt only uses the first 72 bytes of a password.
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("SEED_ADMIN_PASSWORD must be 72 bytes or less.");
  }
}

// Build the database connection from DATABASE_URL.
const databaseUrl = new URL(requireEnv("DATABASE_URL"));
const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port) || 3306,
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseUrl.pathname.replace(/^\//, ""),
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function seedCategories(): Promise<void> {
  let created = 0;
  let skipped = 0;

  for (const name of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) {
      skipped++;
      continue;
    }
    await prisma.category.create({ data: { name } });
    created++;
  }

  console.log(`Categories: ${created} created, ${skipped} already existed.`);
}

async function seedAdmin(): Promise<void> {
  const name = requireEnv("SEED_ADMIN_NAME");
  const email = requireEnv("SEED_ADMIN_EMAIL").toLowerCase();
  validateEmail(email);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(
      `Admin user ${email} already exists. Nothing changed (password was not touched).`
    );
    return;
  }

  const password = requireEnv("SEED_ADMIN_PASSWORD");
  validatePassword(password);

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log(`Admin user ${email} created.`);
}

async function main(): Promise<void> {
  await seedCategories();
  await seedAdmin();
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Seed failed:", message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });