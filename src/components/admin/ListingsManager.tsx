"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Save,
  MapPin,
  Maximize2,
  TrendingUp,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { formatEgp } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import type { ManagedPropertyListing } from "@/types/site";

interface ListingsManagerProps {
  listings: ManagedPropertyListing[];
  onCreated: (listing: ManagedPropertyListing) => void;
  onUpdated: (listing: ManagedPropertyListing) => void;
  onDeleted: (id: string) => void;
}

const PRESET_IMAGES = [
  { path: "/images/unit-solara.jpg", labelAr: "سولارا — سكني", labelEn: "Solara — Residential" },
  { path: "/images/unit-zayed-hills.jpg", labelAr: "زايد هيلز — تاون هاوس", labelEn: "Zayed Hills — Townhouse" },
  { path: "/images/unit-iconic-tower.jpg", labelAr: "أيكونيك تاور — إداري", labelEn: "Iconic Tower — Office" },
  { path: "/images/unit-lazorde-bay.jpg", labelAr: "لازورد باي — ساحلي", labelEn: "Lazorde Bay — Coastal" },
  { path: "/images/hero-compound.jpg", labelAr: "كمبوند معماري عام", labelEn: "Architectural Compound" },
  { path: "/images/about-advisory.jpg", labelAr: "مقر استشاري", labelEn: "Advisory Gallery" },
];

interface ListingFormState {
  id?: string;
  titleAr: string;
  titleEn: string;
  compoundAr: string;
  compoundEn: string;
  regionAr: string;
  regionEn: string;
  category: "residential" | "administrative" | "coastal";
  areaSqm: string;
  priceEgp: string;
  downPaymentPercent: string;
  installmentYears: string;
  estimatedAnnualRoi: string;
  detailsAr: string;
  detailsEn: string;
  highlightsAr: string;
  highlightsEn: string;
  deliveryNoteAr: string;
  deliveryNoteEn: string;
  image: string;
  isActive: boolean;
  sortOrder: string;
}

function createEmptyForm(nextOrder: number): ListingFormState {
  return {
    titleAr: "",
    titleEn: "",
    compoundAr: "",
    compoundEn: "",
    regionAr: "",
    regionEn: "",
    category: "residential",
    areaSqm: "150",
    priceEgp: "8500000",
    downPaymentPercent: "10",
    installmentYears: "8",
    estimatedAnnualRoi: "10",
    detailsAr: "",
    detailsEn: "",
    highlightsAr: "",
    highlightsEn: "",
    deliveryNoteAr: "",
    deliveryNoteEn: "",
    image: "/images/unit-solara.jpg",
    isActive: true,
    sortOrder: String(nextOrder),
  };
}

function fromListing(u: ManagedPropertyListing): ListingFormState {
  return {
    id: u.id,
    titleAr: u.title.ar,
    titleEn: u.title.en,
    compoundAr: u.compound.ar,
    compoundEn: u.compound.en,
    regionAr: u.region.ar,
    regionEn: u.region.en,
    category: u.category,
    areaSqm: String(u.areaSqm),
    priceEgp: String(u.priceEgp),
    downPaymentPercent: String(u.downPaymentPercent),
    installmentYears: String(u.installmentYears),
    estimatedAnnualRoi: String(u.estimatedAnnualRoi),
    detailsAr: u.details.ar,
    detailsEn: u.details.en,
    highlightsAr: u.highlights.ar.join(", "),
    highlightsEn: u.highlights.en.join(", "),
    deliveryNoteAr: u.deliveryNote.ar,
    deliveryNoteEn: u.deliveryNote.en,
    image: u.image,
    isActive: u.isActive,
    sortOrder: String(u.sortOrder),
  };
}

