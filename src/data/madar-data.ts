export type Locale = "ar" | "en";

export type ListingCategory = "all" | "residential" | "administrative" | "coastal";

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface PropertyListing {
  id: string;
  title: LocalizedText;
  compound: LocalizedText;
  region: LocalizedText;
  category: Exclude<ListingCategory, "all">;
  categoryLabel: LocalizedText;
  areaSqm: number;
  details: LocalizedText;
  highlights: { ar: string[]; en: string[] };
  priceEgp: number;
  downPaymentPercent: number;
  installmentYears: number;
  estimatedAnnualRoi: number;
  deliveryNote: LocalizedText;
  image: string;
}

export interface AdvisoryService {
  id: string;
  icon: "home" | "building" | "repeat" | "barChart";
  title: LocalizedText;
  description: LocalizedText;
  scope: LocalizedText;
}

export interface BranchOffice {
  id: string;
  label: LocalizedText;
  city: LocalizedText;
  address: LocalizedText;
}

export interface KpiStat {
  id: string;
  value: LocalizedText;
  label: LocalizedText;
}

export const BRAND = {
  name: {
    ar: "مَدَار العقارية",
    en: "Madar Real Estate",
  },
  tagline: {
    ar: "مساحات تُصمَّم لتدوم.",
    en: "Spaces Designed to Endure.",
  },
  foundedYear: "2019",
  hotline: "19000",
  phoneDisplay: "+20 100 000 4589",
  whatsappNumber: "201000004589",
  email: "info@madar-realestate.demo",
  socialHandle: "@MadarRealEstateEG",
  workingHours: {
    ar: "السبت إلى الخميس، من 10:00 صباحاً حتى 7:00 مساءً",
    en: "Saturday to Thursday, 10:00 AM – 7:00 PM",
  },
  logoPath: "/images/brand/madar-logo.jpg",
};

export const KPI_STATS: KpiStat[] = [
  {
    id: "experience",
    value: { ar: "+7", en: "+7" },
    label: {
      ar: "سنوات خبرة في السوق المصري",
      en: "Years in the Egyptian Market",
    },
  },
  {
    id: "projects",
    value: { ar: "+45", en: "+45" },
    label: {
      ar: "مشروعاً سكنياً وتجارياً متعاقداً عليه",
      en: "Contracted Residential & Commercial Projects",
    },
  },
  {
    id: "clients",
    value: { ar: "+1,250", en: "+1,250" },
    label: {
      ar: "عميلاً تم تسليم وحداتهم بنجاح",
      en: "Clients Successfully Handed Over",
    },
  },
  {
    id: "volume",
    value: { ar: "3.8 مليار", en: "3.8B EGP" },
    label: {
      ar: "جنيه إجمالي حجم مبيعات استشارية",
      en: "Total Advisory Sales Volume",
    },
  },
];

export const SERVICES: AdvisoryService[] = [
  {
    id: "residential",
    icon: "home",
    title: {
      ar: "الاستشارات السكنية",
      en: "Residential Advisory",
    },
    description: {
      ar: "ترشيح الشقق، الدوبلكس، والفيلات في القاهرة الجديدة والشيخ زايد وفقاً للميزانية وأنظمة السداد.",
      en: "Curating apartments, duplexes, and villas in New Cairo and Sheikh Zayed tailored to your budget and payment structure.",
    },
    scope: {
      ar: "القاهرة الجديدة · الشيخ زايد",
      en: "New Cairo · Sheikh Zayed",
    },
  },
  {
    id: "commercial",
    icon: "building",
    title: {
      ar: "الاستثمار التجاري والإداري",
      en: "Commercial & Administrative Investment",
    },
    description: {
      ar: "اختيار مقرات إدارية ومحال تجارية وعيادات في العاصمة الإدارية الجديدة بأعلى عائد إيجاري متوقع.",
      en: "Selecting executive offices, retail spaces, and clinics in the New Administrative Capital targeting top rental yields.",
    },
    scope: {
      ar: "العاصمة الإدارية الجديدة (CBD)",
      en: "New Administrative Capital (CBD)",
    },
  },
  {
    id: "resale",
    icon: "repeat",
    title: {
      ar: "إدارة إعادة البيع (Resale)",
      en: "Resale Management",
    },
    description: {
      ar: "تسويق الوحدات الجاهزة للاستلام الفوري وتسهيل الإجراءات القانونية والتنازلات.",
      en: "Marketing ready-to-move units with end-to-end handling of legal verification and ownership transfers.",
    },
    scope: {
      ar: "استلام فوري · إجراءات قانونية كاملة",
      en: "Ready to Move · Full Legal Transfer",
    },
  },
  {
    id: "roi",
    icon: "barChart",
    title: {
      ar: "دراسات العائد الاستثماري",
      en: "ROI & Developer Studies",
    },
    description: {
      ar: "مقارنة شفافة بين المطورين العقاريين من حيث سابقة الأعمال، جودة التشطيب، ومواعيد التسليم.",
      en: "Transparent side-by-side developer audits covering track record, finishing quality, and delivery reliability.",
    },
    scope: {
      ar: "تحليل ROI · مقارنة المطورين",
      en: "ROI Modeling · Developer Audits",
    },
  },
];

