import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import { formatErrorResponse, formatResponse } from "@/lib/api-response";
import { routeErrorHandler } from "@/lib/api-error-handler";

export async function POST(req: Request) {
  try {
    const session = await auth();
    const user = session?.user;

    if (!user) {
      return formatErrorResponse("Unauthorized", 401);
    }

    if (user.role !== Role.USER) {
      return formatErrorResponse("Only users can buy products", 403);
    }

    const { productId, quantity } = await req.json();

    if (!productId || !quantity) {
      return formatErrorResponse("Missing fields", 400);
    }

    // Fetch product
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) return formatErrorResponse("Product not found", 404);

    if (quantity > product.quantity) {
      return formatErrorResponse(
        `Only ${product?.quantity} items available`,
        400,
      );
    }

    // Create order
    const order = await db.order.create({
      data: {
        userId: user.id,
        productId: productId,
        quantity,
        totalPrice: product.price * quantity,
      },
    });

    // Update product stock
    await db.product.update({
      where: { id: productId },
      data: { quantity: product.quantity - quantity },
    });

    return formatResponse(order, "Order placed successfully!");
  } catch (error) {
    return routeErrorHandler(error);
  }
}
