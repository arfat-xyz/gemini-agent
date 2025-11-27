"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Pencil, Loader2 } from "lucide-react";
import { OrderStatusEnums } from "@prisma/client";
import { OrderWithRelations } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function OrderActions({ order }: { order: OrderWithRelations }) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const [status, setStatus] = useState<OrderStatusEnums>(order.status);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  const router = useRouter();

  // ⭐ Update Order
  const handleUpdate = async () => {
    try {
      setLoadingUpdate(true);

      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      if (!data.success) {
        toast.error(data.error || "Failed to update order");
        return;
      }

      toast.success("Order updated");
      setOpenEdit(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingUpdate(false);
    }
  };

  // ⭐ Delete Order
  const handleDelete = async () => {
    try {
      setLoadingDelete(true);

      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!data.success) {
        toast.error(data.error || "Failed to delete order");
        return;
      }

      toast.success("Order deleted");
      setOpenDelete(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingDelete(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Edit Dialog */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogTrigger asChild>
          <Button size="icon" variant="outline" disabled={loadingUpdate}>
            {loadingUpdate ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Pencil className="h-4 w-4" />
            )}
          </Button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>Modify the order status.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <label className="text-sm font-medium">Status</label>

            <Select
              value={status}
              onValueChange={v => setStatus(v as OrderStatusEnums)}
              disabled={loadingUpdate}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(OrderStatusEnums).map(s => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              className="w-full"
              onClick={handleUpdate}
              disabled={loadingUpdate}
            >
              {loadingUpdate ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onOpenChange={setOpenDelete}>
        <DialogTrigger asChild>
          <Button size="icon" variant="destructive" disabled={loadingDelete}>
            {loadingDelete ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <Button
            variant="destructive"
            className="w-full"
            onClick={handleDelete}
            disabled={loadingDelete}
          >
            {loadingDelete ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </span>
            ) : (
              "Delete Order"
            )}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
