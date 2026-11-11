import { notFound } from "next/navigation";
import { getAllSubCategoryParams, getSubCategoryBySlug } from "@/data";
import SubCategoryListingIndex from "@/components/product/sub-category/listing-index";
import { getSubCategoryBySlugDynamic } from "@/lib/payload";

interface Props {
  params: Promise<{ category: string; subCategory: string }>;
}

export function generateStaticParams() {
  return getAllSubCategoryParams();
}

export const dynamicParams = true;
export const revalidate = 60;

export default async function SubCategoryPage({ params }: Props) {
  const { category: categorySlug, subCategory: subCategorySlug } = await params;

  let result = await getSubCategoryBySlugDynamic(categorySlug, subCategorySlug);
  if (!result) {
    result = getSubCategoryBySlug(categorySlug, subCategorySlug);
  }
  if (!result) notFound();

  const { subCategory, category } = result;
  return (
    <SubCategoryListingIndex
      category={category}
      subCategory={subCategory}
      products={subCategory.products || []}
      categorySlug={categorySlug}
      subCategorySlug={subCategorySlug}
    />
  );
}
