import KpiCard from "@/components/feature/admin/KpiCard";
import {
  getSummaryStats,
  getOrderStatusSummary,
  getLatestOrders,
  getLast7DaysSales,
} from "./actions";
import StatusChart from "@/components/feature/admin/StatusChart";
import RecentOrders from "@/components/feature/admin/RecentOrders";
import SalesChart from "@/components/feature/admin/SalesChart";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const summary = await getSummaryStats();
  const statusCounts = await getOrderStatusSummary();
  const recentOrders = await getLatestOrders();
  const salesData = await getLast7DaysSales();

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans sm:p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          E-commerce Dashboard
        </h1>
        <p className="mt-1 text-gray-500">
          {`Welcome back! Here's your store overview.`}
        </p>
      </header>

      {/* KPIs */}
      <section className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Customers"
          value={summary.totalUsers}
          icon="user"
        />
        <KpiCard
          title="Total Products"
          value={summary.totalProducts}
          icon="products"
        />
        <KpiCard
          title="Total Orders"
          value={summary.totalOrders}
          icon="orders"
        />
        <KpiCard
          title="Total Revenue"
          value={summary.totalRevenue}
          icon="revenue"
        />
      </section>

      <section className="my-10 grid grid-cols-1 gap-6">
        <SalesChart data={salesData} />
      </section>
      {/* Status Chart + Recent Orders */}
      <section className="grid grid-cols-12 gap-6">
        <StatusChart counts={statusCounts} />
        <RecentOrders orders={recentOrders} />
      </section>
    </div>
  );
}
