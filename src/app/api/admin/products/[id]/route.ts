import { routeErrorHandler } from "@/lib/api-error-handler";
import { formatErrorResponse, formatResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { productSchema } from "@/zod-schemas/auth/product";
import { Role } from "@prisma/client";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    console.log(id);

    const loginUser = await auth();
    if (loginUser?.user?.role !== Role.ADMIN) {
      return formatErrorResponse("You're not authorized for this", 401);
    }

    const body = await request.json();
    const validatedData = productSchema.parse(body);

    const updated = await db.product.update({
      where: { id },
      data: validatedData,
    });

    return formatResponse(updated, "Product updated successfully");
  } catch (error) {
    return routeErrorHandler(error);
  }
}
