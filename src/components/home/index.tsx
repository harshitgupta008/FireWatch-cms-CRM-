import Hero from "./Hero";
import Features from "./Features";
import ProductRange from "./ProductRange";
import LatestNews from "./LatestNews";
import ContactCta from "./ContactCta";
import QuoteSection from "./QuoteSection";
import VisionValues from "./VisionValues";
import type { NewsItem, ProductItem } from "./constants";

interface HomeProps {
  news?: NewsItem[];
  productRange?: ProductItem[];
}

export default function Home({ news, productRange }: HomeProps) {
  return (
    <>
      <Hero />
      <Features />
      <ProductRange products={productRange} />
      <LatestNews news={news} />
      <ContactCta />
      <QuoteSection />
      <VisionValues />
    </>
  );
}
