"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Home, Building2, Repeat, BarChart3 } from "lucide-react";
import { COPY, type AdvisoryService } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

const SERVICE_ICONS: Record<
  AdvisoryService["icon"],
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  home: Home,
  building: Building2,
  repeat: Repeat,
  barChart: BarChart3,
};

export function ServicesSection() {
  const { locale } = useLanguage();
  const { config } = useSiteData();
  const services = config.services;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".service-header"),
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
        sectionRef.current!.querySelectorAll(".service-row"),
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.11,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="bg-[#F2F0EB] border-y border-[#E5E1D8] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="service-header max-w-2xl space-y-4 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F354C] leading-[1.28] text-balance">
            {COPY.services.heading[locale]}
          </h2>
          <p className="text-base sm:text-lg font-light text-[#475B69] leading-[1.8]">
            {COPY.services.subtitle[locale]}
          </p>
        </div>

        {/* Architectural 2-column ledger rows */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#DCD6CA]">
          {services.map((service, index) => {
            const Icon = SERVICE_ICONS[service.icon] ?? Home;
            const isOddColumn = index % 2 === 1;

            return (
              <div
                key={service.id}
                className={`service-row py-8 sm:py-10 border-b border-[#DCD6CA] flex flex-col justify-between gap-5 transition-colors duration-200 hover:bg-[#FAF9F6]/80 px-4 sm:px-8 ${
                  isOddColumn ? "md:border-s md:border-[#DCD6CA]" : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white border border-[#E5E1D8] text-[#0F354C] shadow-[0_4px_12px_rgba(15,53,76,0.04)]">
                      <Icon className="w-5 h-5 text-[#4AA3D8]" strokeWidth={1.6} />
                    </div>
                    <span className="text-xs font-medium text-[#6F7E88] bg-white px-3 py-1 rounded-full border border-[#E5E1D8]">
                      {service.scope[locale]}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0F354C]">
                    {service.title[locale]}
                  </h3>

                  <p className="text-[15px] font-light text-[#475B69] leading-[1.85] max-w-[52ch]">
                    {service.description[locale]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
