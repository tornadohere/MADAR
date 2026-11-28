"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  MessageSquareText,
  Building2,
  Settings,
  LogOut,
  Globe,
  ExternalLink,
  RefreshCw,
  Database,
  Menu,
  X,
  TrendingUp,
  BellRing,
  Clock,
  Loader2,
} from "lucide-react";
import { BRAND } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";
import {
  ConsultationsManager,
  getStatusMeta,
} from "@/components/admin/ConsultationsManager";
import { ListingsManager } from "@/components/admin/ListingsManager";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";
import { getDefaultSiteConfig } from "@/lib/default-site-config";
import type {
  ConsultationRequest,
  ManagedPropertyListing,
  SiteConfig,
} from "@/types/site";

interface AdminDashboardProps {
  storageMode: "neon" | "local";
  onLogout: () => void;
}

type AdminTab = "overview" | "consultations" | "listings" | "settings";

export function AdminDashboard({ storageMode, onLogout }: AdminDashboardProps) {
  const { locale, toggleLocale } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [listings, setListings] = useState<ManagedPropertyListing[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => getDefaultSiteConfig());

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [consRes, listRes, setRes] = await Promise.all([
        fetch("/api/admin/consultations", { cache: "no-store" }),
        fetch("/api/admin/listings", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);

      if (consRes.status === 401 || listRes.status === 401 || setRes.status === 401) {
        onLogout();
        return;
      }

      if (consRes.ok) {
        const d = (await consRes.json()) as { consultations: ConsultationRequest[] };
        setConsultations(d.consultations ?? []);
      }
      if (listRes.ok) {
        const d = (await listRes.json()) as { listings: ManagedPropertyListing[] };
        setListings(d.listings ?? []);
      }
      if (setRes.ok) {
        const d = (await setRes.json()) as { config: SiteConfig };
        if (d.config) setSiteConfig(d.config);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [onLogout]);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  const handleSignOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    onLogout();
  };

  const newConsultationsCount = consultations.filter((c) => c.status === "new").length;
  const activeListingsCount = listings.filter((u) => u.isActive).length;
  const avgRoi =
    listings.length > 0
      ? (
          listings.reduce((acc, u) => acc + u.estimatedAnnualRoi, 0) / listings.length
        ).toFixed(1)
      : "0.0";

  const navItems: {
    id: AdminTab;
    ar: string;
    en: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
  }[] = [
    { id: "overview", ar: "نظرة عامة", en: "Overview", icon: LayoutDashboard },
    {
      id: "consultations",
      ar: "طلبات الاستشارات",
      en: "Consultations",
      icon: MessageSquareText,
      badge: newConsultationsCount > 0 ? newConsultationsCount : undefined,
    },
    {
      id: "listings",
      ar: "إدارة الوحدات",
      en: "Property Units",
      icon: Building2,
      badge: listings.length,
    },
    { id: "settings", ar: "إدارة الموقع", en: "Site Settings", icon: Settings },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab) ?? navItems[0];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F354C] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-68 shrink-0 bg-[#F2F0EB] border-e border-[#E5E1D8]">
        <div className="h-20 px-6 flex items-center gap-3 border-b border-[#E5E1D8]">
          <div className="relative h-10 w-24 overflow-hidden">
            <Image
              src={BRAND.logoPath}
              alt={BRAND.name[locale]}
              fill
              sizes="96px"
              className="object-contain object-center mix-blend-multiply"
            />
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-[#E5E1D8] text-[#0F354C]">
            Admin
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5" aria-label="Admin Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-4 h-11 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0F354C] text-white shadow-[0_8px_20px_rgba(15,53,76,0.14)]"
                    : "text-[#475B69] hover:bg-white hover:text-[#0F354C]"
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${active ? "text-[#4AA3D8]" : "text-[#6F7E88]"}`}
                    strokeWidth={1.7}
                  />
                  <span>{item[locale]}</span>
                </span>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-white border border-[#E5E1D8] text-[#0F354C]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Storage Status + Logout */}
        <div className="p-4 border-t border-[#E5E1D8] space-y-3">
          <div className="rounded-xl bg-white border border-[#E5E1D8] p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F354C]">
              <Database className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.8} />
              <span>
                {storageMode === "neon"
                  ? "Neon Postgres"
                  : locale === "ar"
                  ? "وضع محلي تجريبي"
                  : "Local Preview Mode"}
              </span>
              <span
                className={`ms-auto w-2 h-2 rounded-full ${
                  storageMode === "neon" ? "bg-[#1D8F55]" : "bg-[#D48A1E]"
                }`}
              />
            </div>
            <p className="text-[11px] text-[#6F7E88] leading-relaxed">
              {storageMode === "neon"
                ? locale === "ar"
                  ? "متصل بقاعدة بيانات Neon بنجاح."
                  : "Connected to Neon Postgres."
                : locale === "ar"
                ? "أضف DATABASE_URL للربط بـ Neon Postgres."
                : "Add DATABASE_URL to connect Neon Postgres."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[#D8D2C5] bg-white text-xs sm:text-sm font-medium text-[#0F354C] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
            <span>{locale === "ar" ? "تسجيل الخروج" : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-20 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E1D8] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E5E1D8] bg-white text-[#0F354C] cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.7} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.7} />
              )}
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-[#0F354C]">
                {activeNav[locale]}
              </h1>
              <p className="hidden sm:block text-xs text-[#6F7E88]">
                {locale === "ar"
                  ? "لوحة التحكم المركزية — مَدَار العقارية"
                  : "Central Management Console — Madar Real Estate"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              title={locale === "ar" ? "تحديث البيانات" : "Refresh data"}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E5E1D8] bg-white text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#4AA3D8] ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={1.7}
              />
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#E5E1D8] bg-white text-xs sm:text-sm font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.6} />
              <span>{locale === "ar" ? "EN" : "عربي"}</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#0F354C] text-white text-xs sm:text-sm font-bold hover:bg-[#092435] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.8} />
              <span className="hidden sm:inline">
                {locale === "ar" ? "معاينة الموقع" : "View Site"}
              </span>
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-[#E5E1D8] bg-[#F2F0EB] p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 h-11 rounded-xl text-sm font-medium cursor-pointer ${
                    active ? "bg-[#0F354C] text-white" : "bg-white text-[#0F354C]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                    <span>{item[locale]}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="text-xs font-bold tabular-nums">{item.badge}</span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-[#D8D2C5] bg-white text-sm font-medium text-[#0F354C] cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
              <span>{locale === "ar" ? "تسجيل الخروج" : "Sign Out"}</span>
            </button>
          </div>
        )}

        {/* Workspace Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-[#6F7E88]">
              <Loader2 className="w-7 h-7 text-[#4AA3D8] animate-spin" strokeWidth={1.7} />
              <p className="text-sm">
                {locale === "ar" ? "جاري تحميل بيانات لوحة التحكم..." : "Loading dashboard data..."}
              </p>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="space-y-8">
                  {/* KPI Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <StatCard
                      icon={MessageSquareText}
                      label={locale === "ar" ? "إجمالي طلبات الاستشارات" : "Total Consultations"}
                      value={String(consultations.length)}
                    />
                    <StatCard
                      icon={BellRing}
                      label={locale === "ar" ? "طلبات جديدة بانتظار التواصل" : "New / Pending Leads"}
                      value={String(newConsultationsCount)}
                      highlight={newConsultationsCount > 0}
                    />
                    <StatCard
                      icon={Building2}
                      label={locale === "ar" ? "الوحدات المنشورة" : "Published Units"}
                      value={`${activeListingsCount} / ${listings.length}`}
                    />
                    <StatCard
                      icon={TrendingUp}
                      label={locale === "ar" ? "متوسط العائد المتوقع (ROI)" : "Average Est. ROI"}
                      value={`${avgRoi}%`}
                    />
                  </div>

                  {/* Recent Consultations + Quick Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 rounded-3xl bg-white border border-[#E5E1D8] p-6 space-y-5">
                      <div className="flex items-center justify-between gap-4">
                        <h2 className="text-base font-bold text-[#0F354C]">
                          {locale === "ar"
                            ? "أحدث طلبات الاستشارات"
                            : "Recent Consultation Requests"}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab("consultations")}
                          className="text-xs font-bold text-[#4AA3D8] hover:text-[#0F354C] transition-colors cursor-pointer"
                        >
                          {locale === "ar" ? "عرض الكل" : "View All"}
                        </button>
                      </div>

                      {consultations.length === 0 ? (
                        <p className="text-sm font-light text-[#6F7E88] py-8 text-center">
                          {locale === "ar"
                            ? "لا توجد طلبات استشارات حتى الآن."
                            : "No consultation requests yet."}
                        </p>
                      ) : (
                        <div className="divide-y divide-[#E5E1D8]">
                          {consultations.slice(0, 5).map((item) => {
                            const statusMeta = getStatusMeta(item.status);
                            return (
                              <div
                                key={item.id}
                                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="space-y-0.5">
                                  <p className="text-sm font-bold text-[#0F354C]">{item.name}</p>
                                  <p className="text-xs text-[#6F7E88] tabular-nums" dir="ltr">
                                    {item.phone}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta.badgeClass}`}
                                  >
                                    {statusMeta[locale]}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-xs text-[#6F7E88] tabular-nums">
                                    <Clock className="w-3.5 h-3.5 text-[#4AA3D8]" strokeWidth={1.7} />
                                    {new Date(item.createdAt).toLocaleDateString(
                                      locale === "ar" ? "ar-EG" : "en-US"
                                    )}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-4 space-y-4">
                      <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 space-y-4">
                        <h2 className="text-base font-bold text-[#0F354C]">
                          {locale === "ar" ? "إجراءات سريعة" : "Quick Actions"}
                        </h2>
                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={() => setActiveTab("listings")}
                            className="w-full flex items-center justify-between px-4 h-11 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm font-medium text-[#0F354C] hover:border-[#0F354C] transition-colors cursor-pointer"
                          >
                            <span>
                              {locale === "ar" ? "إضافة أو تعديل الوحدات" : "Manage Units"}
                            </span>
                            <Building2 className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab("consultations")}
                            className="w-full flex items-center justify-between px-4 h-11 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm font-medium text-[#0F354C] hover:border-[#0F354C] transition-colors cursor-pointer"
                          >
                            <span>
                              {locale === "ar"
                                ? "متابعة طلبات الاستشارات"
                                : "Review Consultations"}
                            </span>
                            <MessageSquareText
                              className="w-4 h-4 text-[#4AA3D8]"
                              strokeWidth={1.7}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab("settings")}
                            className="w-full flex items-center justify-between px-4 h-11 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm font-medium text-[#0F354C] hover:border-[#0F354C] transition-colors cursor-pointer"
                          >
                            <span>
                              {locale === "ar"
                                ? "تعديل نصوص وإعدادات الموقع"
                                : "Edit Site Content & Settings"}
                            </span>
                            <Settings className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "consultations" && (
                <ConsultationsManager
                  consultations={consultations}
                  branches={siteConfig.branches}
                  onUpdated={(updated) =>
                    setConsultations((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    )
                  }
                  onDeleted={(id) =>
                    setConsultations((prev) => prev.filter((c) => c.id !== id))
                  }
                />
              )}

              {activeTab === "listings" && (
                <ListingsManager
                  listings={listings}
                  onCreated={(created) => setListings((prev) => [...prev, created])}
                  onUpdated={(updated) =>
                    setListings((prev) =>
                      prev.map((u) => (u.id === updated.id ? updated : u))
                    )
                  }
                  onDeleted={(id) =>
                    setListings((prev) => prev.filter((u) => u.id !== id))
                  }
                />
              )}

              {activeTab === "settings" && (
                <SiteSettingsManager
                  config={siteConfig}
                  onSaved={(next) => setSiteConfig(next)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl bg-white border p-5 space-y-3 ${
        highlight ? "border-[#4AA3D8]" : "border-[#E5E1D8]"
      }`}
    >
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8]">
        <Icon className="w-5 h-5 text-[#4AA3D8]" strokeWidth={1.7} />
      </div>
      <div>
        <p className="text-2xl sm:text-3xl font-bold text-[#0F354C] tabular-nums">{value}</p>
        <p className="text-xs sm:text-sm text-[#6F7E88] mt-1">{label}</p>
      </div>
    </div>
  );
}
