import ProductIndex from "@/components/product";
import { getCategoriesDynamic } from "@/lib/payload";

export const revalidate = 60;

export default async function ProductsPage() {
  const categories = await getCategoriesDynamic();

  return (
    <div>
      <ProductIndex categories={categories} />
    </div>
  );
}
