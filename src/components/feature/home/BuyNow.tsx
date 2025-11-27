"use client";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Product } from "@prisma/client";
import { useRouter } from "next/navigation";

export default function BuyNow({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleBuy = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!data.success) {
        toast.error(data?.message || "Failed to place order");
        return;
      }

      toast.success("Order placed successfully!");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const total = (product.price * quantity).toFixed(2);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="mt-3 w-full">Buy Now</Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg space-y-4">
        <DialogHeader>
          <DialogTitle>Buy {product.name}</DialogTitle>
          <DialogDescription>
            Review details and confirm your purchase
          </DialogDescription>
        </DialogHeader>

        {/* PRODUCT PREVIEW */}
        <div className="flex gap-4">
          <Image
            src={product.image}
            alt={product.name}
            width={120}
            height={120}
            className="rounded-md object-cover"
          />

          <div>
            <p className="text-lg font-semibold">{product.name}</p>
            <p className="text-gray-600">${product.price.toFixed(2)}</p>
            <p className="text-sm text-gray-500">
              Available: {product.quantity}
            </p>
          </div>
        </div>

        {/* QUANTITY FIELD */}
        <div className="space-y-2">
          <Label>Quantity</Label>
          <Input
            type="number"
            min={1}
            max={product.quantity}
            value={quantity}
            onChange={e => setQuantity(Number(e.target.value))}
          />
        </div>

        {/* TOTAL PRICE */}
        <p className="text-lg font-semibold">
          Total: <span className="text-indigo-600">${total}</span>
        </p>

        {/* BUY BUTTON */}
        <Button className="w-full" onClick={handleBuy} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Confirm Purchase"
          )}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
