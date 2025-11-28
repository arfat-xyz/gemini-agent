"use client";

import { OrderWithRelations } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import { DataTable } from "@/components/feature/admin/data-table";
import { columns } from "@/components/feature/dashboard/orders/column";

export default function OrderTable({ data }: { data: OrderWithRelations[] }) {
  return <DataTable columns={columns} data={data} />;
}
