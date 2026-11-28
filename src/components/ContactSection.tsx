"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MapPin,
  PhoneCall,
  MessageCircle,
  Mail,
  Clock,
  AtSign,
  CheckCircle2,
  Send,
  Loader2,
} from "lucide-react";
import { COPY } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteDataContext";

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  prefilledUnitNote: string;
}

export function ContactSection({ prefilledUnitNote }: ContactSectionProps) {
  const { locale } = useLanguage();
  const { config } = useSiteData();
  const brand = config.brand;
  const branches = config.branches;
  const sectionRef = useRef<HTMLElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("residential");
  const [branch, setBranch] = useState(branches[0]?.id ?? "new-cairo");
  const [budget, setBudget] = useState("8-12m");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".contact-reveal"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prefilledUnitNote) {
      setNotes(prefilledUnitNote);
      setSubmitted(false);
    }
  }, [prefilledUnitNote]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 8) {
      setErrorMsg(
        locale === "ar"
          ? "يرجى إدخال الاسم ورقم هاتف صحيح لكي يتمكن مستشارنا من التواصل معك."
          : "Please enter your name and a valid phone number so our advisor can reach you."
      );
      return;
    }

    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          interest,
          branch,
          budget,
          notes: notes.trim(),
        }),
      });
      if (!res.ok) {
        throw new Error("Request failed");
      }
      setSubmitted(true);
    } catch {
      setErrorMsg(
        locale === "ar"
          ? "حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى أو التواصل عبر واتساب."
          : "Could not submit your request. Please try again or reach us via WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    setNotes("");
    setSubmitted(false);
  };

  return (
    <section ref={sectionRef} id="contact" className="bg-[#FAF9F6] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="contact-reveal max-w-2xl space-y-4 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F354C] leading-[1.28] text-balance">
            {COPY.contact.heading[locale]}
          </h2>
          <p className="text-base sm:text-lg font-light text-[#475B69] leading-[1.8]">
            {COPY.contact.subtitle[locale]}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Consultation Form Column */}
          <div className="contact-reveal lg:col-span-7 rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 shadow-[0_14px_40px_rgba(15,53,76,0.04)]">
            {submitted ? (
              <div className="py-10 text-center space-y-5">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] text-[#4AA3D8] mx-auto">
                  <CheckCircle2 className="w-7 h-7" strokeWidth={1.7} />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h3 className="text-2xl font-bold text-[#0F354C]">
                    {COPY.contact.successTitle[locale]}
                  </h3>
                  <p className="text-sm sm:text-base font-light text-[#475B69] leading-relaxed">
                    {COPY.contact.successBody[locale]}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={`https://wa.me/${brand.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
                    <span>{COPY.contact.whatsappDirect[locale]}</span>
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center h-11 px-6 rounded-full border border-[#D8D2C5] bg-white text-sm font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
                  >
                    {COPY.contact.newRequest[locale]}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h3 className="text-xl font-bold text-[#0F354C] mb-2">
                  {COPY.contact.formTitle[locale]}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#0F354C]"
                    >
                      {COPY.contact.nameLabel[locale]}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={COPY.contact.namePlaceholder[locale]}
                      className="w-full h-12 px-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-medium text-[#0F354C]"
                    >
                      {COPY.contact.phoneLabel[locale]}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={COPY.contact.phonePlaceholder[locale]}
                      className="w-full h-12 px-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors tabular-nums text-start"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-interest"
                      className="block text-sm font-medium text-[#0F354C]"
                    >
                      {COPY.contact.interestLabel[locale]}
                    </label>
                    <select
                      id="contact-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] focus:bg-white focus:border-[#0F354C] transition-colors"
                    >
                      {COPY.contact.interestOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt[locale]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-budget"
                      className="block text-sm font-medium text-[#0F354C]"
                    >
                      {COPY.contact.budgetLabel[locale]}
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] focus:bg-white focus:border-[#0F354C] transition-colors"
                    >
                      {COPY.contact.budgetOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt[locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-branch"
                    className="block text-sm font-medium text-[#0F354C]"
                  >
                    {COPY.contact.branchLabel[locale]}
                  </label>
                  <select
                    id="contact-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] focus:bg-white focus:border-[#0F354C] transition-colors"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label[locale]} — {b.city[locale]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-notes"
                    className="block text-sm font-medium text-[#0F354C]"
                  >
                    {COPY.contact.notesLabel[locale]}
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={COPY.contact.notesPlaceholder[locale]}
                    className="w-full p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors resize-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-sm font-medium text-[#B93829]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] disabled:opacity-60 transition-colors shadow-[0_10px_24px_rgba(15,53,76,0.18)] cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 text-[#4AA3D8] animate-spin" strokeWidth={1.8} />
                    ) : (
                      <Send className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
                    )}
                    <span>
                      {submitting
                        ? locale === "ar"
                          ? "جاري الإرسال..."
                          : "Submitting..."
                        : COPY.contact.submitBtn[locale]}
                    </span>
                  </button>

                  <a
                    href={`https://wa.me/${brand.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-[#D8D2C5] bg-white text-sm font-bold text-[#0F354C] hover:border-[#0F354C] hover:bg-[#F2F0EB] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                    <span>{COPY.contact.whatsappDirect[locale]}</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Branches & Direct Info Column */}
          <div className="contact-reveal lg:col-span-5 space-y-6">
            {/* Two Branches */}
            <div className="space-y-4">
              {branches.map((office) => (
                <div
                  key={office.id}
                  className="rounded-2xl bg-white border border-[#E5E1D8] p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0F354C]">
                      {office.label[locale]}
                    </span>
                    <span className="text-xs font-medium text-[#6F7E88]">
                      {office.city[locale]}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#475B69] leading-relaxed">
                    <MapPin
                      className="w-4 h-4 text-[#4AA3D8] shrink-0 mt-1"
                      strokeWidth={1.7}
                    />
                    <p>{office.address[locale]}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Channels Box */}
            <div className="rounded-2xl bg-[#F2F0EB] border border-[#E5E1D8] p-6 space-y-4">
              <h3 className="text-base font-bold text-[#0F354C]">
                {COPY.contact.directChannels[locale]}
              </h3>

              <div className="space-y-3.5 text-sm text-[#475B69]">
                <a
                  href={`tel:${brand.hotline}`}
                  className="flex items-center gap-3 hover:text-[#0F354C] transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-[#4AA3D8] shrink-0" strokeWidth={1.7} />
                  <span>
                    {COPY.nav.hotlineLabel[locale]}:{" "}
                    <strong className="text-[#0F354C] tabular-nums">{brand.hotline}</strong>
                  </span>
                </a>

                <a
                  href={`https://wa.me/${brand.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-[#0F354C] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#4AA3D8] shrink-0" strokeWidth={1.7} />
                  <span dir="ltr" className="tabular-nums font-medium text-[#0F354C]">
                    {brand.phoneDisplay}
                  </span>
                </a>

                <a
                  href={`mailto:${brand.email}`}
                  className="flex items-center gap-3 hover:text-[#0F354C] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#4AA3D8] shrink-0" strokeWidth={1.7} />
                  <span dir="ltr">{brand.email}</span>
                </a>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#4AA3D8] shrink-0 mt-0.5" strokeWidth={1.7} />
                  <span>{brand.workingHours[locale]}</span>
                </div>

                <div className="flex items-center gap-3">
                  <AtSign className="w-4 h-4 text-[#4AA3D8] shrink-0" strokeWidth={1.7} />
                  <span dir="ltr" className="font-medium text-[#0F354C]">
                    {brand.socialHandle}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
