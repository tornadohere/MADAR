import {
  BRAND,
  BRANCHES,
  COPY,
  KPI_STATS,
  LISTINGS,
  SERVICES,
} from "@/data/madar-data";
import type { ManagedPropertyListing, SiteConfig } from "@/types/site";

export function getDefaultSiteConfig(): SiteConfig {
  return {
    brand: {
      name: { ...BRAND.name },
      tagline: { ...BRAND.tagline },
      foundedYear: BRAND.foundedYear,
      hotline: BRAND.hotline,
      phoneDisplay: BRAND.phoneDisplay,
      whatsappNumber: BRAND.whatsappNumber,
      email: BRAND.email,
      socialHandle: BRAND.socialHandle,
      workingHours: { ...BRAND.workingHours },
      logoPath: BRAND.logoPath,
    },
    copy: {
      heroHeadline: { ...COPY.hero.headline },
      heroSubheadline: { ...COPY.hero.subheadline },
      heroImageCaption: { ...COPY.hero.imageCaption },
      aboutHeading: { ...COPY.about.heading },
      aboutBody: { ...COPY.about.body },
      visionTitle: { ...COPY.about.visionTitle },
      visionBody: { ...COPY.about.visionBody },
      missionTitle: { ...COPY.about.missionTitle },
      missionBody: { ...COPY.about.missionBody },
    },
    kpiStats: KPI_STATS.map((item) => ({
      id: item.id,
      value: { ...item.value },
      label: { ...item.label },
    })),
    services: SERVICES.map((item) => ({
      id: item.id,
      icon: item.icon,
      title: { ...item.title },
      description: { ...item.description },
      scope: { ...item.scope },
    })),
    branches: BRANCHES.map((item) => ({
      id: item.id,
      label: { ...item.label },
      city: { ...item.city },
      address: { ...item.address },
    })),
  };
}

export function getDefaultManagedListings(): ManagedPropertyListing[] {
  return LISTINGS.map((item, idx) => ({
    ...item,
    title: { ...item.title },
    compound: { ...item.compound },
    region: { ...item.region },
    categoryLabel: { ...item.categoryLabel },
    details: { ...item.details },
    highlights: {
      ar: [...item.highlights.ar],
      en: [...item.highlights.en],
    },
    deliveryNote: { ...item.deliveryNote },
    isActive: true,
    sortOrder: idx + 1,
  }));
}
