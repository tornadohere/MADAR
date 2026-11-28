"use client";

import React, { useState } from "react";
import { CinematicEngine, getLenis } from "@/components/CinematicEngine";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { KpiBar } from "@/components/KpiBar";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { ListingsSection } from "@/components/ListingsSection";
import { RoiCalculatorSection } from "@/components/RoiCalculatorSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { SiteDataProvider } from "@/context/SiteDataContext";

export default function HomePage() {
  const [prefilledUnitNote, setPrefilledUnitNote] = useState("");

  const handleRequestUnitStudy = (unitLabel: string) => {
    setPrefilledUnitNote(unitLabel);
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(contactEl, { offset: -72, duration: 1.1 });
      } else {
        contactEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <SiteDataProvider>
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F354C]">
        <CinematicEngine />
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <KpiBar />
          <AboutSection />
          <ServicesSection />
          <ListingsSection onRequestUnitStudy={handleRequestUnitStudy} />
          <RoiCalculatorSection />
          <ContactSection prefilledUnitNote={prefilledUnitNote} />
        </main>
        <Footer />
      </div>
    </SiteDataProvider>
  );
}
