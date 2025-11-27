import { getProducts } from "@/app/(home)/actions";
import ProductCard from "@/components/feature/home/ProductCard";
import SearchBar from "@/components/feature/home/SearchBar";
import GlobalPagination from "@/components/shared/GlobalPagination";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string; limit?: string; search?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const limit = Number(params?.limit) || 9;
  const search = params?.search || "";

  const { products, totalPages } = await getProducts(page, limit, search);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Products</h1>

      <SearchBar />

      {/* Products Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}

        {products.length === 0 && (
          <p className="col-span-full py-10 text-center text-gray-500">
            No products found.
          </p>
        )}
      </div>

      <GlobalPagination
        currentPage={page}
        totalPages={totalPages}
        limit={limit}
        limits={[6, 9, 12, 24]}
        updateUrl={true}
      />
    </div>
  );
}
