import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Role } from "@prisma/client";
import { formatErrorResponse, formatResponse } from "@/lib/api-response";
import { routeErrorHandler } from "@/lib/api-error-handler";

// ✏️ UPDATE ORDER
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (session?.user?.role !== Role.ADMIN)
      return formatErrorResponse("Unauthorized", 403);
    const { id } = await params;

    const body = await req.json();
    const { status } = body;

    const updated = await db.order.update({
      where: { id },
      data: { status },
    });

    return formatResponse(updated, "Order updated");
  } catch (error) {
    return routeErrorHandler(error);
  }
}

// 🗑 DELETE ORDER
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (session?.user?.role !== Role.ADMIN)
      return formatErrorResponse("Unauthorized", 403);

    const { id } = await params;

    await db.order.delete({
      where: { id },
    });

    return formatResponse(null, "Order deleted");
  } catch (error) {
    return routeErrorHandler(error);
  }
}
