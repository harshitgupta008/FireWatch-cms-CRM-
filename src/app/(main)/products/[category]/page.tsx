import { notFound } from "next/navigation";
import { getAllCategoryParams, getCategoryBySlug } from "@/data";
import CategoryPage from "@/components/product/category";
import { getCategoryBySlugDynamic } from "@/lib/payload";

interface Props {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return getAllCategoryParams();
}

export const dynamicParams = true;
export const revalidate = 60;

export default async function DynamicCategoryPage({ params }: Props) {
  const { category: categorySlug } = await params;

  let category = await getCategoryBySlugDynamic(categorySlug);
  if (!category) {
    category = getCategoryBySlug(categorySlug);
  }
  if (!category) {
    notFound();
  }

  return <CategoryPage category={category} categorySlug={categorySlug} />;
}
