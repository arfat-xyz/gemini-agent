import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { tool } from "langchain";
import z from "zod";
export const RangeEnum = z.enum([
  "today",
  "yesterday",
  "this_week",
  "last_week",
  "this_month",
  "last_month",
  "this_year",
  "last_year",
]);
export type RangeType = z.infer<typeof RangeEnum>;

export const getUserOrdersByRangeAndStatus = tool(
  async ({ range, status }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const whereClause: Prisma.OrderWhereInput = {
      userId: session?.user?.id,
      createdAt: { gte: from, lte: to },
    };

    // Apply status filter only if not "all"
    if (status !== "all") {
      whereClause.status = status;
    }

    const orders = await db.order.findMany({
      where: whereClause,
      include: {
        product: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      range,
      status,
      totalOrders: orders.length,
      orders: orders.map(o => ({
        orderId: o.id,
        status: o.status,
        productName: o.product.name,
        quantity: o.quantity,
        totalPrice: o.totalPrice,
        createdAt: o.createdAt,
      })),
    };
  },
  {
    name: "get_user_orders_by_range_and_status",
    description:
      "Returns all orders for the user filtered by date range and order status. Use status='all' to show every order.",
    schema: z.object({
      range: RangeEnum,
      status: z.enum([
        "all",
        "PENDING",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELED",
      ]),
    }),
  },
);

export const checkProductAvailability = tool(
  async ({ productName }) => {
    const product = await db.product.findFirst({
      where: { name: { contains: productName, mode: "insensitive" } },
    });

    if (!product) return { available: false, message: "Product not found" };

    return {
      available: product.quantity > 0,
      stock: product.quantity,
      productName: product.name,
    };
  },
  {
    name: "check_product_availability",
    description: "Checks if a product is in stock",
    schema: z.object({
      productName: z.string(),
    }),
  },
);
export const getProductDetails = tool(
  async ({ productName }) => {
    const product = await db.product.findFirst({
      where: { name: { contains: productName, mode: "insensitive" } },
    });

    return { product };
  },
  {
    name: "get_product_details",
    description: "Returns detailed product info",
    schema: z.object({
      productName: z.string(),
    }),
  },
);
export const getUserTotalMoneyByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const now = new Date();
    const from = new Date();

    if (range === "week") from.setDate(now.getDate() - 7);
    if (range === "month") from.setMonth(now.getMonth() - 1);
    if (range === "year") from.setFullYear(now.getFullYear() - 1);

    const result = await db.order.aggregate({
      _sum: { totalPrice: true },
      where: {
        userId: session.user.id,
        createdAt: { gte: from },
      },
    });

    return {
      range,
      totalMoney: result._sum?.totalPrice ?? 0,
    };
  },
  {
    name: "get_user_total_money_by_range",
    description: "Returns total money spent in a time range",
    schema: z.object({
      range: z.enum(["week", "month", "year"]),
    }),
  },
);
export const getUserLastMonthCost = tool(
  async () => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const now = new Date();
    const from = new Date();
    from.setMonth(now.getMonth() - 1);

    const spent = await db.order.aggregate({
      where: {
        userId: session?.user?.id,
        createdAt: { gte: from },
        status: { not: "CANCELED" },
      },
      _sum: { totalPrice: true },
    });

    return {
      timeframe: "last_month",
      totalSpent: spent._sum.totalPrice ?? 0,
    };
  },
  {
    name: "get_user_last_month_cost",
    description: "Returns total money the user spent last month.",
    schema: z.object({}),
  },
);
export function getRangeDates(range: RangeType) {
  const now = new Date();
  let from = new Date();
  let to = new Date();

  switch (range) {
    case "today":
      from.setHours(0, 0, 0, 0);
      return { from, to };

    case "yesterday":
      from.setDate(now.getDate() - 1);
      from.setHours(0, 0, 0, 0);
      to = new Date(from);
      to.setHours(23, 59, 59, 999);
      return { from, to };

    case "this_week":
      const day = now.getDay();
      const diff = now.getDate() - day;
      from = new Date(now.setDate(diff));
      from.setHours(0, 0, 0, 0);
      return { from, to };

    case "last_week":
      const currentDay = now.getDay();
      const startOfThisWeek = now.getDate() - currentDay;
      from = new Date(now.setDate(startOfThisWeek - 7));
      from.setHours(0, 0, 0, 0);
      to = new Date(from);
      to.setDate(to.getDate() + 6);
      to.setHours(23, 59, 59, 999);
      return { from, to };

    case "this_month":
      from = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from, to };

    case "last_month":
      from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      to = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from, to };

    case "this_year":
      from = new Date(now.getFullYear(), 0, 1);
      return { from, to };

    case "last_year":
      from = new Date(now.getFullYear() - 1, 0, 1);
      to = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      return { from, to };

    default:
      return { from: new Date(0), to: new Date() };
  }
}
export const getUserOrderCountByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const count = await db.order.count({
      where: {
        userId: session?.user?.id,
        createdAt: { gte: from, lte: to },
      },
    });

    return { range, count };
  },
  {
    name: "get_user_order_count_by_range",
    description:
      "Returns how many orders the logged-in user placed in a given time range.",
    schema: z.object({
      range: RangeEnum,
    }),
  },
);

