"use client";

import React, { useState } from "react";
import {
  Save,
  Check,
  Loader2,
  Plus,
  Trash2,
  Building2,
  Type,
  BarChart3,
  Briefcase,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { AdvisoryService, BranchOffice, KpiStat } from "@/data/madar-data";
import type { SiteConfig } from "@/types/site";

interface SiteSettingsManagerProps {
  config: SiteConfig;
  onSaved: (config: SiteConfig) => void;
}

type SettingsTab = "brand" | "copy" | "kpis" | "services" | "branches";

export function SiteSettingsManager({ config, onSaved }: SiteSettingsManagerProps) {
  const { locale } = useLanguage();
  const [subTab, setSubTab] = useState<SettingsTab>("brand");
  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(config));
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        const data = (await res.json()) as { config: SiteConfig };
        onSaved(data.config);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2200);
      }
    } finally {
      setSaving(false);
    }
  };

  const subTabs: {
    id: SettingsTab;
    ar: string;
    en: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: "brand", ar: "الهوية والتواصل", en: "Brand & Contact", icon: Building2 },
    { id: "copy", ar: "النصوص الرئيسية", en: "Hero & About", icon: Type },
    { id: "kpis", ar: "الأرقام والإنجازات", en: "KPI Stats", icon: BarChart3 },
    { id: "services", ar: "الخدمات", en: "Services", icon: Briefcase },
    { id: "branches", ar: "الفروع", en: "Branches", icon: MapPin },
  ];

  const updateKpi = (idx: number, field: "value" | "label", lang: "ar" | "en", val: string) => {
    setDraft((prev) => {
      const next: KpiStat[] = prev.kpiStats.map((item, i) =>
        i === idx ? { ...item, [field]: { ...item[field], [lang]: val } } : item
      );
      return { ...prev, kpiStats: next };
    });
  };

  const updateService = (
    idx: number,
    updater: (s: AdvisoryService) => AdvisoryService
  ) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.map((s, i) => (i === idx ? updater(s) : s)),
    }));
  };

  const addService = () => {
    setDraft((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        {
          id: `srv-${Date.now().toString(36)}`,
          icon: "home",
          title: { ar: "خدمة جديدة", en: "New Service" },
          description: { ar: "", en: "" },
          scope: { ar: "", en: "" },
        },
      ],
    }));
  };

  const removeService = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== idx),
    }));
  };

  const updateBranch = (idx: number, updater: (b: BranchOffice) => BranchOffice) => {
    setDraft((prev) => ({
      ...prev,
      branches: prev.branches.map((b, i) => (i === idx ? updater(b) : b)),
    }));
  };

  const addBranch = () => {
    setDraft((prev) => ({
      ...prev,
      branches: [
        ...prev.branches,
        {
          id: `branch-${Date.now().toString(36)}`,
          label: { ar: "فرع جديد", en: "New Branch" },
          city: { ar: "", en: "" },
          address: { ar: "", en: "" },
        },
      ],
    }));
  };

  const removeBranch = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      branches: prev.branches.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-tabs + Save CTA */}
      <div className="rounded-2xl bg-white border border-[#E5E1D8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0F354C] text-white border-[#0F354C]"
                    : "bg-[#FAF9F6] text-[#475B69] border-[#E5E1D8] hover:border-[#0F354C]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${active ? "text-[#4AA3D8]" : "text-[#6F7E88]"}`}
                  strokeWidth={1.7}
                />
                <span>{tab[locale]}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] disabled:opacity-60 transition-colors shadow-[0_8px_20px_rgba(15,53,76,0.16)] cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 text-[#4AA3D8] animate-spin" />
          ) : savedNotice ? (
            <Check className="w-4 h-4 text-[#4AA3D8]" strokeWidth={2} />
          ) : (
            <Save className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
          )}
          <span>
            {saving
              ? locale === "ar"
                ? "جاري الحفظ..."
                : "Saving..."
              : savedNotice
              ? locale === "ar"
                ? "تم حفظ التغييرات"
                : "Changes Saved"
              : locale === "ar"
              ? "حفظ التغييرات"
              : "Save Changes"}
          </span>
        </button>
      </div>

      {/* Sub-tab Content */}
      <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-7 space-y-6">
        {subTab === "brand" && (
          <div className="space-y-5">
            <h3 className="text-base font-bold text-[#0F354C]">
              {locale === "ar"
                ? "بيانات الهوية وقنوات التواصل المباشر"
                : "Brand Identity & Direct Contact Channels"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label={locale === "ar" ? "اسم الشركة (عربي)" : "Brand Name (AR)"}
                value={draft.brand.name.ar}
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, name: { ...p.brand.name, ar: v } } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "اسم الشركة (إنجليزي)" : "Brand Name (EN)"}
                value={draft.brand.name.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, name: { ...p.brand.name, en: v } } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "الشعار النصي (عربي)" : "Tagline (AR)"}
                value={draft.brand.tagline.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, tagline: { ...p.brand.tagline, ar: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "الشعار النصي (إنجليزي)" : "Tagline (EN)"}
                value={draft.brand.tagline.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, tagline: { ...p.brand.tagline, en: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "الخط الساخن (Hotline)" : "Hotline Number"}
                value={draft.brand.hotline}
                dir="ltr"
                onChange={(v) => setDraft((p) => ({ ...p, brand: { ...p.brand, hotline: v } }))}
              />
              <TextInput
                label={locale === "ar" ? "رقم الهاتف للعرض" : "Display Phone Number"}
                value={draft.brand.phoneDisplay}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, phoneDisplay: v } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "رقم الواتساب (بدون +)" : "WhatsApp Number (digits only)"}
                value={draft.brand.whatsappNumber}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, whatsappNumber: v } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
                value={draft.brand.email}
                dir="ltr"
                onChange={(v) => setDraft((p) => ({ ...p, brand: { ...p.brand, email: v } }))}
              />
              <TextInput
                label={locale === "ar" ? "حساب السوشيال ميديا" : "Social Handle"}
                value={draft.brand.socialHandle}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, socialHandle: v } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "سنة التأسيس" : "Founded Year"}
                value={draft.brand.foundedYear}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({ ...p, brand: { ...p.brand, foundedYear: v } }))
                }
              />
              <TextInput
                label={locale === "ar" ? "مواعيد العمل (عربي)" : "Working Hours (AR)"}
                value={draft.brand.workingHours.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, workingHours: { ...p.brand.workingHours, ar: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "مواعيد العمل (إنجليزي)" : "Working Hours (EN)"}
                value={draft.brand.workingHours.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    brand: { ...p.brand, workingHours: { ...p.brand.workingHours, en: v } },
                  }))
                }
              />
            </div>
          </div>
        )}

        {subTab === "copy" && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-[#0F354C]">
              {locale === "ar"
                ? "نصوص الواجهة الرئيسية وقسم من نحن"
                : "Hero & About Section Copy"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label={locale === "ar" ? "العنوان الرئيسي (عربي)" : "Hero Headline (AR)"}
                value={draft.copy.heroHeadline.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroHeadline: { ...p.copy.heroHeadline, ar: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "العنوان الرئيسي (إنجليزي)" : "Hero Headline (EN)"}
                value={draft.copy.heroHeadline.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroHeadline: { ...p.copy.heroHeadline, en: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الوصف التعريفي للهيرو (عربي)" : "Hero Subheadline (AR)"}
                value={draft.copy.heroSubheadline.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroSubheadline: { ...p.copy.heroSubheadline, ar: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الوصف التعريفي للهيرو (إنجليزي)" : "Hero Subheadline (EN)"}
                value={draft.copy.heroSubheadline.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroSubheadline: { ...p.copy.heroSubheadline, en: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "تعليق صورة الهيرو (عربي)" : "Hero Image Caption (AR)"}
                value={draft.copy.heroImageCaption.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroImageCaption: { ...p.copy.heroImageCaption, ar: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "تعليق صورة الهيرو (إنجليزي)" : "Hero Image Caption (EN)"}
                value={draft.copy.heroImageCaption.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, heroImageCaption: { ...p.copy.heroImageCaption, en: v } },
                  }))
                }
              />
            </div>

            <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label={locale === "ar" ? "عنوان من نحن (عربي)" : "About Heading (AR)"}
                value={draft.copy.aboutHeading.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, aboutHeading: { ...p.copy.aboutHeading, ar: v } },
                  }))
                }
              />
              <TextInput
                label={locale === "ar" ? "عنوان من نحن (إنجليزي)" : "About Heading (EN)"}
                value={draft.copy.aboutHeading.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, aboutHeading: { ...p.copy.aboutHeading, en: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "نص من نحن (عربي)" : "About Body (AR)"}
                value={draft.copy.aboutBody.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, aboutBody: { ...p.copy.aboutBody, ar: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "نص من نحن (إنجليزي)" : "About Body (EN)"}
                value={draft.copy.aboutBody.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, aboutBody: { ...p.copy.aboutBody, en: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الرؤية (عربي)" : "Vision Body (AR)"}
                value={draft.copy.visionBody.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, visionBody: { ...p.copy.visionBody, ar: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الرؤية (إنجليزي)" : "Vision Body (EN)"}
                value={draft.copy.visionBody.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, visionBody: { ...p.copy.visionBody, en: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الرسالة (عربي)" : "Mission Body (AR)"}
                value={draft.copy.missionBody.ar}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, missionBody: { ...p.copy.missionBody, ar: v } },
                  }))
                }
              />
              <TextArea
                label={locale === "ar" ? "الرسالة (إنجليزي)" : "Mission Body (EN)"}
                value={draft.copy.missionBody.en}
                dir="ltr"
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    copy: { ...p.copy, missionBody: { ...p.copy.missionBody, en: v } },
                  }))
                }
              />
            </div>
          </div>
        )}

        {subTab === "kpis" && (
          <div className="space-y-5">
            <h3 className="text-base font-bold text-[#0F354C]">
              {locale === "ar" ? "شريط الأرقام والإنجازات (KPIs)" : "KPI Figures Bar"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.kpiStats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-4 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <TextInput
                      label={locale === "ar" ? "القيمة (عربي)" : "Value (AR)"}
                      value={stat.value.ar}
                      onChange={(v) => updateKpi(idx, "value", "ar", v)}
                    />
                    <TextInput
                      label={locale === "ar" ? "القيمة (إنجليزي)" : "Value (EN)"}
                      value={stat.value.en}
                      dir="ltr"
                      onChange={(v) => updateKpi(idx, "value", "en", v)}
                    />
                  </div>
                  <TextInput
                    label={locale === "ar" ? "الوصف (عربي)" : "Label (AR)"}
                    value={stat.label.ar}
                    onChange={(v) => updateKpi(idx, "label", "ar", v)}
                  />
                  <TextInput
                    label={locale === "ar" ? "الوصف (إنجليزي)" : "Label (EN)"}
                    value={stat.label.en}
                    dir="ltr"
                    onChange={(v) => updateKpi(idx, "label", "en", v)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === "services" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#0F354C]">
                {locale === "ar" ? "الخدمات الاستشارية" : "Advisory Services"}
              </h3>
              <button
                type="button"
                onClick={addService}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-[#D8D2C5] bg-[#FAF9F6] text-xs font-bold text-[#0F354C] hover:bg-[#F2F0EB] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={2} />
                <span>{locale === "ar" ? "إضافة خدمة" : "Add Service"}</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <select
                      value={srv.icon}
                      onChange={(e) =>
                        updateService(idx, (s) => ({
                          ...s,
                          icon: e.target.value as AdvisoryService["icon"],
                        }))
                      }
                      className="h-9 px-3 rounded-xl bg-white border border-[#E5E1D8] text-xs font-medium text-[#0F354C]"
                    >
                      <option value="home">{locale === "ar" ? "أيقونة سكني (Home)" : "Home Icon"}</option>
                      <option value="building">
                        {locale === "ar" ? "أيقونة تجاري (Building)" : "Building Icon"}
                      </option>
                      <option value="repeat">
                        {locale === "ar" ? "أيقونة إعادة بيع (Repeat)" : "Repeat Icon"}
                      </option>
                      <option value="barChart">
                        {locale === "ar" ? "أيقونة عائد ROI (Chart)" : "BarChart Icon"}
                      </option>
                    </select>

                    <button
                      type="button"
                      onClick={() => removeService(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6F7E88] hover:text-[#B93829] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "حذف" : "Remove"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label={locale === "ar" ? "عنوان الخدمة (عربي)" : "Title (AR)"}
                      value={srv.title.ar}
                      onChange={(v) =>
                        updateService(idx, (s) => ({ ...s, title: { ...s.title, ar: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "عنوان الخدمة (إنجليزي)" : "Title (EN)"}
                      value={srv.title.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateService(idx, (s) => ({ ...s, title: { ...s.title, en: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "النطاق (عربي)" : "Scope (AR)"}
                      value={srv.scope.ar}
                      onChange={(v) =>
                        updateService(idx, (s) => ({ ...s, scope: { ...s.scope, ar: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "النطاق (إنجليزي)" : "Scope (EN)"}
                      value={srv.scope.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateService(idx, (s) => ({ ...s, scope: { ...s.scope, en: v } }))
                      }
                    />
                    <TextArea
                      label={locale === "ar" ? "الوصف (عربي)" : "Description (AR)"}
                      value={srv.description.ar}
                      onChange={(v) =>
                        updateService(idx, (s) => ({
                          ...s,
                          description: { ...s.description, ar: v },
                        }))
                      }
                    />
                    <TextArea
                      label={locale === "ar" ? "الوصف (إنجليزي)" : "Description (EN)"}
                      value={srv.description.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateService(idx, (s) => ({
                          ...s,
                          description: { ...s.description, en: v },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === "branches" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#0F354C]">
                {locale === "ar" ? "فروع ومقرات الشركة" : "Branch Offices"}
              </h3>
              <button
                type="button"
                onClick={addBranch}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-[#D8D2C5] bg-[#FAF9F6] text-xs font-bold text-[#0F354C] hover:bg-[#F2F0EB] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={2} />
                <span>{locale === "ar" ? "إضافة فرع" : "Add Branch"}</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.branches.map((branch, idx) => (
                <div
                  key={branch.id}
                  className="rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] p-5 space-y-3"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeBranch(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6F7E88] hover:text-[#B93829] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "حذف الفرع" : "Remove Branch"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label={locale === "ar" ? "اسم الفرع (عربي)" : "Branch Label (AR)"}
                      value={branch.label.ar}
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, label: { ...b.label, ar: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "اسم الفرع (إنجليزي)" : "Branch Label (EN)"}
                      value={branch.label.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, label: { ...b.label, en: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "المدينة / المنطقة (عربي)" : "City (AR)"}
                      value={branch.city.ar}
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, city: { ...b.city, ar: v } }))
                      }
                    />
                    <TextInput
                      label={locale === "ar" ? "المدينة / المنطقة (إنجليزي)" : "City (EN)"}
                      value={branch.city.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, city: { ...b.city, en: v } }))
                      }
                    />
                    <TextArea
                      label={locale === "ar" ? "العنوان التفصيلي (عربي)" : "Full Address (AR)"}
                      value={branch.address.ar}
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, address: { ...b.address, ar: v } }))
                      }
                    />
                    <TextArea
                      label={locale === "ar" ? "العنوان التفصيلي (إنجليزي)" : "Full Address (EN)"}
                      value={branch.address.en}
                      dir="ltr"
                      onChange={(v) =>
                        updateBranch(idx, (b) => ({ ...b, address: { ...b.address, en: v } }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  dir,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  dir?: "rtl" | "ltr";
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[#0F354C]">{label}</label>
      <input
        type="text"
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E5E1D8] text-sm text-[#0F354C] focus:border-[#0F354C] transition-colors"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  dir,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  dir?: "rtl" | "ltr";
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[#0F354C]">{label}</label>
      <textarea
        rows={3}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3.5 rounded-xl bg-white border border-[#E5E1D8] text-sm text-[#0F354C] focus:border-[#0F354C] transition-colors resize-none"
      />
    </div>
  );
}
