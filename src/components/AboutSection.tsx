"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, Target } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const { locale } = useLanguage();
  const { config } = useSiteData();
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Curtain wipe + subtle scrubbed parallax on architectural studio photo
      gsap.fromTo(
        imageWrapRef.current,
        { clipPath: "inset(8% 0% 8% 0% round 24px)", opacity: 0 },
        {
          clipPath: "inset(0% 0% 0% 0% round 24px)",
          opacity: 1,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        imageInnerRef.current,
        { yPercent: -5, scale: 1.08 },
        {
          yPercent: 5,
          scale: 1.02,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".about-reveal"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 76%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="bg-[#FAF9F6] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Architectural Editorial Visual */}
          <div className="lg:col-span-5">
            <div
              ref={imageWrapRef}
              className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#E5E1D8] bg-white shadow-[0_18px_45px_rgba(15,53,76,0.06)]"
            >
              <div ref={imageInnerRef} className="relative h-full w-full will-change-transform">
                <Image
                  src="/images/about-advisory.jpg"
                  alt={config.copy.aboutHeading[locale]}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Story + Vision & Mission */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              <h2 className="about-reveal text-3xl sm:text-4xl font-bold text-[#0F354C] leading-[1.28] text-balance">
                {config.copy.aboutHeading[locale]}
              </h2>
              <p className="about-reveal text-base sm:text-lg font-light text-[#475B69] leading-[1.9] max-w-[65ch]">
                {config.copy.aboutBody[locale]}
              </p>
            </div>

            {/* Vision & Mission Architectural Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E5E1D8]">
              <div className="about-reveal rounded-2xl bg-white border border-[#E5E1D8] p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-[#0F354C]">
                  <Compass className="w-5 h-5 text-[#4AA3D8]" strokeWidth={1.6} />
                </div>
                <h3 className="text-lg font-bold text-[#0F354C]">
                  {config.copy.visionTitle[locale]}
                </h3>
                <p className="text-sm sm:text-[15px] font-light text-[#475B69] leading-[1.8]">
                  {config.copy.visionBody[locale]}
                </p>
              </div>

              <div className="about-reveal rounded-2xl bg-white border border-[#E5E1D8] p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-[#0F354C]">
                  <Target className="w-5 h-5 text-[#4AA3D8]" strokeWidth={1.6} />
                </div>
                <h3 className="text-lg font-bold text-[#0F354C]">
                  {config.copy.missionTitle[locale]}
                </h3>
                <p className="text-sm sm:text-[15px] font-light text-[#475B69] leading-[1.8]">
                  {config.copy.missionBody[locale]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
