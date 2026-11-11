import { notFound } from "next/navigation";
import { getAllProductParams, getProductBySlug } from "@/data";
import ProductDetailIndex from "@/components/product/product-detail";
import { getProductBySlugDynamic } from "@/lib/payload";

interface Props {
  params: Promise<{ category: string; subCategory: string; product: string }>;
}

export function generateStaticParams() {
  return getAllProductParams();
}

export const dynamicParams = true;
export const revalidate = 60;

export default async function ProductDetailPage({ params }: Props) {
  const {
    category: categorySlug,
    subCategory: subCategorySlug,
    product: productSlug,
  } = await params;

  let result = await getProductBySlugDynamic(
    categorySlug,
    subCategorySlug,
    productSlug
  );
  if (!result) {
    result = getProductBySlug(categorySlug, subCategorySlug, productSlug);
  }
  if (!result) notFound();

  const { product, subCategory, category } = result;
  return (
    <ProductDetailIndex
      product={product}
      subCategory={subCategory}
      category={category}
      categorySlug={categorySlug}
      subCategorySlug={subCategorySlug}
    />
  );
}
