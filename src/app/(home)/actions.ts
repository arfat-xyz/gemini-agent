"use server";

import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function getProducts(
  page: number,
  limit: number,
  search?: string,
) {
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = search
    ? {
        name: {
          contains: search,
          mode: "insensitive",
        },
      }
    : {};

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    db.product.count({ where }),
  ]);

  return {
    products,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
