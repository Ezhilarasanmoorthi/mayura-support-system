import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { isMailConfigured, sendTextMail } from "./mail.service.js";

const BCRYPT_ROUNDS = 12;
const TOKEN_LIFETIME_MS = 30 * 60 * 1000; // 30 minutes
const COOLDOWN_MS = 60 * 1000; // one email per minute per account
const INVALID_LINK_MESSAGE = "This reset link is invalid or has expired.";

// Only this hash is saved in the database, never the key itself.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function buildResetLink(token: string): string {
  const base = (env.corsOrigins[0] ?? "http://localhost:5173").replace(/\/+$/, "");
  return `${base}/reset-password?token=${token}`;
}

async function deliver(email: string, name: string, link: string): Promise<void> {
  if (!isMailConfigured()) {
    if (env.NODE_ENV === "development") {
      // For testing only: the link is shown here when no email service is set up.
      console.log(`[DEV ONLY] Email is not set up. Password reset link for ${email}: ${link}`);
    } else {
      console.error("A password reset email was not sent because email is not set up.");
    }
    return;
  }

  const text = [
    `Hello ${name},`,
    "",
    "We received a request to reset your Mayura Support password.",
    "Open this link to choose a new password. It works once and expires in 30 minutes:",
    "",
    link,
    "",
    "If you did not ask for this, you can ignore this email. Your password stays the same.",
  ].join("\n");

  await sendTextMail(email, "Reset your Mayura Support password", text);
}

// Always finishes quietly. The caller gives the same answer whether or not the account exists.
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, isActive: true },
  });
  if (!user || !user.isActive) {
    return;
  }

  // At most one email per minute for each account.
  const recent = await prisma.passwordResetToken.findFirst({
    where: { userId: user.id, createdAt: { gt: new Date(Date.now() - COOLDOWN_MS) } },
    select: { id: true },
  });
  if (recent) {
    return;
  }

  const token = randomBytes(32).toString("hex"); // 64 characters
  const tokenHash = hashToken(token);

  // Older links stop working, and the new one is saved.
  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS),
      },
    }),
  ]);

  // Sent in the background, so the answer takes the same time for every email.
  void deliver(user.email, user.name, buildResetLink(token)).catch((error: unknown) => {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`Could not send the password reset email (${reason}).`);
  });
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  // A real key is always 64 letters and digits.
  if (!/^[0-9a-f]{64}$/.test(token)) {
    throw new AppError(400, INVALID_LINK_MESSAGE);
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      id: true,
      userId: true,
      usedAt: true,
      expiresAt: true,
      user: { select: { isActive: true } },
    },
  });

  // The same message for every problem, so nothing is revealed.
  if (
    !record ||
    record.usedAt !== null ||
    record.expiresAt.getTime() < Date.now() ||
    !record.user.isActive
  ) {
    throw new AppError(400, INVALID_LINK_MESSAGE);
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await prisma.$transaction(async (tx) => {
    // Only the first use of the link can win.
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new AppError(400, INVALID_LINK_MESSAGE);
    }

    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });

    // Any other open links of this account stop working too.
    await tx.passwordResetToken.updateMany({
      where: { userId: record.userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  });
}