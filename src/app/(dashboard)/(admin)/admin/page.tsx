import ProductForm from "@/components/feature/admin/ProductForm";
import ProductTable from "@/components/feature/admin/ProductTable";
import { db } from "@/lib/db";
import { metaDataGeneratorForNormalPage } from "@/lib/generate-meta";

export const metadata = metaDataGeneratorForNormalPage(
  "Dashboard - Arfat",
  "Your Productivity Dashboard on Arfat.",
);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    db.product.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    db.product.count(),
  ]);

  // (optional) computed pagination values
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container mx-auto grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <ProductForm />
      <ProductTable
        initialProducts={products}
        initialPage={page}
        initialLimit={limit}
        totalPages={totalPages}
      />
    </div>
  );
}