export const LISTINGS: PropertyListing[] = [
  {
    id: "solara-garden-view",
    title: {
      ar: "شقة جاردن فيو",
      en: "Garden View Apartment",
    },
    compound: {
      ar: "كمبوند سولارا",
      en: "Solara Compound",
    },
    region: {
      ar: "التجمع الخامس",
      en: "Fifth Settlement",
    },
    category: "residential",
    categoryLabel: {
      ar: "سكني",
      en: "Residential",
    },
    areaSqm: 165,
    details: {
      ar: "3 غرف نوم، 3 حمامات، تشطيب كامل",
      en: "3 Bedrooms, 3 Bathrooms, Fully Finished",
    },
    highlights: {
      ar: ["3 غرف نوم", "3 حمامات", "تشطيب كامل", "إطلالة على الحدائق"],
      en: ["3 Bedrooms", "3 Bathrooms", "Fully Finished", "Garden View"],
    },
    priceEgp: 8450000,
    downPaymentPercent: 10,
    installmentYears: 8,
    estimatedAnnualRoi: 9.5,
    deliveryNote: {
      ar: "تشطيب كامل · جاهز للتعاقد",
      en: "Fully Finished · Contract Ready",
    },
    image: "/images/unit-solara.jpg",
  },
  {
    id: "zayed-hills-townhouse",
    title: {
      ar: "تاون هاوس كورنر",
      en: "Corner Townhouse",
    },
    compound: {
      ar: "زايد هيلز",
      en: "Zayed Hills",
    },
    region: {
      ar: "الشيخ زايد الجديدة",
      en: "New Sheikh Zayed",
    },
    category: "residential",
    categoryLabel: {
      ar: "سكني",
      en: "Residential",
    },
    areaSqm: 240,
    details: {
      ar: "4 غرف نوم، حديقة خاصة، استلام 2027",
      en: "4 Bedrooms, Private Garden, 2027 Delivery",
    },
    highlights: {
      ar: ["4 غرف نوم", "حديقة خاصة", "وحدة كورنر", "استلام 2027"],
      en: ["4 Bedrooms", "Private Garden", "Corner Plot", "2027 Delivery"],
    },
    priceEgp: 14900000,
    downPaymentPercent: 5,
    installmentYears: 9,
    estimatedAnnualRoi: 9.0,
    deliveryNote: {
      ar: "استلام 2027",
      en: "Delivery 2027",
    },
    image: "/images/unit-zayed-hills.jpg",
  },
  {
    id: "iconic-tower-office",
    title: {
      ar: "مكتب إداري",
      en: "Administrative Office",
    },
    compound: {
      ar: "أيكونيك تاور",
      en: "Iconic Tower",
    },
    region: {
      ar: "العاصمة الإدارية (CBD)",
      en: "New Capital (CBD)",
    },
    category: "administrative",
    categoryLabel: {
      ar: "إداري",
      en: "Administrative",
    },
    areaSqm: 85,
    details: {
      ar: "متشطب بالتكييفات، إطلالة على البرج الأيقوني",
      en: "Finished with A/C, Direct Iconic Tower View",
    },
    highlights: {
      ar: ["متشطب بالتكييفات", "إطلالة البرج الأيقوني", "منطقة الأعمال المركزية CBD"],
      en: ["Finished with A/C", "Iconic Tower View", "Central Business District"],
    },
    priceEgp: 6200000,
    downPaymentPercent: 15,
    installmentYears: 7,
    estimatedAnnualRoi: 13.5,
    deliveryNote: {
      ar: "متشطب بالتكييفات",
      en: "Finished with A/C",
    },
    image: "/images/unit-iconic-tower.jpg",
  },
  {
    id: "lazorde-bay-chalet",
    title: {
      ar: "شاليه صف أول",
      en: "Front-Row Chalet",
    },
    compound: {
      ar: "لازورد باي",
      en: "Lazorde Bay",
    },
    region: {
      ar: "الساحل الشمالي (رأس الحكمة)",
      en: "North Coast (Ras El Hekma)",
    },
    category: "coastal",
    categoryLabel: {
      ar: "ساحلي",
      en: "Coastal",
    },
    areaSqm: 120,
    details: {
      ar: "2 غرفة نوم، مفروش بالكامل",
      en: "2 Bedrooms, Fully Furnished",
    },
    highlights: {
      ar: ["2 غرفة نوم", "صف أول على البحر", "مفروش بالكامل", "رأس الحكمة"],
      en: ["2 Bedrooms", "Front-Row Sea View", "Fully Furnished", "Ras El Hekma"],
    },
    priceEgp: 9800000,
    downPaymentPercent: 10,
    installmentYears: 8,
    estimatedAnnualRoi: 11.5,
    deliveryNote: {
      ar: "مفروش بالكامل",
      en: "Fully Furnished",
    },
    image: "/images/unit-lazorde-bay.jpg",
  },
];

