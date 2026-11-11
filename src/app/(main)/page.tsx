import Home from "@/components/home";
import { getNewsDynamic, getHomeProductRangeDynamic } from "@/lib/payload";

export const revalidate = 60;

export default async function HomePage() {
  const [news, productRange] = await Promise.all([
    getNewsDynamic(),
    getHomeProductRangeDynamic(),
  ]);

  return (
    <main className="w-full">
      <Home news={news} productRange={productRange} />
    </main>
  );
}
