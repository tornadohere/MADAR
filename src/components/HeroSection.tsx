"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownLeft, ArrowDownRight, Calculator } from "lucide-react";
import { COPY } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const { locale, dir } = useLanguage();
  const { config } = useSiteData();
  const ArrowIcon = dir === "rtl" ? ArrowDownLeft : ArrowDownRight;

  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const tiltWrapRef = useRef<HTMLDivElement>(null);
  const imgParallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Cinematic Entrance Timeline (Cartier x Apple spatial cadence)
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        headlineRef.current,
        { clipPath: "inset(0 0 100% 0)", y: 26, opacity: 0 },
        { clipPath: "inset(0 0 0% 0)", y: 0, opacity: 1, duration: 1.05 }
      )
        .fromTo(
          subRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85 },
          "-=0.65"
        )
        .fromTo(
          ctaRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          "-=0.55"
        )
        .fromTo(
          frameWrapRef.current,
          { clipPath: "inset(6% 0% 6% 0% round 24px)", opacity: 0, y: 22 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: "power3.out",
          },
          "-=0.9"
        )
        .fromTo(
          imgParallaxRef.current,
          { scale: 1.12 },
          { scale: 1.02, duration: 1.5, ease: "power2.out" },
          "-=1.15"
        );

      // 2. Scroll-scrubbed architectural parallax inside hero frame
      gsap.to(imgParallaxRef.current, {
        yPercent: 8,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle 3D pointer parallax on desktop (dedicated tilt wrapper — single transform channel)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !tiltWrapRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(tiltWrapRef.current, {
      rotateY: x * 4,
      rotateX: -y * 3.5,
      duration: 0.6,
      ease: "power2.out",
      transformPerspective: 1100,
    });
  };

  const handlePointerLeave = () => {
    if (!tiltWrapRef.current) return;
    gsap.to(tiltWrapRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.75,
      ease: "power3.out",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative bg-[#FAF9F6] pt-10 pb-14 sm:pt-16 sm:pb-22 overflow-hidden"
    >
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 space-y-7">
            <h1
              ref={headlineRef}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#0F354C] leading-[1.18] tracking-[-0.02em] text-balance will-change-transform"
            >
              {config.copy.heroHeadline[locale]}
            </h1>

            <p
              ref={subRef}
              className="text-base sm:text-lg font-light text-[#475B69] leading-[1.85] max-w-[46ch]"
            >
              {config.copy.heroSubheadline[locale]}
            </p>

            <div ref={ctaRef} className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#listings"
                className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#0F354C] text-white text-[15px] font-bold hover:bg-[#092435] transition-all duration-200 shadow-[0_12px_28px_rgba(15,53,76,0.18)]"
              >
                <span>{COPY.hero.primaryCta[locale]}</span>
                <ArrowIcon className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
              </a>

              <a
                href="#calculator"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-[#D8D2C5] bg-white text-[#0F354C] text-[15px] font-medium hover:border-[#0F354C] hover:bg-[#F2F0EB] transition-colors duration-200"
              >
                <Calculator className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.6} />
                <span>{COPY.hero.secondaryCta[locale]}</span>
              </a>
            </div>
          </div>

          {/* Architectural Feature Frame */}
          <div
            className="lg:col-span-7"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div ref={tiltWrapRef} className="will-change-transform">
              <div
                ref={frameWrapRef}
                className="relative rounded-3xl overflow-hidden border border-[#E5E1D8] bg-white shadow-[0_24px_60px_rgba(15,53,76,0.08)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <div ref={imgParallaxRef} className="relative h-full w-full will-change-transform">
                    <Image
                      src="/images/hero-compound.jpg"
                      alt={config.copy.heroHeadline[locale]}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Clean Limestone Caption Strip */}
                <div className="bg-white border-t border-[#E5E1D8] px-5 py-3.5 flex items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm font-medium text-[#475B69]">
                    {config.copy.heroImageCaption[locale]}
                  </p>
                  <span className="inline-block h-2 w-2 rounded-full bg-[#4AA3D8] shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
