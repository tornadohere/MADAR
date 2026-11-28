"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  PhoneCall,
  MessageCircle,
  Trash2,
  Save,
  Clock,
  Building2,
  Wallet,
  MapPin,
  FileText,
  Check,
  Inbox,
} from "lucide-react";
import { COPY } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import type { BranchOffice } from "@/data/madar-data";
import type { ConsultationRequest, ConsultationStatus } from "@/types/site";

interface ConsultationsManagerProps {
  consultations: ConsultationRequest[];
  branches: BranchOffice[];
  onUpdated: (updated: ConsultationRequest) => void;
  onDeleted: (id: string) => void;
}

const STATUS_OPTIONS: {
  value: ConsultationStatus;
  ar: string;
  en: string;
  badgeClass: string;
}[] = [
  {
    value: "new",
    ar: "جديد",
    en: "New",
    badgeClass: "bg-[#EDF5FA] text-[#0F354C] border-[#B9DCF1]",
  },
  {
    value: "contacted",
    ar: "تم التواصل",
    en: "Contacted",
    badgeClass: "bg-[#F2F0EB] text-[#0F354C] border-[#D8D2C5]",
  },
  {
    value: "scheduled",
    ar: "موعد معاينة",
    en: "Scheduled",
    badgeClass: "bg-[#EEF7F2] text-[#1D5C3B] border-[#C4E4D1]",
  },
  {
    value: "closed",
    ar: "مغلق",
    en: "Closed",
    badgeClass: "bg-[#FAF9F6] text-[#475B69] border-[#E5E1D8]",
  },
  {
    value: "archived",
    ar: "مؤرشف",
    en: "Archived",
    badgeClass: "bg-[#FAF9F6] text-[#6F7E88] border-[#E5E1D8]",
  },
];

export function getStatusMeta(status: ConsultationStatus) {
  return STATUS_OPTIONS.find((s) => s.value === status) ?? STATUS_OPTIONS[0];
}

