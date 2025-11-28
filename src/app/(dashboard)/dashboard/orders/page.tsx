// app/(dashboard)/(admin)/admin/orders/page.tsx
import { getOrdersData } from "./actions";
import OrdersFilter from "@/components/feature/dashboard/orders/OrdersFilter";
import OrderTable from "@/components/feature/dashboard/orders/UserOrderTable";
import GlobalPagination from "@/components/shared/GlobalPagination";
import { OrderStatusEnums } from "@prisma/client";

const VALID_STATUSES = Object.values(OrderStatusEnums);

export default async function OrderPage({
  searchParams,
}: {
  searchParams: {
    [key: string]: string | undefined;
  };
}) {
  const page = Number(searchParams.page) || 1;
  const limit = Number(searchParams.limit) || 10;

  const filters = {
    status:
      searchParams.status &&
      VALID_STATUSES.includes(searchParams.status as OrderStatusEnums)
        ? (searchParams.status as OrderStatusEnums)
        : undefined,
    fromDate: searchParams.fromDate,
    toDate: searchParams.toDate,
    search: searchParams.search,
  };

  const { rows, totalPages } = await getOrdersData(page, limit, filters);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Orders</h1>

      {/* 🔍 FILTER BAR */}
      <OrdersFilter />

      <div className="rounded-xl border bg-white p-4">
        <OrderTable data={rows} />
      </div>

      <GlobalPagination
        currentPage={page}
        totalPages={totalPages}
        limit={limit}
        updateUrl
      />
    </div>
  );
}
