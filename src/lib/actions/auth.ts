"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, getSession } from "@/lib/auth";
import { RegisterSchema, LoginSchema, UpdateProfileSchema } from "@/lib/validations";

export type ActionResult = { error?: string; success?: boolean };
export type UpdateProfileResult = ActionResult & { becameVendor?: boolean };

// ── Register ──────────────────────────────────────────────────────────────────
export async function registerAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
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

    if (role === "VENDOR") {
      const slug = `${firstName}-${lastName}-${user.id.slice(-6)}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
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
      id:        user.id,
      email:     user.email,
      firstName: user.firstName,
      lastName:  user.lastName,
      role:      user.role as "BUYER" | "VENDOR" | "ADMIN",
    });

    redirect(role === "VENDOR" ? "/vendor/dashboard" : "/account");
  } catch (err: unknown) {
    // redirect() throws — let it propagate
    if (err instanceof Error && err.message === "NEXT_REDIRECT") throw err;
    console.error("Register error:", err);
    return { error: "Registration failed. Please check your details and try again." };
  }
}

// ── Login ─────────────────────────────────────────────────────────────────────
export async function loginAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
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
      id:        user.id,
      email:     user.email,
      firstName: user.firstName,
      lastName:  user.lastName,
      role:      user.role as "BUYER" | "VENDOR" | "ADMIN",
    });

    const dest =
      user.role === "ADMIN"  ? "/admin" :
      user.role === "VENDOR" ? "/vendor/dashboard" :
      "/account";

    redirect(dest);
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "NEXT_REDIRECT") throw err;
    console.error("Login error:", err);
    return { error: "Sign in failed. Please try again." };
  }
}

// ── Update profile (and optional BUYER → VENDOR upgrade) ──────────────────────
export async function updateProfileAction(
  _prev: UpdateProfileResult,
  formData: FormData
): Promise<UpdateProfileResult> {
  try {
    const session = await getSession();
    if (!session) return { error: "Please sign in to update your profile." };

    const raw = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      becomeVendor: formData.get("becomeVendor") === "on",
      storeName: (formData.get("storeName") as string | null) ?? undefined,
    };

    const parsed = UpdateProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    const { firstName, lastName, becomeVendor, storeName } = parsed.data;

    const currentUser = await db.user.findUnique({
      where: { id: session.id },
      select: { id: true, email: true, role: true },
    });
    if (!currentUser) return { error: "Account not found." };

    const shouldUpgradeToVendor = currentUser.role === "BUYER" && becomeVendor;
    const nextRole: "BUYER" | "VENDOR" | "ADMIN" = shouldUpgradeToVendor
      ? "VENDOR"
      : currentUser.role;

    const updatedUser = await db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: currentUser.id },
        data: {
          firstName,
          lastName,
          role: nextRole,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });

      if (shouldUpgradeToVendor) {
        const existingVendor = await tx.vendor.findUnique({
          where: { userId: user.id },
          select: { id: true },
        });
        if (!existingVendor) {
          const finalStoreName = storeName?.trim() || `${firstName} ${lastName}'s Store`;
          const baseSlug = finalStoreName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const slug = `${baseSlug || "store"}-${user.id.slice(-6)}`;

          await tx.vendor.create({
            data: {
              userId: user.id,
              name: finalStoreName,
              slug,
              status: "PENDING",
            },
          });
        }
      }

      return user;
    });

    await createSession({
      id: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      role: updatedUser.role,
    });

    revalidatePath("/account");
    revalidatePath("/vendor/dashboard");
    return { success: true, becameVendor: shouldUpgradeToVendor };
  } catch (err: unknown) {
    console.error("Update profile error:", err);
    return { error: "Failed to update profile. Please try again." };
  }
}

// ── Logout ────────────────────────────────────────────────────────────────────
export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