export function ListingsManager({
  listings,
  onCreated,
  onUpdated,
  onDeleted,
}: ListingsManagerProps) {
  const { locale } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ListingFormState>(() =>
    createEmptyForm(listings.length + 1)
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const openCreate = () => {
    setForm(createEmptyForm(listings.length + 1));
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (unit: ManagedPropertyListing) => {
    setForm(fromListing(unit));
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleAr.trim() || !form.compoundAr.trim()) {
      setFormError(
        locale === "ar"
          ? "يرجى إدخال اسم الوحدة واسم المشروع بالعربية على الأقل."
          : "Please enter at least the Arabic unit title and compound name."
      );
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      id: form.id,
      title: { ar: form.titleAr.trim(), en: (form.titleEn || form.titleAr).trim() },
      compound: {
        ar: form.compoundAr.trim(),
        en: (form.compoundEn || form.compoundAr).trim(),
      },
      region: { ar: form.regionAr.trim(), en: (form.regionEn || form.regionAr).trim() },
      category: form.category,
      areaSqm: Number(form.areaSqm) || 120,
      priceEgp: Number(form.priceEgp) || 0,
      downPaymentPercent: Number(form.downPaymentPercent) || 10,
      installmentYears: Number(form.installmentYears) || 8,
      estimatedAnnualRoi: Number(form.estimatedAnnualRoi) || 10,
      details: {
        ar: form.detailsAr.trim(),
        en: (form.detailsEn || form.detailsAr).trim(),
      },
      highlights: {
        ar: form.highlightsAr
          .split(/[,،\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
        en: (form.highlightsEn || form.highlightsAr)
          .split(/[,،\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
      },
      deliveryNote: {
        ar: form.deliveryNoteAr.trim(),
        en: (form.deliveryNoteEn || form.deliveryNoteAr).trim(),
      },
      image: form.image.trim() || "/images/unit-solara.jpg",
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder) || 1,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch("/api/admin/listings", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || "Failed to save listing");
      }

      const data = (await res.json()) as { listing: ManagedPropertyListing };
      if (isEdit) {
        onUpdated(data.listing);
      } else {
        onCreated(data.listing);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "حدث خطأ أثناء حفظ الوحدة."
          : "Failed to save unit."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (unit: ManagedPropertyListing) => {
    setTogglingId(unit.id);
    try {
      const res = await fetch("/api/admin/listings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: unit.id, isActive: !unit.isActive }),
      });
      if (res.ok) {
        const data = (await res.json()) as { listing: ManagedPropertyListing };
        onUpdated(data.listing);
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (unit: ManagedPropertyListing) => {
    const confirmed = window.confirm(
      locale === "ar"
        ? `هل أنت متأكد من حذف الوحدة "${unit.title.ar} — ${unit.compound.ar}"؟`
        : `Are you sure you want to delete "${unit.title.en} — ${unit.compound.en}"?`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/admin/listings?id=${encodeURIComponent(unit.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onDeleted(unit.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white border border-[#E5E1D8] p-5">
        <div>
          <h2 className="text-lg font-bold text-[#0F354C]">
            {locale === "ar" ? "الوحدات العقارية المعروضة" : "Managed Property Units"}
          </h2>
          <p className="text-xs sm:text-sm font-light text-[#6F7E88] mt-0.5">
            {locale === "ar"
              ? "أي إضافة أو تعديل أو إخفاء يظهر مباشرة في الموقع وحاسبة العائد."
              : "Every addition, edit, or visibility change updates the live site and ROI calculator."}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] transition-colors shadow-[0_8px_20px_rgba(15,53,76,0.16)] cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#4AA3D8]" strokeWidth={2} />
          <span>{locale === "ar" ? "إضافة وحدة جديدة" : "Add New Unit"}</span>
        </button>
      </div>

      {/* Units Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {listings.map((unit) => (
          <article
            key={unit.id}
            className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all ${
              unit.isActive
                ? "border-[#E5E1D8] hover:border-[#CFC9BC]"
                : "border-[#E5E1D8] opacity-75"
            }`}
          >
            <div className="relative aspect-[16/9] bg-[#F2F0EB]">
              <Image
                src={unit.image}
                alt={unit.title[locale]}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute top-3 start-3 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/95 border border-[#E5E1D8] text-xs font-bold text-[#0F354C]">
                  {unit.categoryLabel[locale]}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    unit.isActive
                      ? "bg-[#EEF7F2]/95 text-[#1D5C3B] border-[#C4E4D1]"
                      : "bg-[#F2F0EB]/95 text-[#6F7E88] border-[#D8D2C5]"
                  }`}
                >
                  {unit.isActive
                    ? locale === "ar"
                      ? "منشورة"
                      : "Published"
                    : locale === "ar"
                    ? "مخفية"
                    : "Hidden"}
                </span>
              </div>
              <div className="absolute top-3 end-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 border border-[#E5E1D8] text-xs font-bold text-[#0F354C] tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.8} />
                  <span>ROI {unit.estimatedAnnualRoi}%</span>
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#6F7E88]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                    <span>{unit.region[locale]}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Maximize2 className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                    <span>
                      {unit.areaSqm} {locale === "ar" ? "م²" : "m²"}
                    </span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#0F354C]">
                  {unit.title[locale]} — {unit.compound[locale]}
                </h3>
                <p className="text-xs sm:text-sm font-light text-[#475B69] line-clamp-2">
                  {unit.details[locale]}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E1D8] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#0F354C] tabular-nums">
                    {formatEgp(unit.priceEgp, locale)}
                  </p>
                  <p className="text-xs text-[#6F7E88] tabular-nums">
                    {unit.downPaymentPercent}% · {unit.installmentYears}{" "}
                    {locale === "ar" ? "سنوات" : "yrs"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={togglingId === unit.id}
                    onClick={() => handleToggleActive(unit)}
                    title={
                      unit.isActive
                        ? locale === "ar"
                          ? "إخفاء من الموقع"
                          : "Hide from site"
                        : locale === "ar"
                        ? "إظهار في الموقع"
                        : "Publish on site"
                    }
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E5E1D8] bg-[#FAF9F6] text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
                  >
                    {unit.isActive ? (
                      <Eye className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[#6F7E88]" strokeWidth={1.7} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(unit)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#E5E1D8] bg-[#FAF9F6] text-xs font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                    <span>{locale === "ar" ? "تعديل" : "Edit"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(unit)}
                    aria-label={locale === "ar" ? "حذف الوحدة" : "Delete unit"}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E5E1D8] bg-white text-[#6F7E88] hover:text-[#B93829] hover:border-[#F5D0CE] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Unit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F354C]/35 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#E5E1D8] shadow-[0_32px_80px_rgba(15,53,76,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E1D8]">
              <h3 className="text-lg font-bold text-[#0F354C]">
                {form.id
                  ? locale === "ar"
                    ? "تعديل بيانات الوحدة"
                    : "Edit Property Unit"
                  : locale === "ar"
                  ? "إضافة وحدة عقارية جديدة"
                  : "Add New Property Unit"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E5E1D8] text-[#0F354C] hover:bg-[#FAF9F6] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.7} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Row 1: Title AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={locale === "ar" ? "اسم الوحدة (عربي) *" : "Unit Title (AR) *"}
                  value={form.titleAr}
                  onChange={(v) => setForm((p) => ({ ...p, titleAr: v }))}
                  placeholder="مثال: شقة جاردن فيو"
                />
                <Field
                  label={locale === "ar" ? "اسم الوحدة (إنجليزي)" : "Unit Title (EN)"}
                  value={form.titleEn}
                  onChange={(v) => setForm((p) => ({ ...p, titleEn: v }))}
                  placeholder="e.g., Garden View Apartment"
                  dir="ltr"
                />
              </div>

              {/* Row 2: Compound AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={locale === "ar" ? "اسم المشروع / الكمبوند (عربي) *" : "Compound (AR) *"}
                  value={form.compoundAr}
                  onChange={(v) => setForm((p) => ({ ...p, compoundAr: v }))}
                  placeholder="مثال: كمبوند سولارا"
                />
                <Field
                  label={locale === "ar" ? "اسم المشروع (إنجليزي)" : "Compound (EN)"}
                  value={form.compoundEn}
                  onChange={(v) => setForm((p) => ({ ...p, compoundEn: v }))}
                  placeholder="e.g., Solara Compound"
                  dir="ltr"
                />
              </div>

              {/* Row 3: Region AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={locale === "ar" ? "المنطقة (عربي)" : "Region (AR)"}
                  value={form.regionAr}
                  onChange={(v) => setForm((p) => ({ ...p, regionAr: v }))}
                  placeholder="مثال: التجمع الخامس"
                />
                <Field
                  label={locale === "ar" ? "المنطقة (إنجليزي)" : "Region (EN)"}
                  value={form.regionEn}
                  onChange={(v) => setForm((p) => ({ ...p, regionEn: v }))}
                  placeholder="e.g., Fifth Settlement"
                  dir="ltr"
                />
              </div>

              {/* Row 4: Category + Numbers */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#0F354C]">
                    {locale === "ar" ? "التصنيف" : "Category"}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        category: e.target.value as ListingFormState["category"],
                      }))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C]"
                  >
                    <option value="residential">{locale === "ar" ? "سكني" : "Residential"}</option>
                    <option value="administrative">
                      {locale === "ar" ? "إداري" : "Administrative"}
                    </option>
                    <option value="coastal">{locale === "ar" ? "ساحلي" : "Coastal"}</option>
                  </select>
                </div>

                <Field
                  label={locale === "ar" ? "المساحة (م²)" : "Area (m²)"}
                  type="number"
                  value={form.areaSqm}
                  onChange={(v) => setForm((p) => ({ ...p, areaSqm: v }))}
                  dir="ltr"
                />

                <Field
                  label={locale === "ar" ? "السعر (ج.م)" : "Price (EGP)"}
                  type="number"
                  value={form.priceEgp}
                  onChange={(v) => setForm((p) => ({ ...p, priceEgp: v }))}
                  dir="ltr"
                />

                <Field
                  label={locale === "ar" ? "نسبة المقدم (%)" : "Down Payment (%)"}
                  type="number"
                  value={form.downPaymentPercent}
                  onChange={(v) => setForm((p) => ({ ...p, downPaymentPercent: v }))}
                  dir="ltr"
                />

                <Field
                  label={locale === "ar" ? "سنوات التقسيط" : "Installment Years"}
                  type="number"
                  value={form.installmentYears}
                  onChange={(v) => setForm((p) => ({ ...p, installmentYears: v }))}
                  dir="ltr"
                />

                <Field
                  label={locale === "ar" ? "العائد السنوي ROI (%)" : "Annual ROI (%)"}
                  type="number"
                  step="0.5"
                  value={form.estimatedAnnualRoi}
                  onChange={(v) => setForm((p) => ({ ...p, estimatedAnnualRoi: v }))}
                  dir="ltr"
                />
              </div>

              {/* Row 5: Details AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={locale === "ar" ? "تفاصيل مختصرة (عربي)" : "Details (AR)"}
                  value={form.detailsAr}
                  onChange={(v) => setForm((p) => ({ ...p, detailsAr: v }))}
                  placeholder="3 غرف نوم، 3 حمامات، تشطيب كامل"
                />
                <Field
                  label={locale === "ar" ? "تفاصيل مختصرة (إنجليزي)" : "Details (EN)"}
                  value={form.detailsEn}
                  onChange={(v) => setForm((p) => ({ ...p, detailsEn: v }))}
                  placeholder="3 Bedrooms, 3 Bathrooms, Fully Finished"
                  dir="ltr"
                />
              </div>

              {/* Row 6: Delivery Note AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={locale === "ar" ? "ملاحظة التسليم (عربي)" : "Delivery Note (AR)"}
                  value={form.deliveryNoteAr}
                  onChange={(v) => setForm((p) => ({ ...p, deliveryNoteAr: v }))}
                  placeholder="استلام 2027"
                />
                <Field
                  label={locale === "ar" ? "ملاحظة التسليم (إنجليزي)" : "Delivery Note (EN)"}
                  value={form.deliveryNoteEn}
                  onChange={(v) => setForm((p) => ({ ...p, deliveryNoteEn: v }))}
                  placeholder="Delivery 2027"
                  dir="ltr"
                />
              </div>

              {/* Row 7: Highlights AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label={
                    locale === "ar"
                      ? "المميزات بالعربية (افصل بفاصلة)"
                      : "Highlights AR (comma-separated)"
                  }
                  value={form.highlightsAr}
                  onChange={(v) => setForm((p) => ({ ...p, highlightsAr: v }))}
                  placeholder="3 غرف نوم, حديقة خاصة, تشطيب كامل"
                />
                <Field
                  label={
                    locale === "ar"
                      ? "المميزات بالإنجليزية (افصل بفاصلة)"
                      : "Highlights EN (comma-separated)"
                  }
                  value={form.highlightsEn}
                  onChange={(v) => setForm((p) => ({ ...p, highlightsEn: v }))}
                  placeholder="3 Bedrooms, Private Garden, Fully Finished"
                  dir="ltr"
                />
              </div>

              {/* Image Picker */}
              <div className="space-y-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F354C]">
                  <ImageIcon className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                  <span>{locale === "ar" ? "صورة الوحدة" : "Unit Image"}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((img) => {
                    const selected = form.image === img.path;
                    return (
                      <button
                        key={img.path}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image: img.path }))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#0F354C] text-white border-[#0F354C]"
                            : "bg-white text-[#475B69] border-[#E5E1D8] hover:border-[#0F354C]"
                        }`}
                      >
                        {locale === "ar" ? img.labelAr : img.labelEn}
                      </button>
                    );
                  })}
                </div>

                <Field
                  label={
                    locale === "ar"
                      ? "أو رابط صورة مخصص (محلي أو خارجي)"
                      : "Or custom image path / URL"
                  }
                  value={form.image}
                  onChange={(v) => setForm((p) => ({ ...p, image: v }))}
                  placeholder="/images/unit-solara.jpg or https://..."
                  dir="ltr"
                />
              </div>

              {/* Visibility + Sort Order */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0F354C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-[#0F354C]"
                  />
                  <span>
                    {locale === "ar"
                      ? "إظهار الوحدة مباشرة في الموقع"
                      : "Publish unit immediately on website"}
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-[#6F7E88]">
                    {locale === "ar" ? "ترتيب العرض" : "Sort Order"}
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                    className="w-20 h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] tabular-nums"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#B93829]">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E1D8]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 px-5 rounded-full border border-[#D8D2C5] bg-white text-sm font-medium text-[#0F354C] hover:bg-[#FAF9F6] cursor-pointer"
                >
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 text-[#4AA3D8] animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
                  )}
                  <span>
                    {saving
                      ? locale === "ar"
                        ? "جاري الحفظ..."
                        : "Saving..."
                      : locale === "ar"
                      ? "حفظ الوحدة"
                      : "Save Unit"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  step?: string;
  dir?: "rtl" | "ltr";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  step,
  dir,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[#0F354C]">{label}</label>
      <input
        type={type}
        step={step}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors tabular-nums"
      />
    </div>
  );
}
