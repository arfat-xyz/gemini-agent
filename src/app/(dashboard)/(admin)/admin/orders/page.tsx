import { getOrdersData } from "@/app/(dashboard)/(admin)/admin/orders/actions";
import OrderTable from "@/components/feature/admin/orders/OrderTable";
import GlobalPagination from "@/components/shared/GlobalPagination";

export default async function OrderPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string; limit?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const limit = Number(params?.limit) || 10;

  const { rows, totalPages } = await getOrdersData(page, limit);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Orders</h1>

      <div className="rounded-xl border bg-white p-4">
        <OrderTable data={rows} />
      </div>

      <GlobalPagination
        currentPage={page}
        totalPages={totalPages}
        limit={limit}
        updateUrl={true}
      />
    </div>
  );
}
