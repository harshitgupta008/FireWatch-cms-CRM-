import Hero from "./Hero";
import Features from "./Features";
import ProductRange from "./ProductRange";
import LatestNews from "./LatestNews";
import ContactCta from "./ContactCta";
import QuoteSection from "./QuoteSection";
import VisionValues from "./VisionValues";
import type { NewsItem, ProductItem } from "./constants";
import type { ContactInfoData } from "@/lib/payload";

interface HomeProps {
  news?: NewsItem[];
  productRange?: ProductItem[];
  contactInfo?: ContactInfoData;
}

export default function Home({ news, productRange, contactInfo }: HomeProps) {
  return (
    <>
      <Hero />
      <Features />
      <ProductRange products={productRange} />
      <LatestNews news={news} />
      <ContactCta contactInfo={contactInfo} />
      <QuoteSection />
      <VisionValues />
    </>
  );
}
