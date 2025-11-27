"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { productSchema } from "@/zod-schemas/auth/product";
import { Product } from "@prisma/client";
import { useRouter } from "next/navigation";

type IProductForm = z.infer<typeof productSchema>;

const ProductForm = ({
  prod,
}: {
  prod?: Pick<Product, "id" | "name" | "price" | "quantity" | "image">;
}) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isEdit = Boolean(prod);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<IProductForm>({
    resolver: zodResolver(productSchema),
  });

  // Prefill data in edit mode
  useEffect(() => {
    if (prod) {
      reset({
        name: prod.name,
        price: prod.price,
        quantity: prod.quantity,
        image: prod.image,
      });
    }
  }, [prod, reset]);

  const onSubmit = async (data: IProductForm) => {
    try {
      setLoading(true);

      const url = isEdit
        ? `/api/admin/products/${prod?.id}`
        : `/api/admin/products`;

      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(res => res.json());

      if (response.success) {
        toast.success(
          response?.message || (isEdit ? "Product updated" : "Product added"),
        );

        reset();
        setOpen(false); // ⭐ CLOSE MODAL
        router.refresh();
      } else {
        toast.error(response?.error || "Something went wrong.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="menu">Edit</Button>
        ) : (
          <Button>Add Product</Button>
        )}
      </DialogTrigger>

      <DialogContent className="space-y-4">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Product" : "Add New Product"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the product details."
              : "Fill in the details to add a product."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-2">
            <Label>Product Name</Label>
            <Input placeholder="Enter product name" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Price</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="Enter price"
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && (
              <p className="text-sm text-red-500">{errors.price.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Quantity</Label>
            <Input
              type="number"
              placeholder="Enter quantity"
              {...register("quantity", { valueAsNumber: true })}
            />
            {errors.quantity && (
              <p className="text-sm text-red-500">{errors.quantity.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Image URL</Label>
            <Input
              placeholder="https://example.com/image.jpg"
              {...register("image")}
            />
            {errors.image && (
              <p className="text-sm text-red-500">{errors.image.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                {isEdit ? "Updating..." : "Saving..."}
              </span>
            ) : isEdit ? (
              "Update Product"
            ) : (
              "Save Product"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductForm;
