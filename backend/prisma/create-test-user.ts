import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client.js";

// A one-time helper that adds ONE test user (EMPLOYEE or CUSTOMER only).
// The details come from this PowerShell window only, never from a file.
const name = process.env.TEST_USER_NAME?.trim();
const email = process.env.TEST_USER_EMAIL?.trim().toLowerCase();
const password = process.env.TEST_USER_PASSWORD;
const role = process.env.TEST_USER_ROLE;

if (!name || !email || !password) {
  throw new Error("Set TEST_USER_NAME, TEST_USER_EMAIL and TEST_USER_PASSWORD first.");
}
if (role !== "EMPLOYEE" && role !== "CUSTOMER") {
  throw new Error("TEST_USER_ROLE must be EMPLOYEE or CUSTOMER.");
}
if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
  throw new Error("The password must be 12 to 72 characters long.");
}

const databaseUrl = new URL(process.env.DATABASE_URL ?? "");
const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port) || 3306,
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseUrl.pathname.replace(/^\//, ""),
  connectionLimit: 2,
});
const prisma = new PrismaClient({ adapter });

try {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`User ${email} already exists. Nothing changed.`);
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role,
        isActive: true,
      },
    });
    console.log(`${role} ${email} created.`);
  }
} finally {
  await prisma.$disconnect();
}