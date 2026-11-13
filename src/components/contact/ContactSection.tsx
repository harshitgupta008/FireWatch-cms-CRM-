"use client";

import React, { useState } from "react";
import { CONTACT_INFO_DATA, GOOGLE_MAPS_EMBED_URL } from "./constants";
import type { ContactInfoData, OfficeAddressItem } from "@/lib/payload";

interface ContactSectionProps {
  contactInfo?: ContactInfoData;
}

export default function ContactSection({ contactInfo }: ContactSectionProps) {
  const [isMapActive, setIsMapActive] = useState(false);

  const addresses: OfficeAddressItem[] =
    contactInfo?.addresses && contactInfo.addresses.length > 0
      ? contactInfo.addresses
      : [
          {
            title: "Our Headquarters",
            addressLine1:
              contactInfo?.addressLine1 || "22982 La Cadena Dr. Suite 211",
            addressLine2:
              contactInfo?.addressLine2 || "Laguna Hills, CA 92653 – USA",
            isPrimary: true,
          },
        ];

  const phone = contactInfo?.phone || "+1 (559) 425 0042";
  const inquiries = [
    contactInfo?.salesEmail || "sales@fire-watch.co",
    contactInfo?.supportEmail || "info@fire-watch.co",
  ].filter(Boolean);

  const mapUrl = contactInfo?.mapsEmbedUrl || GOOGLE_MAPS_EMBED_URL;

  return (
    <section className="bg-white w-full flex flex-col items-center px-5 md:px-10 lg:px-14 py-12 md:py-16">
      <div className="w-full flex flex-col gap-10">
        <div className="w-full flex flex-col items-center gap-4">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[48px] font-medium font-helvetica text-text-dark leading-[1.16] tracking-[-0.01em] text-center">
            {CONTACT_INFO_DATA.title}
          </h2>
          <p className="text-[15px] sm:text-[16px] lg:text-[18px] font-normal font-host text-text-muted leading-[1.58] tracking-[-0.01em] text-center max-w-[420px]">
            {CONTACT_INFO_DATA.description}
          </p>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {/* Card 1: Phone */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-c-f7f7f7 px-5 py-4 sm:py-5 md:min-h-[180px] xl:min-h-[216px]">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(160deg, var(--color-contact-card-from) 0%, var(--color-contact-card-to) 100%)",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z"
                  fill="white"
                />
              </svg>
            </div>

            <div className="flex flex-col items-center gap-2 w-full">
              <h3 className="font-medium font-helvetica text-black text-[18px] lg:text-[20px] xl:text-[24px] leading-[1.4] xl:leading-[40px] tracking-[0.01em] text-center">
                Phone
              </h3>
              <div className="flex flex-col items-center gap-0.5">
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  className="text-c-252525 font-normal font-helvetica text-[14px] lg:text-[15px] xl:text-[18px] leading-[1.6] xl:leading-[30px] tracking-[0.01em] text-center hover:text-primary transition-colors break-all"
                >
                  {phone}
                </a>
              </div>
            </div>
          </div>

          {/* Card 2: Multiple Addresses */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-c-f7f7f7 px-5 py-4 sm:py-5 md:min-h-[180px] xl:min-h-[216px]">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(160deg, var(--color-contact-card-from) 0%, var(--color-contact-card-to) 100%)",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"
                  fill="white"
                />
              </svg>
            </div>

            <div className="flex flex-col items-center gap-2 w-full">
              <h3 className="font-medium font-helvetica text-black text-[18px] lg:text-[20px] xl:text-[24px] leading-[1.4] xl:leading-[40px] tracking-[0.01em] text-center">
                {addresses.length > 1 ? "Our Locations" : "Address"}
              </h3>
              <div className="flex flex-col items-center gap-3 w-full">
                {addresses.map((addr, idx) => (
                  <div key={idx} className="flex flex-col items-center text-center">
                    {addresses.length > 1 && addr.title && (
                      <span className="text-primary text-[12px] sm:text-[13px] font-semibold uppercase tracking-wider mb-0.5">
                        {addr.title}
                      </span>
                    )}
                    {addr.mapsUrl ? (
                      <a
                        href={addr.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-c-252525 hover:text-primary transition-colors font-normal font-helvetica text-[14px] lg:text-[15px] xl:text-[17px] leading-[1.5] text-center block"
                      >
                        <span>{addr.addressLine1}</span>
                        {addr.addressLine2 && <span className="block">{addr.addressLine2}</span>}
                      </a>
                    ) : (
                      <span className="text-c-252525 font-normal font-helvetica text-[14px] lg:text-[15px] xl:text-[17px] leading-[1.5] text-center block">
                        <span>{addr.addressLine1}</span>
                        {addr.addressLine2 && <span className="block">{addr.addressLine2}</span>}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: General Inquiries */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-c-f7f7f7 px-5 py-4 sm:py-5 md:min-h-[180px] xl:min-h-[216px]">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(160deg, var(--color-contact-card-from) 0%, var(--color-contact-card-to) 100%)",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
                  fill="white"
                />
              </svg>
            </div>

            <div className="flex flex-col items-center gap-2 w-full">
              <h3 className="font-medium font-helvetica text-black text-[18px] lg:text-[20px] xl:text-[24px] leading-[1.4] xl:leading-[40px] tracking-[0.01em] text-center">
                General Inquiries
              </h3>
              <div className="flex flex-col items-center gap-0.5">
                {inquiries.map((email, idx) => (
                  <a
                    key={idx}
                    href={`mailto:${email}`}
                    className="text-c-252525 font-normal font-helvetica text-[14px] lg:text-[15px] xl:text-[18px] leading-[1.6] xl:leading-[30px] tracking-[0.01em] text-center hover:text-primary transition-colors break-all"
                  >
                    {email}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          onClick={() => setIsMapActive(true)}
          onMouseLeave={() => setIsMapActive(false)}
          className="w-full h-[260px] sm:h-[360px] md:h-[440px] lg:h-[503px] rounded-[10px] overflow-hidden shadow-sm border border-gray-200 relative bg-gray-100"
        >
          <iframe
            title="Fire Watch Location Map"
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={`w-full h-full block transition-all ${
              isMapActive ? "pointer-events-auto" : "pointer-events-none"
            }`}
          />
        </div>
      </div>
    </section>
  );
}