export function ConsultationsManager({
  consultations,
  branches,
  onUpdated,
  onDeleted,
}: ConsultationsManagerProps) {
  const { locale } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<"all" | ConsultationStatus>("all");
  const [query, setQuery] = useState("");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return consultations.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.adminNotes.toLowerCase().includes(q)
      );
    });
  }, [consultations, statusFilter, query]);

  const interestLabel = (value: string) => {
    const found = COPY.contact.interestOptions.find((o) => o.value === value);
    return found ? found[locale] : value;
  };

  const budgetLabel = (value: string) => {
    const found = COPY.contact.budgetOptions.find((o) => o.value === value);
    return found ? found[locale] : value;
  };

  const branchLabel = (id: string) => {
    const found = branches.find((b) => b.id === id);
    return found ? `${found.label[locale]} — ${found.city[locale]}` : id;
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleStatusChange = async (id: string, status: ConsultationStatus) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/consultations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const data = (await res.json()) as { consultation: ConsultationRequest };
        onUpdated(data.consultation);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (item: ConsultationRequest) => {
    const adminNotes =
      notesDraft[item.id] !== undefined ? notesDraft[item.id] : item.adminNotes;
    setSavingId(item.id);
    try {
      const res = await fetch("/api/admin/consultations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, adminNotes }),
      });
      if (res.ok) {
        const data = (await res.json()) as { consultation: ConsultationRequest };
        onUpdated(data.consultation);
        setSavedId(item.id);
        setTimeout(() => setSavedId((curr) => (curr === item.id ? null : curr)), 1800);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      locale === "ar"
        ? "هل أنت متأكد من حذف طلب الاستشارة هذا؟"
        : "Are you sure you want to delete this consultation request?"
    );
    if (!confirmed) return;

    const res = await fetch(`/api/admin/consultations?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onDeleted(id);
    }
  };

  const cleanPhoneForWhatsapp = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    if (digits.startsWith("01") && digits.length === 11) {
      return `20${digits.slice(1)}`;
    }
    return digits;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Search + Status Filters */}
      <div className="rounded-2xl bg-white border border-[#E5E1D8] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#6F7E88] absolute top-1/2 -translate-y-1/2 start-3.5"
              strokeWidth={1.7}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                locale === "ar"
                  ? "ابحث بالاسم، رقم الهاتف، أو الملاحظات..."
                  : "Search by name, phone, or notes..."
              }
              className="w-full h-11 ps-10 pe-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                statusFilter === "all"
                  ? "bg-[#0F354C] text-white border-[#0F354C]"
                  : "bg-[#FAF9F6] text-[#475B69] border-[#E5E1D8] hover:border-[#0F354C]"
              }`}
            >
              {locale === "ar" ? "الكل" : "All"} ({consultations.length})
            </button>
            {STATUS_OPTIONS.map((opt) => {
              const count = consultations.filter((c) => c.status === opt.value).length;
              const isActive = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#0F354C] text-white border-[#0F354C]"
                      : "bg-[#FAF9F6] text-[#475B69] border-[#E5E1D8] hover:border-[#0F354C]"
                  }`}
                >
                  {opt[locale]} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Consultations List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E5E1D8] p-12 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FAF9F6] border border-[#E5E1D8] text-[#4AA3D8] mx-auto">
            <Inbox className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <h3 className="text-lg font-bold text-[#0F354C]">
            {locale === "ar" ? "لا توجد طلبات استشارات مطابقة" : "No matching consultations"}
          </h3>
          <p className="text-sm font-light text-[#6F7E88] max-w-md mx-auto">
            {locale === "ar"
              ? "أي طلب استشارة يتم إرساله من نموذج التواصل في الموقع سيظهر هنا تلقائياً."
              : "Any consultation request submitted through the website form will appear here automatically."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const statusMeta = getStatusMeta(item.status);
            const currentNotes =
              notesDraft[item.id] !== undefined ? notesDraft[item.id] : item.adminNotes;
            const waNumber = cleanPhoneForWhatsapp(item.phone);

            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white border border-[#E5E1D8] p-5 sm:p-6 space-y-5 hover:border-[#CFC9BC] transition-colors"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E1D8]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-[#0F354C]">{item.name}</h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta.badgeClass}`}
                      >
                        {statusMeta[locale]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#6F7E88] tabular-nums">
                      <span dir="ltr" className="font-medium text-[#0F354C]">
                        {item.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                        <span>{formatDate(item.createdAt)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={locale === "ar" ? "حالة الطلب" : "Request status"}
                      value={item.status}
                      disabled={savingId === item.id}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as ConsultationStatus)
                      }
                      className="h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-xs font-medium text-[#0F354C] focus:bg-white focus:border-[#0F354C]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt[locale]}
                        </option>
                      ))}
                    </select>

                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#E5E1D8] bg-[#FAF9F6] text-xs font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "اتصال" : "Call"}</span>
                    </a>

                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#0F354C] text-white text-xs font-medium hover:bg-[#092435] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "واتساب" : "WhatsApp"}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={locale === "ar" ? "حذف الطلب" : "Delete request"}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E5E1D8] bg-white text-[#6F7E88] hover:text-[#B93829] hover:border-[#F5D0CE] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                    </button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[#6F7E88] text-xs">
                      <Building2 className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "نوع الاستثمار" : "Interest"}</span>
                    </div>
                    <p className="font-medium text-[#0F354C]">{interestLabel(item.interest)}</p>
                  </div>

                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[#6F7E88] text-xs">
                      <Wallet className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "الميزانية" : "Budget"}</span>
                    </div>
                    <p className="font-medium text-[#0F354C]">{budgetLabel(item.budget)}</p>
                  </div>

                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[#6F7E88] text-xs">
                      <MapPin className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "الفرع المفضل" : "Preferred Branch"}</span>
                    </div>
                    <p className="font-medium text-[#0F354C]">{branchLabel(item.branch)}</p>
                  </div>
                </div>

                {/* Client Notes */}
                {item.notes && (
                  <div className="rounded-xl bg-[#F2F0EB]/70 border border-[#E5E1D8] p-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#6F7E88]">
                      <FileText className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                      <span>{locale === "ar" ? "ملاحظات العميل" : "Client Notes"}</span>
                    </div>
                    <p className="text-sm text-[#0F354C] leading-relaxed">{item.notes}</p>
                  </div>
                )}

                {/* Internal Advisor Notes */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={currentNotes}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder={
                      locale === "ar"
                        ? "أضف ملاحظة داخلية للمستشار العقاري..."
                        : "Add internal advisor note..."
                    }
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-xs sm:text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C]"
                  />
                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={() => handleSaveNotes(item)}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-[#D8D2C5] bg-white text-xs sm:text-sm font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer shrink-0"
                  >
                    {savedId === item.id ? (
                      <>
                        <Check className="w-4 h-4 text-[#1D5C3B]" strokeWidth={2} />
                        <span>{locale === "ar" ? "تم الحفظ" : "Saved"}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                        <span>{locale === "ar" ? "حفظ الملاحظة" : "Save Note"}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
