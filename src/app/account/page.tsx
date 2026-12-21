import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Profile</h1>
        <p className="text-text-muted text-sm mt-1">Manage your personal information</p>
      </div>
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Personal Details</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">First name</label>
              <input readOnly value={session.firstName}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl text-text" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Last name</label>
              <input readOnly value={session.lastName}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl text-text" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-text">Email</label>
              <input readOnly value={session.email} type="email"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl text-text" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-text">Role</label>
              <input readOnly value={session.role}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl text-text" />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button variant="outline" type="button">Edit Profile</Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
