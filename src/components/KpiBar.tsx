"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

export function KpiBar() {
  const { locale } = useLanguage();
  const { config } = useSiteData();
  const kpiStats = config.kpiStats;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const items = sectionRef.current?.querySelectorAll(".kpi-item");
      if (items && items.length > 0) {
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [locale, kpiStats]);

  return (
    <section
      ref={sectionRef}
      aria-label={locale === "ar" ? "الأرقام والإنجازات" : "Key Figures"}
      className="bg-[#F2F0EB] border-y border-[#E5E1D8]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:rtl:divide-x-reverse divide-[#DDD8CE]">
          {kpiStats.map((stat) => (
            <div
              key={stat.id}
              className="kpi-item py-8 sm:py-10 px-4 sm:px-7 first:ps-0 last:pe-0 flex flex-col justify-between gap-2"
            >
              <span className="text-3xl sm:text-4xl font-bold text-[#0F354C] tabular-nums tracking-tight">
                {stat.value[locale]}
              </span>
              <span className="text-sm sm:text-[15px] font-normal text-[#475B69] leading-relaxed">
                {stat.label[locale]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
