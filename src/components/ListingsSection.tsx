"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MapPin,
  Maximize2,
  ArrowUpLeft,
  ArrowUpRight,
  X,
  Check,
  MessageCircle,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import {
  COPY,
  formatEgp,
  type ListingCategory,
  type PropertyListing,
} from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";
import { getLenis } from "@/components/CinematicEngine";

gsap.registerPlugin(ScrollTrigger);

interface ListingsSectionProps {
  onRequestUnitStudy: (unitLabel: string) => void;
}

const CATEGORIES: ListingCategory[] = ["all", "residential", "administrative", "coastal"];

export function ListingsSection({ onRequestUnitStudy }: ListingsSectionProps) {
  const { locale, dir } = useLanguage();
  const { listings, config } = useSiteData();
  const [activeCategory, setActiveCategory] = useState<ListingCategory>("all");
  const [selectedUnit, setSelectedUnit] = useState<PropertyListing | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasInteractedFilter = useRef(false);

  const ArrowIcon = dir === "rtl" ? ArrowUpLeft : ArrowUpRight;

  const filtered =
    activeCategory === "all"
      ? listings
      : listings.filter((item) => item.category === activeCategory);

  // Initial scroll reveal for header + cards
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".listings-header"),
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".listing-card"),
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Crisp choreography when switching category filter tabs
  useEffect(() => {
    if (!hasInteractedFilter.current) {
      hasInteractedFilter.current = true;
      return;
    }
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll(".listing-card");
    gsap.fromTo(
      cards,
      { y: 18, opacity: 0, scale: 0.985 },
      { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.07, ease: "power3.out" }
    );
  }, [activeCategory]);

  useEffect(() => {
    if (!selectedUnit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedUnit(null);
    };
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      getLenis()?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedUnit]);

  return (
    <section ref={sectionRef} id="listings" className="bg-[#FAF9F6] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header + Category Filter */}
        <div className="listings-header flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F354C] leading-[1.28] text-balance">
              {COPY.listings.heading[locale]}
            </h2>
            <p className="text-base sm:text-lg font-light text-[#475B69] leading-[1.8]">
              {COPY.listings.subtitle[locale]}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={locale === "ar" ? "تصنيف الوحدات" : "Filter units"}
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#F2F0EB] border border-[#E5E1D8] self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`h-10 px-4 sm:px-5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#0F354C] text-white shadow-[0_6px_16px_rgba(15,53,76,0.16)]"
                      : "text-[#475B69] hover:text-[#0F354C] hover:bg-white"
                  }`}
                >
                  {COPY.listings.filters[category][locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Listings Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8">
          {filtered.map((unit) => (
            <article
              key={unit.id}
              className="listing-card group rounded-3xl border border-[#E5E1D8] bg-white overflow-hidden transition-all duration-300 hover:border-[#CFC9BC] hover:shadow-[0_22px_50px_rgba(15,53,76,0.08)] flex flex-col"
            >
              {/* Unit Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2F0EB]">
                <Image
                  src={unit.image}
                  alt={`${unit.title[locale]} - ${unit.compound[locale]}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute top-4 start-4 flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border border-[#E5E1D8] text-xs font-bold text-[#0F354C]">
                    {unit.categoryLabel[locale]}
                  </span>
                </div>
                <div className="absolute top-4 end-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border border-[#E5E1D8] text-xs font-bold text-[#0F354C] tabular-nums">
                    <TrendingUp className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.8} />
                    <span>ROI ~{unit.estimatedAnnualRoi}%</span>
                  </span>
                </div>
              </div>

              {/* Unit Body */}
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#6F7E88]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <MapPin className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.6} />
                      <span>{unit.region[locale]}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                      <Maximize2 className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.6} />
                      <span>
                        {unit.areaSqm} {COPY.listings.sqm[locale]}
                      </span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#0F354C] leading-snug">
                      {unit.title[locale]} — {unit.compound[locale]}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] font-light text-[#475B69]">
                      {unit.details[locale]}
                    </p>
                  </div>
                </div>

                {/* Price & Payment Strip */}
                <div className="pt-5 border-t border-[#E5E1D8] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xl sm:text-2xl font-bold text-[#0F354C] tabular-nums">
                      {formatEgp(unit.priceEgp, locale)}
                    </p>
                    <p className="text-xs sm:text-sm text-[#6F7E88] tabular-nums">
                      {unit.downPaymentPercent}% {COPY.listings.downPayment[locale]} ·{" "}
                      {COPY.listings.upTo[locale]} {unit.installmentYears}{" "}
                      {COPY.listings.years[locale]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUnit(unit)}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-[#D8D2C5] bg-[#FAF9F6] text-sm font-bold text-[#0F354C] hover:bg-[#0F354C] hover:text-white hover:border-[#0F354C] transition-colors duration-200 cursor-pointer shrink-0"
                  >
                    <span>{COPY.listings.viewDetails[locale]}</span>
                    <ArrowIcon className="w-4 h-4" strokeWidth={1.7} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Unit Details & Payment Breakdown Modal */}
      {selectedUnit && (
        <UnitDetailsModal
          unit={selectedUnit}
          whatsappNumber={config.brand.whatsappNumber}
          onClose={() => setSelectedUnit(null)}
          onRequestStudy={() => {
            const label = `${selectedUnit.title[locale]} - ${selectedUnit.compound[locale]} (${selectedUnit.region[locale]})`;
            setSelectedUnit(null);
            onRequestUnitStudy(label);
          }}
        />
      )}
    </section>
  );
}

