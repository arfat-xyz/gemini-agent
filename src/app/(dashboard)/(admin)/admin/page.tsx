import StatCard from "@/components/feature/admin/StatCard";
import {
  getDashboardStats,
  getRecentOrders,
  getLast7DaysSales,
} from "./actions";
import SalesChart from "@/components/feature/admin/SalesChart";
import RecentOrdersTable from "@/components/feature/admin/RecentOrdersTable";

export const dynamic = "force-dynamic"; // Always fetch fresh data

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const recentOrders = await getRecentOrders();
  const salesData = await getLast7DaysSales();

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Stats Section */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={stats.totalUsers} />
        <StatCard title="Total Products" value={stats.totalProducts} />
        <StatCard title="Orders" value={stats.totalOrders} />
        <StatCard title="Revenue" value={`$${stats.totalRevenue.toFixed(2)}`} />
      </div>

      {/* Sales Chart */}
      <SalesChart data={salesData} />

      {/* Recent Orders */}
      <RecentOrdersTable orders={recentOrders} />
    </div>
  );
}
