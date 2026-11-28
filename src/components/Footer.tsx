"use client";

import React from "react";
import Image from "next/image";
import { PhoneCall, Mail, AtSign } from "lucide-react";
import { COPY } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

export function Footer() {
  const { locale } = useLanguage();
  const { config } = useSiteData();
  const brand = config.brand;

  return (
    <footer className="bg-[#F2F0EB] border-t border-[#E5E1D8] text-[#475B69]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[#DCD6CA]">
          <div className="flex items-center gap-4">
            <div className="relative h-12 w-24 overflow-hidden shrink-0">
              <Image
                src={brand.logoPath}
                alt={brand.name[locale]}
                fill
                sizes="96px"
                className="object-contain object-center mix-blend-multiply"
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-base font-bold text-[#0F354C]">{brand.name[locale]}</p>
              <p className="text-sm font-light text-[#475B69]">{brand.tagline[locale]}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a
              href={`tel:${brand.hotline}`}
              className="inline-flex items-center gap-2 font-bold text-[#0F354C] hover:text-[#4AA3D8] transition-colors tabular-nums"
            >
              <PhoneCall className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
              <span>{brand.hotline}</span>
            </a>
            <a
              href={`mailto:${brand.email}`}
              className="inline-flex items-center gap-2 hover:text-[#0F354C] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
              <span dir="ltr">{brand.email}</span>
            </a>
            <span className="inline-flex items-center gap-1.5 text-[#0F354C] font-medium">
              <AtSign className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
              <span dir="ltr">{brand.socialHandle}</span>
            </span>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#6F7E88]">
          <p>
            © 2026 {COPY.footer.rights[locale]} ({brand.name.en}).
          </p>
          <nav className="flex flex-wrap items-center gap-5" aria-label="Footer">
            <a href="#about" className="hover:text-[#0F354C] transition-colors">
              {COPY.nav.about[locale]}
            </a>
            <a href="#services" className="hover:text-[#0F354C] transition-colors">
              {COPY.nav.services[locale]}
            </a>
            <a href="#listings" className="hover:text-[#0F354C] transition-colors">
              {COPY.nav.listings[locale]}
            </a>
            <a href="#calculator" className="hover:text-[#0F354C] transition-colors">
              {COPY.nav.calculator[locale]}
            </a>
            <a href="#contact" className="hover:text-[#0F354C] transition-colors">
              {COPY.nav.contact[locale]}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
