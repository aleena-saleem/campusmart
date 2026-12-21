import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";

interface Props { params: Promise<{ orderId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderId } = await params;
  return { title: `Order ${orderId.slice(-8).toUpperCase()}` };
}
export const dynamic = "force-dynamic";

const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function OrderDetailPage({ params }: Props) {
  const { orderId } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: { select: { name: true, images: { take: 1 } } } } } },
  });

  if (!order || order.userId !== session.id) notFound();

  return (
    <div className="flex flex-col gap-6">
      <nav className="flex items-center gap-1.5 text-sm text-text-muted">
        <Link href="/account/orders" className="hover:text-text">My Orders</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-text font-medium font-mono">{orderId.slice(-8).toUpperCase()}</span>
      </nav>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-text">Order Details</h1>
        <Badge variant="warning">{order.status}</Badge>
      </div>

      <Card>
        <CardBody>
          <h2 className="text-base font-semibold mb-4">Items</h2>
          <div className="flex flex-col gap-3">
            {order.items.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-3 bg-bg rounded-xl">
                <div className="w-14 h-14 bg-olive-50 rounded-xl shrink-0 overflow-hidden" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{item.product.name}</p>
                  <p className="text-xs text-text-muted">Qty: {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold">{fmt(item.priceInCents * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between text-sm font-semibold">
            <span>Total</span>
            <span>{fmt(order.totalInCents)}</span>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
