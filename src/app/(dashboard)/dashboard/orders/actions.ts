// app/(dashboard)/(admin)/admin/orders/actions.ts
"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { OrderStatusEnums, Prisma } from "@prisma/client";

export interface OrderWithRelations {
  id: string;
  user: string;
  product: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatusEnums;
  createdAt: Date;
}

export async function getOrdersData(
  page: number,
  limit: number,
  filters: {
    status?: OrderStatusEnums;
    fromDate?: string;
    toDate?: string;
    search?: string;
  } = {},
) {
  const session = await auth();
  console.log(session?.user?.id);
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = {};

  // Status filter
  if (filters.status) {
    where.status = filters.status;
  }

  // Date range
  if (filters.fromDate || filters.toDate) {
    where.createdAt = {};
    if (filters.fromDate) where.createdAt.gte = new Date(filters.fromDate);
    if (filters.toDate) where.createdAt.lte = new Date(filters.toDate);
  }

  // Search user/product
  if (filters.search) {
    where.OR = [
      { user: { name: { contains: filters.search, mode: "insensitive" } } },
      { product: { name: { contains: filters.search, mode: "insensitive" } } },
    ];
  }

  if (session?.user?.id) {
    where.userId = session.user.id;
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({
      skip,
      take: limit,
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        product: true,
      },
    }),
    db.order.count({ where }),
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
