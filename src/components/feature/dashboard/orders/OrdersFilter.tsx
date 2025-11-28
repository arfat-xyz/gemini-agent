// components/feature/admin/orders/OrdersFilter.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

export default function OrdersFilter() {
  const router = useRouter();
  const params = useSearchParams();

  const updateFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(params.toString());
    if (key === "status" && value === "all") {
      newParams.delete(key);
    }
    if (value) newParams.set(key, value);
    else newParams.delete(key);

    router.push(`?${newParams.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-4 rounded-lg border bg-white p-4">
      {/* Search */}
      <Input
        placeholder="Search user or product"
        defaultValue={params.get("search") || ""}
        onChange={e => updateFilter("search", e.target.value)}
        className="w-56"
      />

      {/* Status Filter */}
      <Select
        defaultValue={params.get("status") || ""}
        onValueChange={v => updateFilter("status", v)}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="PENDING">Pending</SelectItem>
          <SelectItem value="PROCESSING">Processing</SelectItem>
          <SelectItem value="SHIPPED">Shipped</SelectItem>
          <SelectItem value="DELIVERED">Delivered</SelectItem>
          <SelectItem value="CANCELED">Canceled</SelectItem>
        </SelectContent>
      </Select>

      {/* From Date */}
      <Input
        type="date"
        className="w-40"
        defaultValue={params.get("fromDate") || ""}
        onChange={e => updateFilter("fromDate", e.target.value)}
      />

      {/* To Date */}
      <Input
        type="date"
        className="w-40"
        defaultValue={params.get("toDate") || ""}
        onChange={e => updateFilter("toDate", e.target.value)}
      />
    </div>
  );
}
