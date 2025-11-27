"use server";

import { db } from "@/lib/db";
import { OrderStatusEnums } from "@prisma/client";

export interface OrderWithRelations {
  id: string;
  user: string;
  product: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatusEnums;
  createdAt: Date;
}

export async function getOrdersData(page: number, limit: number) {
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    db.order.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        product: true,
      },
    }),
    db.order.count(),
  ]);

  const rows: OrderWithRelations[] = orders.map(o => ({
    id: o.id,
    user: o.user?.name || "Unknown",
    product: o.product?.name || "Unknown",
    quantity: o.quantity,
    totalPrice: o.totalPrice,
    status: o.status,
    createdAt: o.createdAt,
  }));

  return {
    rows,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
