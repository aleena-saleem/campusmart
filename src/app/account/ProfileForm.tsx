"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle, Store } from "lucide-react";
import { updateProfileAction } from "@/lib/actions/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ProfileFormProps {
  firstName: string;
  lastName: string;
  email: string;
  role: "BUYER" | "VENDOR" | "ADMIN";
}

export function ProfileForm({ firstName, lastName, email, role }: ProfileFormProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [firstNameValue, setFirstNameValue] = useState(firstName);
  const [lastNameValue, setLastNameValue] = useState(lastName);
  const [becomeVendor, setBecomeVendor] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const openEdit = (enableVendor = false) => {
    setFirstNameValue(firstName);
    setLastNameValue(lastName);
    setBecomeVendor(enableVendor && role === "BUYER");
    setStoreName("");
    setError(null);
    setSuccess(null);
    setEditing(true);
  };

  const handleCancel = () => {
    setFirstNameValue(firstName);
    setLastNameValue(lastName);
    setBecomeVendor(false);
    setStoreName("");
    setError(null);
    setEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData(e.currentTarget);
    const result = await updateProfileAction({}, formData);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.becameVendor) {
      window.dispatchEvent(new Event("campusmart:session-updated"));
      router.push("/vendor/dashboard");
      router.refresh();
      return;
    }

    setEditing(false);
    setSuccess("Profile updated successfully.");
    window.dispatchEvent(new Event("campusmart:session-updated"));
    router.refresh();
  };

  const inputBase =
    "px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl text-text";
  const inputEditable =
    "focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint";

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Personal Details</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="firstName" className="text-sm font-medium text-text">
                First name
              </label>
              <input
                id="firstName"
                name="firstName"
                required
                readOnly={!editing}
                value={editing ? firstNameValue : firstName}
                onChange={(e) => setFirstNameValue(e.target.value)}
                className={`${inputBase} ${editing ? inputEditable : ""}`}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lastName" className="text-sm font-medium text-text">
                Last name
              </label>
              <input
                id="lastName"
                name="lastName"
                required
                readOnly={!editing}
                value={editing ? lastNameValue : lastName}
                onChange={(e) => setLastNameValue(e.target.value)}
                className={`${inputBase} ${editing ? inputEditable : ""}`}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="email" className="text-sm font-medium text-text">
                Email
              </label>
              <input
                id="email"
                readOnly
                value={email}
                type="email"
                className={`${inputBase} opacity-80`}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="role" className="text-sm font-medium text-text">
                Role
              </label>
              <input
                id="role"
                readOnly
                value={role}
                className={`${inputBase} opacity-80`}
              />
            </div>

            {editing && role === "BUYER" && (
              <div className="sm:col-span-2 flex flex-col gap-3 p-4 bg-olive-50 border border-olive-200 rounded-xl">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="becomeVendor"
                    checked={becomeVendor}
                    onChange={(e) => setBecomeVendor(e.target.checked)}
                    className="mt-0.5 accent-olive-700"
                  />
                  <div>
                    <p className="text-sm font-semibold text-text flex items-center gap-1.5">
                      <Store className="w-4 h-4 text-olive-700" />
                      Switch to Vendor account
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      Open a campus store to list products. Your vendor application will be
                      submitted for admin approval.
                    </p>
                  </div>
                </label>

                {becomeVendor && (
                  <div className="flex flex-col gap-1.5 pl-7">
                    <label htmlFor="storeName" className="text-xs font-medium text-text">
                      Store name (optional)
                    </label>
                    <input
                      id="storeName"
                      name="storeName"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      maxLength={80}
                      placeholder={`${firstNameValue || firstName} ${lastNameValue || lastName}'s Store`}
                      className={`${inputBase} bg-surface ${inputEditable}`}
                    />
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="sm:col-span-2 flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="sm:col-span-2 flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="sm:col-span-2 flex justify-end gap-3">
              {editing ? (
                <>
                  <Button variant="outline" type="button" onClick={handleCancel} disabled={pending}>
                    Cancel
                  </Button>
                  <Button type="submit" loading={pending}>
                    {becomeVendor ? "Save & Become Vendor" : "Save Changes"}
                  </Button>
                </>
              ) : (
                <Button variant="outline" type="button" onClick={() => openEdit(false)}>
                  Edit Profile
                </Button>
              )}
            </div>
          </form>
        </CardBody>
      </Card>

      {!editing && role === "BUYER" && (
        <Card>
          <CardBody className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-olive-50 shrink-0">
                <Store className="w-5 h-5 text-olive-700" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text">Want to sell on CampusMart?</h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Upgrade your buyer account to a vendor account and apply to open your own store.
                </p>
              </div>
            </div>
            <Button type="button" variant="primary" size="sm" onClick={() => openEdit(true)}>
              Become a Vendor
            </Button>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