export const BRANCHES: BranchOffice[] = [
  {
    id: "new-cairo",
    label: { ar: "المقر الرئيسي", en: "Headquarters" },
    city: { ar: "التجمع الخامس · القاهرة الجديدة", en: "Fifth Settlement · New Cairo" },
    address: {
      ar: "مبنى كابيتال بيزنس، شارع التسعين الشمالي، التجمع الخامس، القاهرة الجديدة، مصر.",
      en: "Capital Business Building, North 90th Street, Fifth Settlement, New Cairo, Egypt.",
    },
  },
  {
    id: "sheikh-zayed",
    label: { ar: "الفرع الثاني", en: "West Cairo Branch" },
    city: { ar: "الشيخ زايد · الجيزة", en: "Sheikh Zayed · Giza" },
    address: {
      ar: "المحور المركزي، بجوار أركان، الشيخ زايد، الجيزة، مصر.",
      en: "Central Axis, next to Arkan Plaza, Sheikh Zayed, Giza, Egypt.",
    },
  },
];

export const COPY = {
  nav: {
    about: { ar: "من نحن", en: "About" },
    services: { ar: "الخدمات", en: "Services" },
    listings: { ar: "الوحدات", en: "Listings" },
    calculator: { ar: "حاسبة العائد", en: "ROI Calculator" },
    contact: { ar: "تواصل معنا", en: "Contact" },
    hotlineLabel: { ar: "الخط الساخن", en: "Hotline" },
    langSwitch: { ar: "EN", en: "عربي" },
  },
  hero: {
    headline: {
      ar: "مساحات تُصمَّم لتدوم.",
      en: "Spaces Designed to Endure.",
    },
    subheadline: {
      ar: "استشارات عقارية محايدة تعتمد على الأرقام الدقيقة ودراسات العائد الاستثماري في القاهرة الجديدة، الشيخ زايد، العاصمة الإدارية، والساحل الشمالي.",
      en: "Impartial real estate advisory grounded in verified data and transparent ROI analysis across New Cairo, Sheikh Zayed, the New Capital, and the North Coast.",
    },
    primaryCta: { ar: "استكشف الوحدات المختارة", en: "Explore Curated Units" },
    secondaryCta: { ar: "احسب الأقساط والعائد", en: "Calculate Payment & ROI" },
    imageCaption: {
      ar: "القاهرة · منذ 2019 — قرارات عقارية مبنية على بيانات حقيقية",
      en: "Cairo · Since 2019 — Property decisions anchored in real data",
    },
  },
  about: {
    heading: {
      ar: "استشارة عقارية محايدة تبدأ بالأرقام وتستمر لما بعد الاستلام",
      en: "Impartial advisory that begins with numbers and stays beyond handover",
    },
    body: {
      ar: "تأسست مَدَار العقارية في القاهرة عام 2019 لتقديم تجربة مختلفة في السوق العقاري المصري، تعتمد على البيانات الدقيقة والاستشارة المحايدة. نساعد العملاء والمستثمرين في اختيار الوحدات السكنية والتجارية والإدارية الأنسب لأهدافهم في أرقى المجتمعات العمرانية الجديدة، مع مرافقة كاملة بدايةً من مقارنة المشاريع وحتى الاستلام وإعادة البيع.",
      en: "Founded in Cairo in 2019, Madar Real Estate delivers a distinct experience in the Egyptian property market built on verified data and impartial advisory. We guide clients and investors toward the right residential, commercial, and administrative units across Egypt's premier new urban communities, accompanying every step from project comparison to handover and resale.",
    },
    visionTitle: { ar: "الرؤية", en: "Our Vision" },
    visionBody: {
      ar: "أن نكون المرجع الأول والأكثر شفافية للاستثمار العقاري الذكي في مصر والشرق الأوسط.",
      en: "To be the premier and most transparent reference for smart real estate investment in Egypt and the Middle East.",
    },
    missionTitle: { ar: "الرسالة", en: "Our Mission" },
    missionBody: {
      ar: "تبسيط رحلة شراء العقار عبر تقديم خيارات مدروسة، تحليلات حقيقية للعائد الاستثماري (ROI)، وخدمة ما بعد البيع تضمن راحة العميل.",
      en: "To simplify the property acquisition journey through vetted options, real ROI analytics, and after-sales service built for lasting peace of mind.",
    },
  },
  services: {
    heading: {
      ar: "خدمات استشارية مصممة لقرار استثماري واضح",
      en: "Advisory services structured for clear investment decisions",
    },
    subtitle: {
      ar: "نغطي دورة تملّك العقار بالكامل من التقييم المالي والمقارنة بين المطورين وحتى الاستلام وإعادة البيع.",
      en: "Covering the full property lifecycle—from financial benchmarking and developer audits through handover and resale.",
    },
  },
  listings: {
    heading: {
      ar: "وحدات مختارة بعناية وفق معايير القيمة والعائد",
      en: "Curated listings selected for value and yield",
    },
    subtitle: {
      ar: "نماذج حالية متاحة للاستشارات والتعاقد الفوري مع تفصيل كامل لخطط السداد.",
      en: "Active opportunities available for immediate advisory with transparent payment plan breakdowns.",
    },
    filters: {
      all: { ar: "جميع الوحدات", en: "All Units" },
      residential: { ar: "سكني", en: "Residential" },
      administrative: { ar: "إداري", en: "Administrative" },
      coastal: { ar: "ساحلي", en: "Coastal" },
    },
    sqm: { ar: "م²", en: "m²" },
    currency: { ar: "ج.م", en: "EGP" },
    downPayment: { ar: "مقدم", en: "Down Payment" },
    years: { ar: "سنوات", en: "Years" },
    upTo: { ar: "تقسيط حتى", en: "Installments up to" },
    viewDetails: { ar: "تفاصيل وخطة السداد", en: "Details & Payment Plan" },
    modalTitle: { ar: "تفصيل خطة السداد التقديرية", en: "Estimated Payment Plan Breakdown" },
    downPaymentAmount: { ar: "قيمة المقدم", en: "Down Payment Amount" },
    remainingAmount: { ar: "المبلغ المتبقي", en: "Remaining Balance" },
    monthlyInstallment: { ar: "القسط الشهري التقديري", en: "Est. Monthly Installment" },
    quarterlyInstallment: { ar: "القسط الربع سنوي التقديري", en: "Est. Quarterly Installment" },
    estimatedRoi: { ar: "العائد الإيجاري السنوي المتوقع", en: "Est. Annual Rental ROI" },
    inquireWhatsapp: { ar: "استفسار فوري عبر واتساب", en: "Inquire via WhatsApp" },
    bookConsultation: { ar: "طلب دراسة مفصّلة للوحدة", en: "Request Full Unit Study" },
    close: { ar: "إغلاق", en: "Close" },
  },
  calculator: {
    heading: {
      ar: "حاسبة الأقساط والعائد الاستثماري (ROI)",
      en: "Installment & ROI Calculator",
    },
    subtitle: {
      ar: "اختر إحدى الوحدات المتاحة أو أدخل ميزانيتك لمعاينة خطة السداد والعائد الإيجاري المتوقع بشفافية فورية.",
      en: "Select a featured unit or customize your figures to preview payment schedules and projected annual yields immediately.",
    },
    selectUnit: { ar: "تعبئة سريعة من الوحدات", en: "Quick-fill from featured units" },
    customBudget: { ar: "قيمة مخصصة", en: "Custom Figure" },
    unitPriceLabel: { ar: "سعر الوحدة (ج.م)", en: "Unit Price (EGP)" },
    downPaymentLabel: { ar: "نسبة المقدم", en: "Down Payment %" },
    yearsLabel: { ar: "مدة التقسيط (سنوات)", en: "Installment Period (Years)" },
    roiRateLabel: { ar: "العائد الإيجاري السنوي المتوقع", en: "Expected Annual Rental Yield" },
    resultDownPayment: { ar: "قيمة المقدم المطلوب", en: "Required Down Payment" },
    resultMonthly: { ar: "القسط الشهري التقريبي", en: "Est. Monthly Installment" },
    resultQuarterly: { ar: "القسط الربع سنوي", en: "Est. Quarterly Installment" },
    resultAnnualRent: { ar: "العائد الإيجاري السنوي المتوقع", en: "Projected Annual Rental Income" },
    resultPayback: { ar: "فترة استرداد رأس المال التقديرية", en: "Estimated Payback Period" },
    yearsUnit: { ar: "سنة", en: "Years" },
    disclaimer: {
      ar: "الأرقام استرشادية للتخطيط المالي الأولي وتُضبط بدقة وفق جدول المطور الرسمي وقت التعاقد.",
      en: "Figures are indicative for initial financial planning and confirmed against the official developer schedule at contracting.",
    },
  },
  contact: {
    heading: {
      ar: "تحدث مع مستشار مَدَار العقاري",
      en: "Speak with a Madar Real Estate Advisor",
    },
    subtitle: {
      ar: "اترك بياناتك للحصول على مقارنة محايدة بين أفضل المشاريع المناسبة لميزانيتك، أو تواصل معنا مباشرة عبر الخط الساخن وواتساب.",
      en: "Share your criteria for an impartial side-by-side project comparison, or reach our advisory desk directly via hotline or WhatsApp.",
    },
    formTitle: { ar: "طلب استشارة عقارية", en: "Request Advisory Consultation" },
    nameLabel: { ar: "الاسم الكامل", en: "Full Name" },
    namePlaceholder: { ar: "مثال: أحمد محمود", en: "e.g., Ahmed Mahmoud" },
    phoneLabel: { ar: "رقم الهاتف / واتساب", en: "Phone / WhatsApp Number" },
    phonePlaceholder: { ar: "010 XXXX XXXX", en: "+20 10X XXX XXXX" },
    interestLabel: { ar: "نوع الاستثمار المطلوب", en: "Investment Type" },
    branchLabel: { ar: "الفرع المفضل للتواصل", en: "Preferred Branch" },
    budgetLabel: { ar: "الميزانية التقديرية", en: "Approximate Budget" },
    notesLabel: { ar: "ملاحظات أو وحدة محددة (اختياري)", en: "Notes or Specific Unit (Optional)" },
    notesPlaceholder: {
      ar: "اذكر المنطقة المفضلة أو تفاصيل الوحدة التي تهمك...",
      en: "Mention preferred area or unit details...",
    },
    submitBtn: { ar: "إرسال طلب الاستشارة", en: "Submit Consultation Request" },
    successTitle: { ar: "تم استلام طلبك بنجاح", en: "Consultation Request Received" },
    successBody: {
      ar: "سيتواصل معك أحد مستشاري مَدَار العقارية خلال ساعات العمل الرسمية بترشيحات مدعومة بالأرقام.",
      en: "A Madar Real Estate advisor will reach out during working hours with data-backed recommendations.",
    },
    newRequest: { ar: "إرسال طلب آخر", en: "Submit Another Request" },
    whatsappDirect: { ar: "تواصل فوري عبر واتساب", en: "Message on WhatsApp" },
    callHotline: { ar: "اتصل بالخط الساخن 19000", en: "Call Hotline 19000" },
    workingHoursTitle: { ar: "مواعيد العمل", en: "Working Hours" },
    directChannels: { ar: "قنوات التواصل المباشر", en: "Direct Channels" },
    interestOptions: [
      { value: "residential", ar: "سكني (شقة / دوبلكس / فيلا)", en: "Residential (Apartment / Duplex / Villa)" },
      { value: "administrative", ar: "إداري وتجاري (العاصمة الإدارية)", en: "Commercial & Administrative (New Capital)" },
      { value: "coastal", ar: "ساحلي (الساحل الشمالي)", en: "Coastal (North Coast)" },
      { value: "resale", ar: "إعادة بيع (Resale)", en: "Resale Management" },
    ],
    budgetOptions: [
      { value: "5-8m", ar: "من 5 إلى 8 مليون ج.م", en: "5M – 8M EGP" },
      { value: "8-12m", ar: "من 8 إلى 12 مليون ج.م", en: "8M – 12M EGP" },
      { value: "12-20m", ar: "من 12 إلى 20 مليون ج.م", en: "12M – 20M EGP" },
      { value: "20m+", ar: "أكثر من 20 مليون ج.م", en: "20M+ EGP" },
    ],
  },
  footer: {
    rights: {
      ar: "جميع الحقوق محفوظة لـ مَدَار العقارية",
      en: "All rights reserved to Madar Real Estate",
    },
  },
};

export function formatEgp(amount: number, locale: Locale): string {
  const formatted = new Intl.NumberFormat(locale === "ar" ? "en-US" : "en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return locale === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
}
