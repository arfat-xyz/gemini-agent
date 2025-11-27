"use client";

import { OrderStatusEnums } from "@prisma/client";
import { Clock, PackageOpen, Truck, CheckCircle, XCircle } from "lucide-react";

const STATUS = {
  PENDING: { class: "bg-yellow-100 text-yellow-700", icon: Clock },
  PROCESSING: { class: "bg-blue-100 text-blue-700", icon: PackageOpen },
  SHIPPED: { class: "bg-indigo-100 text-indigo-700", icon: Truck },
  DELIVERED: { class: "bg-green-100 text-green-700", icon: CheckCircle },
  CANCELED: { class: "bg-red-100 text-red-700", icon: XCircle },
};

export default function StatusBadge({ status }: { status: OrderStatusEnums }) {
  const item = STATUS[status];
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${item.class}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}