interface UnitDetailsModalProps {
  unit: PropertyListing;
  whatsappNumber: string;
  onClose: () => void;
  onRequestStudy: () => void;
}

function UnitDetailsModal({
  unit,
  whatsappNumber,
  onClose,
  onRequestStudy,
}: UnitDetailsModalProps) {
  const { locale } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !panelRef.current) return;

    gsap.fromTo(
      panelRef.current,
      { y: 20, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power3.out" }
    );
  }, []);

  const downPaymentAmount = unit.priceEgp * (unit.downPaymentPercent / 100);
  const remainingAmount = unit.priceEgp - downPaymentAmount;
  const monthlyInstallment = remainingAmount / (unit.installmentYears * 12);
  const quarterlyInstallment = remainingAmount / (unit.installmentYears * 4);

  const whatsappText = encodeURIComponent(
    locale === "ar"
      ? `مرحباً مَدَار العقارية، أرغب في الاستفسار عن: ${unit.title.ar} – ${unit.compound.ar} (${unit.region.ar}) بسعر ${formatEgp(unit.priceEgp, "ar")}.`
      : `Hello Madar Real Estate, I would like to inquire about: ${unit.title.en} – ${unit.compound.en} (${unit.region.en}) listed at ${formatEgp(unit.priceEgp, "en")}.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0F354C]/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unit-modal-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#E5E1D8] shadow-[0_32px_80px_rgba(15,53,76,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Image Banner */}
        <div className="relative aspect-[16/8] w-full bg-[#F2F0EB]">
          <Image
            src={unit.image}
            alt={unit.title[locale]}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={COPY.listings.close[locale]}
            className="absolute top-4 end-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 border border-[#E5E1D8] text-[#0F354C] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.7} />
          </button>
          <span className="absolute bottom-4 start-4 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E5E1D8] text-xs font-bold text-[#0F354C]">
            {unit.region[locale]} · {unit.areaSqm} {COPY.listings.sqm[locale]}
          </span>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h3 id="unit-modal-title" className="text-2xl font-bold text-[#0F354C]">
                {unit.title[locale]} — {unit.compound[locale]}
              </h3>
              <p className="text-sm sm:text-base font-light text-[#475B69]">
                {unit.details[locale]}
              </p>
            </div>
            <div className="sm:text-end shrink-0">
              <p className="text-2xl font-bold text-[#0F354C] tabular-nums">
                {formatEgp(unit.priceEgp, locale)}
              </p>
              <p className="text-xs font-medium text-[#4AA3D8] mt-0.5">
                {unit.deliveryNote[locale]}
              </p>
            </div>
          </div>

          {/* Highlights */}
          <div className="flex flex-wrap gap-2">
            {unit.highlights[locale].map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-xs font-medium text-[#0F354C]"
              >
                <Check className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={2} />
                <span>{tag}</span>
              </span>
            ))}
          </div>

          {/* Payment Plan Breakdown Table */}
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F354C]">
              <CalendarClock className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
              <span>{COPY.listings.modalTitle[locale]}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-[#E5E1D8] p-4">
                <p className="text-xs text-[#6F7E88]">
                  {COPY.listings.downPaymentAmount[locale]} ({unit.downPaymentPercent}%)
                </p>
                <p className="mt-1 text-lg font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(downPaymentAmount, locale)}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#E5E1D8] p-4">
                <p className="text-xs text-[#6F7E88]">
                  {COPY.listings.remainingAmount[locale]} ({unit.installmentYears}{" "}
                  {COPY.listings.years[locale]})
                </p>
                <p className="mt-1 text-lg font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(remainingAmount, locale)}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#E5E1D8] p-4">
                <p className="text-xs text-[#6F7E88]">
                  {COPY.listings.monthlyInstallment[locale]}
                </p>
                <p className="mt-1 text-lg font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(monthlyInstallment, locale)}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#E5E1D8] p-4">
                <p className="text-xs text-[#6F7E88]">
                  {COPY.listings.quarterlyInstallment[locale]}
                </p>
                <p className="mt-1 text-lg font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(quarterlyInstallment, locale)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E5E1D8] text-sm">
              <span className="text-[#475B69]">{COPY.listings.estimatedRoi[locale]}</span>
              <span className="font-bold text-[#0F354C] tabular-nums">
                <span className="text-[#4AA3D8]">{unit.estimatedAnnualRoi}%</span> /{" "}
                {locale === "ar" ? "سنوياً" : "Year"}
              </span>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] transition-colors shadow-[0_10px_24px_rgba(15,53,76,0.18)]"
            >
              <MessageCircle className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
              <span>{COPY.listings.inquireWhatsapp[locale]}</span>
            </a>

            <button
              type="button"
              onClick={onRequestStudy}
              className="flex-1 inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-[#D8D2C5] bg-white text-[#0F354C] text-sm font-bold hover:bg-[#FAF9F6] hover:border-[#0F354C] transition-colors cursor-pointer"
            >
              <span>{COPY.listings.bookConsultation[locale]}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
