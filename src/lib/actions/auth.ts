"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { RegisterSchema, LoginSchema } from "@/lib/validations";

export type ActionResult = { error?: string; success?: boolean };

// ── Register ──────────────────────────────────────────────────────────────────
export async function registerAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    firstName: formData.get("firstName"),
    lastName:  formData.get("lastName"),
    email:     formData.get("email"),
    password:  formData.get("password"),
    role:      formData.get("role"),
  };

  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { firstName, lastName, email, password, role } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with this email already exists." };

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: { firstName, lastName, email, passwordHash, role },
  });

  // If registering as vendor, create a pending vendor profile
  if (role === "VENDOR") {
    const slug = `${firstName}-${lastName}-${user.id.slice(-6)}`
      .toLowerCase()
      .replace(/\s+/g, "-");
    await db.vendor.create({
      data: {
        userId:      user.id,
        name:        `${firstName} ${lastName}'s Store`,
        slug,
        status:      "PENDING",
      },
    });
  }

  await createSession({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName:  user.lastName,
    role:      user.role as "BUYER" | "VENDOR" | "ADMIN",
  });

  redirect(role === "VENDOR" ? "/vendor/dashboard" : "/account");
}

// ── Login ─────────────────────────────────────────────────────────────────────
export async function loginAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email:    formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { email, password } = parsed.data;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return { error: "Invalid email or password." };

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return { error: "Invalid email or password." };

  await createSession({
    id: user.id, email: user.email,
    firstName: user.firstName, lastName: user.lastName,
    role: user.role as "BUYER" | "VENDOR" | "ADMIN",
  });

  const dest =
    user.role === "ADMIN"  ? "/admin" :
    user.role === "VENDOR" ? "/vendor/dashboard" :
    "/account";

  redirect(dest);
}

// ── Logout ────────────────────────────────────────────────────────────────────
export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
