"use client";

import { useState, useEffect } from "react";
import { productColumns } from "./ProductColumns";
import GlobalPagination from "@/components/shared/GlobalPagination";
import { DataTable } from "@/components/feature/admin/data-table";
import { Product } from "@prisma/client";

export default function ProductTable({
  initialProducts,
  initialPage,
  initialLimit,
  totalPages: initialTotalPages,
}: {
  initialProducts: Product[];
  initialPage: number;
  initialLimit: number;
  totalPages: number;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(initialTotalPages);

  async function fetchProducts() {
    const res = await fetch(`/api/admin/products?page=${page}&limit=${limit}`);
    const data = await res.json();
    setProducts(data.data.products);
    setTotalPages(data.data.totalPages);
  }

  useEffect(() => {
    if (page !== initialPage || limit !== initialLimit) {
      fetchProducts();
    }
  }, [page, limit]);

  return (
    <div className="col-span-full space-y-4">
      <DataTable columns={productColumns} data={products} />

      <GlobalPagination
        currentPage={page}
        totalPages={totalPages}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
      />
    </div>
  );
}
