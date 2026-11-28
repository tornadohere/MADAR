"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  Globe,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { BRAND } from "@/data/madar-data";
import { useLanguage } from "@/context/LanguageContext";

interface AdminLoginProps {
  onSuccess: (storageMode: "neon" | "local") => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { locale, dir, toggleLocale } = useLanguage();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError(
        locale === "ar"
          ? "يرجى إدخال كلمة المرور للمتابعة."
          : "Please enter the password to continue."
      );
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        setError(
          locale === "ar"
            ? "كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى."
            : "Incorrect password. Please try again."
        );
        return;
      }

      const data = (await res.json()) as {
        authenticated: boolean;
        storageMode: "neon" | "local";
      };
      if (data.authenticated) {
        onSuccess(data.storageMode);
      }
    } catch {
      setError(
        locale === "ar"
          ? "تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى."
          : "Unable to reach the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F354C] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="border-b border-[#E5E1D8] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#475B69] hover:text-[#0F354C] transition-colors"
          >
            <BackIcon className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
            <span>{locale === "ar" ? "العودة للموقع" : "Back to Website"}</span>
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#E5E1D8] bg-white text-xs sm:text-sm font-medium text-[#0F354C] hover:bg-[#F2F0EB] transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.6} />
            <span>{locale === "ar" ? "EN" : "عربي"}</span>
          </button>
        </div>
      </header>

      {/* Centered Architectural Login Card */}
      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5E1D8] p-7 sm:p-9 shadow-[0_24px_64px_rgba(15,53,76,0.06)] space-y-7">
          <div className="space-y-4 text-center">
            <div className="relative h-12 w-28 mx-auto overflow-hidden">
              <Image
                src={BRAND.logoPath}
                alt={BRAND.name[locale]}
                fill
                priority
                sizes="112px"
                className="object-contain object-center mix-blend-multiply"
              />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold text-[#0F354C]">
                {locale === "ar" ? "لوحة إدارة مَدَار" : "Madar Admin Portal"}
              </h1>
              <p className="text-sm font-light text-[#475B69] leading-relaxed">
                {locale === "ar"
                  ? "أدخل كلمة مرور الإدارة للوصول إلى طلبات الاستشارات والوحدات وإعدادات الموقع."
                  : "Enter the administrator password to manage consultations, listings, and site settings."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#0F354C]"
              >
                {locale === "ar" ? "كلمة المرور" : "Admin Password"}
              </label>

              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5 text-[#6F7E88]">
                  <Lock className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.7} />
                </div>

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoFocus
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={locale === "ar" ? "أدخل كلمة المرور..." : "Enter password..."}
                  className="w-full h-12 ps-10 pe-11 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm text-[#0F354C] placeholder:text-[#8E9AA2] focus:bg-white focus:border-[#0F354C] transition-colors"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? locale === "ar"
                        ? "إخفاء كلمة المرور"
                        : "Hide password"
                      : locale === "ar"
                      ? "إظهار كلمة المرور"
                      : "Show password"
                  }
                  className="absolute inset-y-0 end-0 flex items-center pe-3.5 text-[#6F7E88] hover:text-[#0F354C] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.7} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.7} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0CE] px-3.5 py-3 text-xs sm:text-sm text-[#9F2B20]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#0F354C] text-white text-sm font-bold hover:bg-[#092435] disabled:opacity-60 transition-colors shadow-[0_12px_28px_rgba(15,53,76,0.18)] cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 text-[#4AA3D8] animate-spin" strokeWidth={1.8} />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#4AA3D8]" strokeWidth={1.8} />
              )}
              <span>
                {loading
                  ? locale === "ar"
                    ? "جاري التحقق..."
                    : "Verifying..."
                  : locale === "ar"
                  ? "تسجيل الدخول"
                  : "Sign In"}
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
