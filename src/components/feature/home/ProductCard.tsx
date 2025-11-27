"use client";

import { Product } from "@prisma/client";
import Image from "next/image";
import BuyNow from "@/components/feature/home/BuyNow";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="aspect-square overflow-hidden rounded-md bg-gray-100">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={400}
          className="h-full w-full object-cover"
        />
      </div>

      <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>

      <p className="text-sm text-gray-600">Quantity: {product.quantity}</p>

      <p className="mt-1 text-xl font-bold">${product.price.toFixed(2)}</p>

      <BuyNow product={product} />
    </div>
  );
}
