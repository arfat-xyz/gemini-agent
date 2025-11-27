"use client";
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
  return (
    <div className="col-span-full space-y-4">
      <DataTable columns={productColumns} data={initialProducts} />

      <GlobalPagination
        currentPage={initialPage}
        totalPages={initialTotalPages}
        limit={initialLimit}
        updateUrl={true}
      />
    </div>
  );
}
