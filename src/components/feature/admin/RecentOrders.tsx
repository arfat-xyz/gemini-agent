"use client";

import { Order } from "@prisma/client";
import StatusBadge from "./StatusBadge";
type IRecentOrders = Pick<Order, "id" | "status"> & {
  user: string;
  product: string;
  totalPrice: number;
};
export default function RecentOrders({ orders }: { orders: IRecentOrders[] }) {
  return (
    <div className="col-span-12 rounded-xl border bg-white p-6 shadow-lg lg:col-span-8">
      <h2 className="mb-6 text-lg font-semibold">Recent Orders</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="text-left text-xs font-medium text-gray-500 uppercase">
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.map((o: IRecentOrders) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-indigo-600">{o.id}</td>
                <td className="px-4 py-4">{o.user}</td>
                <td className="px-4 py-4">{o.product}</td>
                <td className="px-4 py-4">${o.totalPrice.toFixed(2)}</td>
                <td className="px-4 py-4">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <p className="py-6 text-center text-gray-500">No recent orders</p>
        )}
      </div>
    </div>
  );
}
