import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";

const thmanyahSans = localFont({
  src: [
    { path: "../fonts/thmanyahsans-Light.otf", weight: "300", style: "normal" },
    { path: "../fonts/thmanyahsans-Regular.otf", weight: "400", style: "normal" },
    { path: "../fonts/thmanyahsans-Medium.otf", weight: "500", style: "normal" },
    { path: "../fonts/thmanyahsans-Bold.otf", weight: "700", style: "normal" },
    { path: "../fonts/thmanyahsans-Black.otf", weight: "900", style: "normal" },
  ],
  variable: "--font-thmanyah",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مَدَار العقارية | Madar Real Estate — مساحات تُصمَّم لتدوم",
  description:
    "استشارات عقارية محايدة في مصر تعتمد على البيانات الدقيقة ودراسات العائد الاستثماري (ROI) في القاهرة الجديدة والشيخ زايد والعاصمة الإدارية والساحل الشمالي.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={thmanyahSans.variable}>
      <body className="font-sans antialiased bg-[#FAF9F6] text-[#0F354C] selection:bg-[#0F354C]/15 selection:text-[#092435]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
