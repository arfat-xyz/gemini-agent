"use client";

import { OrderWithRelations } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import { columns } from "./columns";
import { DataTable } from "@/components/feature/admin/data-table";

export default function OrderTable({ data }: { data: OrderWithRelations[] }) {
  return <DataTable columns={columns} data={data} />;
}
