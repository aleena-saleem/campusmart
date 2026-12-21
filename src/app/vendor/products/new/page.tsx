import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { NewProductForm } from "./NewProductForm";

export default async function NewProductPage() {
  const session = await getSession();
  if (!session || session.role !== "VENDOR") redirect("/login");

  const vendor = await db.vendor.findUnique({ where: { userId: session.id } });
  if (!vendor || vendor.status !== "APPROVED") redirect("/vendor/dashboard");

  // Load real category IDs from the database
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, icon: true, slug: true },
  });

  return <NewProductForm categories={categories} />;
}
