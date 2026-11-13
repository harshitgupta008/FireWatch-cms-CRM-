import ContactHero from "./ContactHero";
import ContactFormCard from "./ContactFormCard";
import ContactSection from "./ContactSection";
import type { ContactInfoData } from "@/lib/payload";

interface ContactProps {
  contactInfo?: ContactInfoData;
}

export default function Contact({ contactInfo }: ContactProps) {
  return (
    <div className="w-full flex flex-col">
      <ContactHero />
      <ContactSection contactInfo={contactInfo} />
      <ContactFormCard />
    </div>
  );
}
