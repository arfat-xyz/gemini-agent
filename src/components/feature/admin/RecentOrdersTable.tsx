"use client";

import { Order, Product, User } from "@prisma/client";

export default function RecentOrdersTable({
  orders,
}: {
  orders: (Order & { user?: User; product?: Product } & {
    quantity: number;
    totalPrice: number;
  })[];
}) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-neutral-900">
      <h2 className="mb-4 text-xl font-semibold">Recent Orders</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-2">User</th>
            <th className="pb-2">Product</th>
            <th className="pb-2">Qty</th>
            <th className="pb-2">Total</th>
            <th className="pb-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {orders.map(o => (
            <tr key={o.id} className="border-b">
              <td className="py-2">{o.user?.name || "N/A"}</td>
              <td className="py-2">{o.product?.name || "N/A"}</td>
              <td className="py-2">{o.quantity}</td>
              <td className="py-2">${o.totalPrice.toFixed(2)}</td>
              <td className="py-2">{o.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
