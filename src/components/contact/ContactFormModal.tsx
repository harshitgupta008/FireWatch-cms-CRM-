"use client";

import React, { useState, useEffect } from "react";
import Modal from "@/ui/modal/Modal";
import ContactForm from "./ContactForm";
import SectionLabel from "@/ui/typography/SectionLabel";
import { FiPhone, FiMail, FiMapPin } from "react-icons/fi";
import type { ContactInfoData, OfficeAddressItem } from "@/lib/payload";

export interface ContactFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactInfo?: ContactInfoData;
}

export default function ContactFormModal({
  isOpen,
  onClose,
  contactInfo: initialContactInfo,
}: ContactFormModalProps) {
  const [contactData, setContactData] = useState<ContactInfoData | undefined>(
    initialContactInfo
  );

  useEffect(() => {
    if (initialContactInfo) {
      setContactData(initialContactInfo);
      return;
    }

    let isMounted = true;
    fetch("/api/contact-info")
      .then((res) => res.json())
      .then((res) => {
        if (isMounted && res.success && res.data?.contactInfo) {
          setContactData(res.data.contactInfo);
        }
      })
      .catch(() => {
        // fallback to defaults
      });

    return () => {
      isMounted = false;
    };
  }, [initialContactInfo]);

  const emergencyPhone =
    contactData?.emergencyPhone || contactData?.phone || "+1 (559) 425 0042";
  const supportEmail = contactData?.supportEmail || "info@fire-watch.co";

  const addresses: OfficeAddressItem[] =
    contactData?.addresses && contactData.addresses.length > 0
      ? contactData.addresses
      : [
          {
            title: "Our Headquarters",
            addressLine1:
              contactData?.addressLine1 || "22982 La Cadena Dr. Suite 211",
            addressLine2:
              contactData?.addressLine2 || "Laguna Hills, CA 92653 – USA",
            isPrimary: true,
          },
        ];

  const addressItems = addresses.map((addr, idx) => ({
    id: `address-${idx}`,
    icon: FiMapPin,
    title:
      addr.title ||
      (addresses.length > 1 ? `Location ${idx + 1}` : "Our Headquarters"),
    value: [addr.addressLine1, addr.addressLine2].filter(Boolean).join("\n"),
    href: addr.mapsUrl || "#",
  }));

  const contactItems = [
    {
      id: "emergency",
      icon: FiPhone,
      title: "24/7 Monitoring & Emergency",
      value: emergencyPhone,
      href: `tel:${emergencyPhone.replace(/[^+\d]/g, "")}`,
    },
    {
      id: "tech-support",
      icon: FiMail,
      title: "Technical Support",
      value: supportEmail,
      href: `mailto:${supportEmail}`,
    },
    ...addressItems,
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="1082px"
      showCloseButton={true}
      className="bg-modal-bg border border-modal-border rounded-[16px] sm:rounded-[20px] md:rounded-[24px] flex flex-col items-center text-center p-4 sm:p-6 md:p-[48px] pt-8 sm:pt-10 md:pt-[48px]"
    >
      <SectionLabel color="text-primary" className="mb-2 sm:mb-3 text-center">
        FIRE WATCH SAFETY NETWORK
      </SectionLabel>

      <h2 className="text-white font-helvetica text-[24px] sm:text-[32px] md:text-[48px] font-medium leading-[1.16] tracking-[-0.01em] mb-2 sm:mb-4">
        Get In Touch
      </h2>

      <p className="text-text-gray-light font-helvetica text-[14px] sm:text-[16px] md:text-[18px] font-normal leading-[1.5] md:leading-[1.6] tracking-[-0.01em] max-w-[650px] mb-5 sm:mb-8 text-center">
        Have questions about our certified fire detection systems, technical
        support, or system installations? Contact our dedicated safety
        consultants today.
      </p>

      {/* Responsive Contact Info Bar Section */}
      <div
        className={`w-full max-w-[952px] p-3 sm:p-4 mb-5 sm:mb-8 grid grid-cols-1 ${
          contactItems.length <= 3
            ? "lg:grid-cols-3"
            : "sm:grid-cols-2 lg:grid-cols-4"
        } gap-3 md:gap-4 text-left items-center`}
      >
        {contactItems.map((item) => (
          <div key={item.id} className="flex items-center gap-3 px-1 sm:px-2">
            <div className="w-[40px] h-[40px] sm:w-[44px] sm:h-[44px] rounded-[20px] sm:rounded-[22px] border border-modal-input-border bg-modal-input-bg flex items-center justify-center text-white shrink-0">
              <item.icon className="text-[16px] sm:text-[18px]" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-white font-helvetica font-medium text-[14px] sm:text-[16px] leading-[1.4] tracking-[0%]">
                {item.title}
              </span>
              {item.href !== "#" ? (
                <a
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    item.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="text-text-gray-light hover:text-white transition-colors font-helvetica font-normal text-[13px] sm:text-[14px] leading-[1.5] tracking-[-0.01em] whitespace-pre-line break-words"
                >
                  {item.value}
                </a>
              ) : (
                <span className="text-text-gray-light font-helvetica font-normal text-[13px] sm:text-[14px] leading-[1.5] tracking-[-0.01em] whitespace-pre-line break-words">
                  {item.value}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <ContactForm variant="modal" onSuccess={onClose} />
    </Modal>
  );
}
