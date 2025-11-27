"use server";

import { db } from "@/lib/db";
import { startOfDay, subDays } from "date-fns";

export async function getDashboardStats() {
  const totalUsers = await db.user.count();
  const totalProducts = await db.product.count();
  const totalOrders = await db.order.count();

  const revenueAgg = await db.order.aggregate({
    _sum: { totalPrice: true },
  });

  const totalRevenue = revenueAgg._sum.totalPrice || 0;

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
  };
}

export async function getRecentOrders() {
  return await db.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      user: true,
      product: true,
    },
  });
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
