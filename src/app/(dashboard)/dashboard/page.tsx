import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { metaDataGeneratorForNormalPage } from "@/lib/generate-meta";
import UserOrdersChart from "@/components/feature/user/UserOrdersChart";

export const metadata = metaDataGeneratorForNormalPage(
  "User Dashboard - Arfat",
  "Your personal dashboard on Arfat.",
);

async function getUserOrderChart(userId: string) {
  const orders = await db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });

  const map = new Map<string, number>();

  orders.forEach(order => {
    const date = order.createdAt.toISOString().slice(0, 10);
    map.set(date, (map.get(date) || 0) + order.totalPrice);
  });

  return Array.from(map, ([date, total]) => ({ date, total }));
}

export default async function UserDashboardPage() {
  const session = await auth();

  if (!session?.user) redirect("/auth/login");
  if (session.user.role !== Role.USER) redirect("/");

  const userId = session.user.id;

  const [orders, aggregate, chartData] = await Promise.all([
    db.order.count({ where: { userId } }),
    db.order.aggregate({
      where: { userId },
      _sum: { totalPrice: true },
      _max: { createdAt: true },
    }),
    getUserOrderChart(userId),
  ]);

  const totalSpent = aggregate._sum.totalPrice || 0;
  const lastOrder = aggregate._max.createdAt
    ? aggregate._max.createdAt.toLocaleDateString()
    : "No orders yet";

  return (
    <div className="container mx-auto space-y-6 p-6">
      <h1 className="text-3xl font-bold">
        Welcome, {session.user.name || "User"} 👋
      </h1>
      <p className="text-gray-600">Here’s your activity overview.</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card title="Total Orders" value={orders.toString()} color="blue" />
        <Card
          title="Total Spent"
          value={`$${totalSpent.toFixed(2)}`}
          color="green"
        />
        <Card title="Last Order" value={lastOrder} color="purple" />
        <Card
          title="Email"
          value={session.user.email ?? "Not Set"}
          color="orange"
        />
      </div>

      {/* Chart */}
      <UserOrdersChart data={chartData} />
    </div>
  );
}

function Card({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h2 className={`mt-2 text-2xl font-bold text-${color}-600`}>{value}</h2>
    </div>
  );
}
