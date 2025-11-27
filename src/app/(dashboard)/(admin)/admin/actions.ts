"use server";

import { db } from "@/lib/db";
import { startOfDay } from "date-fns";
import { subDays } from "date-fns/subDays";

export async function getSummaryStats() {
  const totalUsers = await db.user.count({
    where: {
      role: "USER",
      emailVerified: { not: null },
    },
  });
  const totalProducts = await db.product.count();
  const totalOrders = await db.order.count();

  const revenueAgg = await db.order.aggregate({
    _sum: { totalPrice: true },
  });

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue: revenueAgg._sum.totalPrice || 0,
  };
}

export async function getOrderStatusSummary() {
  const groups = await db.order.groupBy({
    by: ["status"],
    _count: { status: true },
  });

  const result = {
    PENDING: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELED: 0,
  };

  groups.forEach(g => {
    result[g.status] = g._count.status;
  });

  return result;
}

export async function getLatestOrders() {
  const orders = await db.order.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      product: true,
    },
  });

  return orders.map(o => ({
    id: o.id,
    user: o.user?.name || "Unknown",
    product: o.product?.name || "Unknown",
    quantity: o.quantity,
    totalPrice: o.totalPrice,
    status: o.status,
    createdAt: o.createdAt,
  }));
}
export async function getLast7DaysSales() {
  const data = [];

  for (let i = 0; i < 7; i++) {
    const day = subDays(new Date(), i);

    const orders = await db.order.aggregate({
      where: {
        createdAt: {
          gte: startOfDay(day),
          lt: startOfDay(subDays(day, -1)),
        },
      },
      _sum: {
        totalPrice: true,
      },
    });

    data.push({
      date: day.toISOString().slice(0, 10),
      revenue: orders._sum.totalPrice || 0,
    });
  }

  return data.reverse();
}
