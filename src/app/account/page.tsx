import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.id },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      role: true,
    },
  });
  if (!user) redirect("/login");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Profile</h1>
        <p className="text-text-muted text-sm mt-1">Manage your personal information</p>
      </div>
      <ProfileForm
        firstName={user.firstName}
        lastName={user.lastName}
        email={user.email}
        role={user.role}
      />
    </div>
  );
}
