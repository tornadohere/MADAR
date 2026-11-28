import type {
  AdvisoryService,
  BranchOffice,
  KpiStat,
  LocalizedText,
  PropertyListing,
} from "@/data/madar-data";

export type ConsultationStatus =
  | "new"
  | "contacted"
  | "scheduled"
  | "closed"
  | "archived";

export interface ConsultationRequest {
  id: string;
  name: string;
  phone: string;
  interest: string;
  branch: string;
  budget: string;
  notes: string;
  status: ConsultationStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedPropertyListing extends PropertyListing {
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandConfig {
  name: LocalizedText;
  tagline: LocalizedText;
  foundedYear: string;
  hotline: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  socialHandle: string;
  workingHours: LocalizedText;
  logoPath: string;
}

export interface EditableSiteCopy {
  heroHeadline: LocalizedText;
  heroSubheadline: LocalizedText;
  heroImageCaption: LocalizedText;
  aboutHeading: LocalizedText;
  aboutBody: LocalizedText;
  visionTitle: LocalizedText;
  visionBody: LocalizedText;
  missionTitle: LocalizedText;
  missionBody: LocalizedText;
}

export interface SiteConfig {
  brand: BrandConfig;
  copy: EditableSiteCopy;
  kpiStats: KpiStat[];
  services: AdvisoryService[];
  branches: BranchOffice[];
}

export interface PublicSiteData {
  listings: ManagedPropertyListing[];
  config: SiteConfig;
  storageMode: "neon" | "local";
}
