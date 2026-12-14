import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client.js";

// A one-time helper that adds ONE test customer for testing the API.
// The email and password come from this PowerShell window only
// (they are never saved in a file).
const email = process.env.TEST_CUSTOMER_EMAIL?.trim().toLowerCase();
const password = process.env.TEST_CUSTOMER_PASSWORD;

if (!email || !password) {
  throw new Error("Set TEST_CUSTOMER_EMAIL and TEST_CUSTOMER_PASSWORD first.");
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
        name: "Test Customer",
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "CUSTOMER",
        isActive: true,
      },
    });
    console.log(`Test customer ${email} created.`);
  }
} finally {
  await prisma.$disconnect();
}