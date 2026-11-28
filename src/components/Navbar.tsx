"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PhoneCall, Globe, Menu, X } from "lucide-react";
import { COPY } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

export function Navbar() {
  const { locale, toggleLocale } = useLanguage();
  const { config } = useSiteData();
  const brand = config.brand;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { href: "#about", label: COPY.nav.about[locale] },
    { href: "#services", label: COPY.nav.services[locale] },
    { href: "#listings", label: COPY.nav.listings[locale] },
    { href: "#calculator", label: COPY.nav.calculator[locale] },
    { href: "#contact", label: COPY.nav.contact[locale] },
  ];

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 120 && currentY > lastScrollY + 6 && !mobileOpen) {
        setHidden(true);
      } else if (currentY < lastScrollY - 4 || currentY <= 80) {
        setHidden(false);
      }
      lastScrollY = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !progressBarRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressBarRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E1D8] transition-transform duration-300 ease-out ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <a
          href="#top"
          className="flex items-center gap-3 group focus-visible:rounded-lg"
          aria-label={brand.name[locale]}
        >
          <div className="relative h-12 w-24 sm:w-28 overflow-hidden">
            <Image
              src={brand.logoPath}
              alt={brand.name[locale]}
              fill
              priority
              sizes="112px"
              className="object-contain object-center mix-blend-multiply"
            />
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[15px] font-medium text-[#475B69] hover:text-[#0F354C] transition-colors duration-200 underline-offset-8 hover:underline decoration-[#4AA3D8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions: Language Toggle + Hotline 19000 ONLY */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#E5E1D8] bg-white text-sm font-medium text-[#0F354C] hover:border-[#CFC9BC] hover:bg-[#F2F0EB] transition-colors duration-200 cursor-pointer"
            aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          >
            <Globe className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.6} />
            <span>{COPY.nav.langSwitch[locale]}</span>
          </button>

          <a
            href={`tel:${brand.hotline}`}
            className="inline-flex items-center gap-2 h-10 px-4 sm:px-5 rounded-full bg-[#0F354C] text-white text-sm font-bold tracking-wide hover:bg-[#092435] transition-colors duration-200 shadow-[0_8px_20px_rgba(15,53,76,0.16)]"
          >
            <PhoneCall className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
            <span className="tabular-nums">{brand.hotline}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E5E1D8] bg-white text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.7} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.7} />
            )}
          </button>
        </div>
      </div>

      {/* Scroll-scrubbed Architectural Progress Hairline */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="h-[2px] w-full bg-[#4AA3D8] origin-start will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E1D8] bg-[#FAF9F6] px-5 py-5">
          <nav className="flex flex-col gap-1" aria-label="Mobile Primary">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 px-3 rounded-xl text-base font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
