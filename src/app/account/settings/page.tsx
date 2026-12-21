import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Settings</h1>
        <p className="text-text-muted text-sm mt-1">Manage your account settings</p>
      </div>
      <Card>
        <CardHeader><h2 className="text-base font-semibold">Change Password</h2></CardHeader>
        <CardBody>
          <form className="flex flex-col gap-4 max-w-sm">
            <Input label="Current password" type="password" placeholder="••••••••" name="current" />
            <Input label="New password" type="password" placeholder="••••••••" name="new" hint="At least 8 characters" />
            <Input label="Confirm new password" type="password" placeholder="••••••••" name="confirm" />
            <Button type="submit" variant="outline">Update Password</Button>
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><h2 className="text-base font-semibold text-red-600">Danger Zone</h2></CardHeader>
        <CardBody>
          <p className="text-sm text-text-muted mb-4">Permanently delete your account and all associated data.</p>
          <Button variant="danger" size="sm">Delete Account</Button>
        </CardBody>
      </Card>
    </div>
  );
}

