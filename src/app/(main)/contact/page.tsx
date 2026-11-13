import { Metadata } from "next";
import Contact from "@/components/contact";
import { getContactInfoDynamic } from "@/lib/payload";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us | Fire Watch",
  description:
    "Have a question or need a reliable fire protection solution? Get in touch with the Fire Watch team.",
};

export default async function ContactPage() {
  const contactInfo = await getContactInfoDynamic();

  return (
    <main className="w-full">
      <Contact contactInfo={contactInfo} />
    </main>
  );
}
