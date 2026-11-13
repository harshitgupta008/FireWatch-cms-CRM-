"use client";

import { useState, useEffect } from "react";
import Banner from "@/components/shared/Banner";
import { ABOUT_ASSETS } from "@/assets";
import { ABOUT_HERO_DATA } from "./constants";
import ContactFormModal from "@/components/contact/ContactFormModal";

export default function AboutHero() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleHash = () => {
      if (typeof window !== "undefined" && window.location.hash === "#systems") {
        setIsModalOpen(true);
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  return (
    <>
      <Banner
        title={ABOUT_HERO_DATA.title}
        description={ABOUT_HERO_DATA.description}
        bgImage={ABOUT_ASSETS.HERO_BG}
        buttonText={ABOUT_HERO_DATA.buttonText}
        buttonLink="#systems"
        onButtonClick={() => setIsModalOpen(true)}
      />

      <ContactFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
