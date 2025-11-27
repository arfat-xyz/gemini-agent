"use client";

import { User, Package, ShoppingCart, DollarSign } from "lucide-react";

const icons = {
  user: User,
  products: Package,
  orders: ShoppingCart,
  revenue: DollarSign,
};

export default function KpiCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: keyof typeof icons;
}) {
  const Icon = icons[icon];

  return (
    <div className="flex flex-col rounded-xl border bg-white p-6 shadow-lg transition-all hover:shadow-xl">
      <div className="mb-4 w-fit rounded-full bg-indigo-600 p-3">
        <Icon className="h-6 w-6 text-white" />
      </div>

      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div className="mt-1 text-3xl font-bold text-gray-900">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
    </div>
  );
}
