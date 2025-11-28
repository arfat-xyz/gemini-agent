// components/feature/admin/orders/columns.ts
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { OrderWithRelations } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import StatusBadge from "@/components/feature/admin/StatusBadge";

export const columns: ColumnDef<OrderWithRelations>[] = [
  { accessorKey: "id", header: "Order ID" },
  { accessorKey: "user", header: "Customer" },
  { accessorKey: "product", header: "Product" },
  { accessorKey: "quantity", header: "Qty" },
  {
    accessorKey: "totalPrice",
    header: "Total",
    cell: ({ row }) => <span>${row.original.totalPrice.toFixed(2)}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  },
];
