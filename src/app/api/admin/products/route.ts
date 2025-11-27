import { routeErrorHandler } from "@/lib/api-error-handler";
import { formatErrorResponse, formatResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { productSchema } from "@/zod-schemas/auth/product";
import { Role } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const loginUser = await auth();
    if (loginUser?.user?.role !== Role.ADMIN) {
      return formatErrorResponse("You're not authorized for this", 401);
    }
    const body = await request.json();

    // Validate the request body against the schema
    const validatedData = productSchema.parse(body);
    const newProduct = await db.product.create({
      data: validatedData,
    });
    // const datas = await fetch(
    //   `https://dummyjson.com/products?limit=10000&select=title,price,stock,images`,
    // ).then(res => res.json());
    // const products: Product[] = datas.products.map(
    //   (prod: Record<string, string>) => ({
    //     name: prod.title,
    //     price: prod.price,
    //     quantity: prod.stock,
    //     image: prod.images[0],
    //   }),
    // );
    // const insertIntoDb = await db.product.createMany({
    //   data: products,
    // });
    // console.log(insertIntoDb);
    // const newProduct = await db.product.createMany({
    //   data: products,
    // });
    return formatResponse(newProduct, "Product created successfully");
  } catch (error) {
    console.log("Error", { error });
    return routeErrorHandler(error);
  }
}

export async function GET(request: Request) {
  try {
    const loginUser = await auth();

    if (loginUser?.user?.role !== Role.ADMIN) {
      return formatErrorResponse("Unauthorized!", 403);
    }

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      db.product.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      db.product.count(),
    ]);

    return formatResponse({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return routeErrorHandler(error);
  }
}
