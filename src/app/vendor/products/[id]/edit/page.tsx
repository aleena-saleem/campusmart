import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateProductAction } from "@/lib/actions/products";
import { EditProductForm } from "./EditProductForm";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await db.product.findUnique({ where: { id }, select: { name: true } });
  return { title: `Edit – ${p?.name ?? "Product"}` };
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "VENDOR") redirect("/login");

  const vendor = await db.vendor.findUnique({ where: { userId: session.id } });
  if (!vendor) redirect("/register");

  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { category: true } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, icon: true, slug: true } }),
  ]);

  if (!product || product.vendorId !== vendor.id) notFound();

  const action = updateProductAction.bind(null, id);

  return (
    <EditProductForm
      product={{
        id:           product.id,
        name:         product.name,
        description:  product.description ?? "",
        // Show price in PKR (divide stored paisa by 100)
        priceInPKR:   product.priceInCents / 100,
        stock:        product.stock,
        categoryId:   product.categoryId,
        status:       product.status,
      }}
      categories={categories}
      action={action}
    />
  );
}