export const getUserSpentAmountByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const spent = await db.order.aggregate({
      where: {
        userId: session?.user?.id,
        status: { not: "CANCELED" },
        createdAt: { gte: from, lte: to },
      },
      _sum: { totalPrice: true },
    });

    return {
      range,
      totalSpent: spent._sum.totalPrice ?? 0,
    };
  },
  {
    name: "get_user_spent_amount_by_range",
    description: "Returns total money spent by the user in a given time range.",
    schema: z.object({
      range: RangeEnum,
    }),
  },
);
export const getUserProductsByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const orders = await db.order.findMany({
      where: {
        userId: session?.user?.id,
        createdAt: { gte: from, lte: to },
      },
      include: {
        product: true,
      },
    });

    const productNames = Array.from(new Set(orders.map(o => o.product.name)));

    return {
      range,
      count: productNames.length,
      productNames,
    };
  },
  {
    name: "get_user_products_by_range",
    description:
      "Returns all product names a user ordered in a given time range.",
    schema: z.object({
      range: RangeEnum,
    }),
  },
);
export const getUserOrderItemsByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const orders = await db.order.findMany({
      where: {
        userId: session?.user?.id,
        createdAt: { gte: from, lte: to },
      },
      include: {
        product: true,
      },
    });

    const items = orders.map(o => ({
      orderId: o.id,
      productName: o.product.name,
      quantity: o.quantity,
    }));

    return {
      range,
      totalItems: items.length,
      items,
    };
  },
  {
    name: "get_user_order_items_by_range",
    description:
      "Returns all ordered products with their quantities for a given time range.",
    schema: z.object({
      range: RangeEnum,
    }),
  },
);
export const searchProducts = tool(
  async ({ keyword }) => {
    const results = await db.product.findMany({
      where: {
        OR: [{ name: { contains: keyword, mode: "insensitive" } }],
      },
      take: 20,
    });

    return {
      keyword,
      count: results.length,
      products: results.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        quantity: p.quantity,
      })),
    };
  },
  {
    name: "search_products",
    description: "Search products by keyword (name, category, or description).",
    schema: z.object({
      keyword: z.string(),
    }),
  },
);
export const getUserOrderDetailsByRange = tool(
  async ({ range }) => {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");
    const { from, to } = getRangeDates(range);

    const orders = await db.order.findMany({
      where: {
        userId: session?.user?.id,
        createdAt: { gte: from, lte: to },
      },
      include: {
        product: true,
      },
    });

    return {
      range,
      totalOrders: orders.length,
      orders: orders.map(o => ({
        orderId: o.id,
        productName: o.product.name,
        quantity: o.quantity,
        price: o.totalPrice,
        status: o.status,
        createdAt: o.createdAt,
      })),
    };
  },
  {
    name: "get_user_order_details_by_range",
    description: "Returns detailed order history in the given date range.",
    schema: z.object({
      range: RangeEnum,
    }),
  },
);
