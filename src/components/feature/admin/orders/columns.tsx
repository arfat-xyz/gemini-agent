"use client";

import { ColumnDef } from "@tanstack/react-table";
import StatusBadge from "@/components/feature/admin/StatusBadge";
import { OrderWithRelations } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import OrderActions from "@/components/feature/admin/orders/OrderActions";

export const columns: ColumnDef<OrderWithRelations>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
    cell: ({ row }) => (
      <span className="font-medium text-indigo-600">{row.original.id}</span>
    ),
  },
  {
    accessorKey: "user",
    header: "Customer",
  },
  {
    accessorKey: "product",
    header: "Product",
  },
  {
    accessorKey: "quantity",
    header: "Qty",
  },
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

  // ⭐ NEW ACTION COLUMN
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <OrderActions order={row.original} />,
  },
];
