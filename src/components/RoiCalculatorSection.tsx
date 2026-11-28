"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Calculator, TrendingUp, Info } from "lucide-react";
import { COPY, formatEgp } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

export function RoiCalculatorSection() {
  const { locale } = useLanguage();
  const { listings } = useSiteData();
  const sectionRef = useRef<HTMLElement>(null);

  const firstUnit = listings[0];
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    firstUnit?.id ?? "custom"
  );
  const [price, setPrice] = useState<number>(firstUnit?.priceEgp ?? 8450000);
  const [downPercent, setDownPercent] = useState<number>(
    firstUnit?.downPaymentPercent ?? 10
  );
  const [years, setYears] = useState<number>(firstUnit?.installmentYears ?? 8);
  const [roiRate, setRoiRate] = useState<number>(firstUnit?.estimatedAnnualRoi ?? 9.5);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".calc-reveal"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSelectPreset = (unitId: string) => {
    const unit = listings.find((u) => u.id === unitId);
    if (!unit) return;
    setSelectedPresetId(unit.id);
    setPrice(unit.priceEgp);
    setDownPercent(unit.downPaymentPercent);
    setYears(unit.installmentYears);
    setRoiRate(unit.estimatedAnnualRoi);
  };

  const downPaymentAmount = price * (downPercent / 100);
  const remainingAmount = Math.max(0, price - downPaymentAmount);
  const monthlyInstallment = remainingAmount / (years * 12);
  const quarterlyInstallment = remainingAmount / (years * 4);
  const annualRentalIncome = price * (roiRate / 100);
  const paybackYears = roiRate > 0 ? (100 / roiRate).toFixed(1) : "—";

  return (
    <section
      ref={sectionRef}
      id="calculator"
      className="bg-[#F2F0EB] border-y border-[#E5E1D8] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="calc-reveal max-w-2xl space-y-4 mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F354C] leading-[1.28] text-balance">
            {COPY.calculator.heading[locale]}
          </h2>
          <p className="text-base sm:text-lg font-light text-[#475B69] leading-[1.8]">
            {COPY.calculator.subtitle[locale]}
          </p>
        </div>

        {/* Preset Unit Quick-Fill Pills */}
        <div className="calc-reveal mb-8 space-y-3">
          <p className="text-sm font-medium text-[#6F7E88]">
            {COPY.calculator.selectUnit[locale]}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {listings.map((unit) => {
              const isSelected = selectedPresetId === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleSelectPreset(unit.id)}
                  className={`h-10 px-4 rounded-full text-xs sm:text-sm font-medium border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-[#0F354C] text-white border-[#0F354C] shadow-[0_6px_16px_rgba(15,53,76,0.16)]"
                      : "bg-white text-[#0F354C] border-[#E5E1D8] hover:border-[#0F354C]"
                  }`}
                >
                  {unit.compound[locale]} — {unit.region[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculator Split Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls Column */}
          <div className="calc-reveal lg:col-span-7 rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 space-y-7 shadow-[0_14px_40px_rgba(15,53,76,0.04)]">
            {/* Unit Price Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="calc-price" className="text-sm font-medium text-[#0F354C]">
                  {COPY.calculator.unitPriceLabel[locale]}
                </label>
                <span className="text-base sm:text-lg font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(price, locale)}
                </span>
              </div>
              <input
                id="calc-price"
                type="range"
                min={3000000}
                max={30000000}
                step={250000}
                value={price}
                onChange={(e) => {
                  setSelectedPresetId("custom");
                  setPrice(Number(e.target.value));
                }}
                className="madar-range"
              />
              <div className="flex justify-between text-xs text-[#6F7E88] tabular-nums">
                <span>{formatEgp(3000000, locale)}</span>
                <span>{formatEgp(30000000, locale)}</span>
              </div>
            </div>

            {/* Down Payment Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="calc-down" className="text-sm font-medium text-[#0F354C]">
                  {COPY.calculator.downPaymentLabel[locale]}
                </label>
                <span className="text-base sm:text-lg font-bold text-[#0F354C] tabular-nums">
                  {downPercent}%
                </span>
              </div>
              <input
                id="calc-down"
                type="range"
                min={5}
                max={40}
                step={5}
                value={downPercent}
                onChange={(e) => {
                  setSelectedPresetId("custom");
                  setDownPercent(Number(e.target.value));
                }}
                className="madar-range"
              />
              <div className="flex justify-between text-xs text-[#6F7E88] tabular-nums">
                <span>5%</span>
                <span>40%</span>
              </div>
            </div>

            {/* Installment Years Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="calc-years" className="text-sm font-medium text-[#0F354C]">
                  {COPY.calculator.yearsLabel[locale]}
                </label>
                <span className="text-base sm:text-lg font-bold text-[#0F354C] tabular-nums">
                  {years} {COPY.listings.years[locale]}
                </span>
              </div>
              <input
                id="calc-years"
                type="range"
                min={4}
                max={10}
                step={1}
                value={years}
                onChange={(e) => {
                  setSelectedPresetId("custom");
                  setYears(Number(e.target.value));
                }}
                className="madar-range"
              />
              <div className="flex justify-between text-xs text-[#6F7E88] tabular-nums">
                <span>4 {COPY.listings.years[locale]}</span>
                <span>10 {COPY.listings.years[locale]}</span>
              </div>
            </div>

            {/* Expected Annual ROI Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="calc-roi" className="text-sm font-medium text-[#0F354C]">
                  {COPY.calculator.roiRateLabel[locale]}
                </label>
                <span className="text-base sm:text-lg font-bold text-[#4AA3D8] tabular-nums">
                  {roiRate}%
                </span>
              </div>
              <input
                id="calc-roi"
                type="range"
                min={6}
                max={18}
                step={0.5}
                value={roiRate}
                onChange={(e) => {
                  setSelectedPresetId("custom");
                  setRoiRate(Number(e.target.value));
                }}
                className="madar-range"
              />
              <div className="flex justify-between text-xs text-[#6F7E88] tabular-nums">
                <span>6%</span>
                <span>18%</span>
              </div>
            </div>
          </div>

          {/* Results Summary Column */}
          <div className="calc-reveal lg:col-span-5 rounded-3xl bg-white border border-[#D8D2C5] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_18px_46px_rgba(15,53,76,0.06)]">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E1D8]">
                <div className="inline-flex items-center gap-2 text-[#0F354C] font-bold">
                  <Calculator className="w-5 h-5 text-[#4AA3D8]" strokeWidth={1.7} />
                  <span>{locale === "ar" ? "ملخص التخطيط المالي" : "Financial Summary"}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF5FA] text-xs font-bold text-[#0F354C] tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                  <span>ROI {roiRate}%</span>
                </span>
              </div>

              {/* Highlighted Primary Output */}
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-5 space-y-1.5">
                <p className="text-xs sm:text-sm font-medium text-[#6F7E88]">
                  {COPY.calculator.resultMonthly[locale]}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#0F354C] tabular-nums">
                  {formatEgp(monthlyInstallment, locale)}
                </p>
              </div>

              {/* Ledger Rows */}
              <dl className="divide-y divide-[#E5E1D8]">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-sm text-[#475B69]">
                    {COPY.calculator.resultDownPayment[locale]}
                  </dt>
                  <dd className="text-sm sm:text-base font-bold text-[#0F354C] tabular-nums">
                    {formatEgp(downPaymentAmount, locale)}
                  </dd>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-sm text-[#475B69]">
                    {COPY.calculator.resultQuarterly[locale]}
                  </dt>
                  <dd className="text-sm sm:text-base font-bold text-[#0F354C] tabular-nums">
                    {formatEgp(quarterlyInstallment, locale)}
                  </dd>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-sm text-[#475B69]">
                    {COPY.calculator.resultAnnualRent[locale]}
                  </dt>
                  <dd className="text-sm sm:text-base font-bold text-[#4AA3D8] tabular-nums">
                    {formatEgp(annualRentalIncome, locale)}
                  </dd>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-sm text-[#475B69]">
                    {COPY.calculator.resultPayback[locale]}
                  </dt>
                  <dd className="text-sm sm:text-base font-bold text-[#0F354C] tabular-nums">
                    ~{paybackYears} {COPY.calculator.yearsUnit[locale]}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-start gap-2.5 pt-4 border-t border-[#E5E1D8] text-xs text-[#6F7E88] leading-relaxed">
              <Info className="w-4 h-4 text-[#4AA3D8] shrink-0 mt-0.5" strokeWidth={1.7} />
              <p>{COPY.calculator.disclaimer[locale]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
