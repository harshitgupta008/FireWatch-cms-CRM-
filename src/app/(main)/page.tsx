import Home from "@/components/home";
import {
  getNewsDynamic,
  getHomeProductRangeDynamic,
  getContactInfoDynamic,
} from "@/lib/payload";

export const revalidate = 60;

export default async function HomePage() {
  const [news, productRange, contactInfo] = await Promise.all([
    getNewsDynamic(),
    getHomeProductRangeDynamic(),
    getContactInfoDynamic(),
  ]);

  return (
    <main className="w-full">
      <Home
        news={news}
        productRange={productRange}
        contactInfo={contactInfo}
      />
    </main>
  );
}
