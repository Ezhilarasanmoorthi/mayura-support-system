import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client.js";

// A one-time helper that sets a new password for ONE test user.
// The email and password come from this PowerShell window only.
const email = process.env.TEST_USER_EMAIL?.trim().toLowerCase();
const password = process.env.TEST_USER_PASSWORD;

if (!email || !password) {
  throw new Error("Set TEST_USER_EMAIL and TEST_USER_PASSWORD first.");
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
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });

  if (!user) {
    console.log("No user with that email. Nothing changed.");
  } else if (user.role === "ADMIN") {
    console.log("This helper never changes an ADMIN password. Nothing changed.");
  } else {
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log(`Password updated for ${email}.`);
  }
} finally {
  await prisma.$disconnect();
}