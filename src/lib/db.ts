import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import {
  getDefaultManagedListings,
  getDefaultSiteConfig,
} from "@/lib/default-site-config";
import type {
  ConsultationRequest,
  ConsultationStatus,
  ManagedPropertyListing,
  SiteConfig,
} from "@/types/site";

const LOCAL_DB_PATH = path.join(process.cwd(), ".madar-local-db.json");

interface LocalDbSchema {
  listings: ManagedPropertyListing[];
  consultations: ConsultationRequest[];
  siteConfig: SiteConfig;
}

let neonSql: NeonQueryFunction<false, false> | null = null;
let neonInitPromise: Promise<void> | null = null;

export function getStorageMode(): "neon" | "local" {
  return process.env.DATABASE_URL?.trim() ? "neon" : "local";
}

function getNeonClient(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!neonSql) {
    neonSql = neon(url);
  }
  return neonSql;
}

async function ensureNeonInitialized(): Promise<NeonQueryFunction<false, false>> {
  const sql = getNeonClient();

  if (!neonInitPromise) {
    neonInitPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS madar_listings (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          area_sqm DOUBLE PRECISION NOT NULL,
          price_egp DOUBLE PRECISION NOT NULL,
          down_payment_percent DOUBLE PRECISION NOT NULL,
          installment_years INTEGER NOT NULL,
          estimated_annual_roi DOUBLE PRECISION NOT NULL,
          image TEXT NOT NULL,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0,
          payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS madar_consultations (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          interest TEXT NOT NULL,
          branch TEXT NOT NULL,
          budget TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'new',
          admin_notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS madar_site_config (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // Seed listings if table is empty
      const countRows = await sql`SELECT COUNT(*)::int AS count FROM madar_listings`;
      const existingCount = Number(countRows[0]?.count ?? 0);
      if (existingCount === 0) {
        const defaults = getDefaultManagedListings();
        for (const unit of defaults) {
          const payload = {
            title: unit.title,
            compound: unit.compound,
            region: unit.region,
            categoryLabel: unit.categoryLabel,
            details: unit.details,
            highlights: unit.highlights,
            deliveryNote: unit.deliveryNote,
          };
          await sql`
            INSERT INTO madar_listings (
              id, category, area_sqm, price_egp, down_payment_percent,
              installment_years, estimated_annual_roi, image, is_active,
              sort_order, payload
            ) VALUES (
              ${unit.id}, ${unit.category}, ${unit.areaSqm}, ${unit.priceEgp},
              ${unit.downPaymentPercent}, ${unit.installmentYears},
              ${unit.estimatedAnnualRoi}, ${unit.image}, ${unit.isActive},
              ${unit.sortOrder}, ${JSON.stringify(payload)}::jsonb
            )
            ON CONFLICT (id) DO NOTHING
          `;
        }
      }

      // Seed site config if missing
      const configRows = await sql`
        SELECT key FROM madar_site_config WHERE key = 'main'
      `;
      if (configRows.length === 0) {
        const defaultConfig = getDefaultSiteConfig();
        await sql`
          INSERT INTO madar_site_config (key, value)
          VALUES ('main', ${JSON.stringify(defaultConfig)}::jsonb)
          ON CONFLICT (key) DO NOTHING
        `;
      }
    })().catch((err) => {
      neonInitPromise = null;
      throw err;
    });
  }

  await neonInitPromise;
  return sql;
}

// ============================================================================
// Local JSON Fallback (used automatically when DATABASE_URL is not yet set)
// ============================================================================

async function readLocalDb(): Promise<LocalDbSchema> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    return {
      listings: Array.isArray(parsed.listings)
        ? parsed.listings
        : getDefaultManagedListings(),
      consultations: Array.isArray(parsed.consultations)
        ? parsed.consultations
        : [],
      siteConfig: parsed.siteConfig
        ? { ...getDefaultSiteConfig(), ...parsed.siteConfig }
        : getDefaultSiteConfig(),
    };
  } catch {
    const seeded: LocalDbSchema = {
      listings: getDefaultManagedListings(),
      consultations: [],
      siteConfig: getDefaultSiteConfig(),
    };
    await writeLocalDb(seeded);
    return seeded;
  }
}

async function writeLocalDb(data: LocalDbSchema): Promise<void> {
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

// ============================================================================
// Helpers
// ============================================================================

const CATEGORY_LABELS: Record<
  ManagedPropertyListing["category"],
  { ar: string; en: string }
> = {
  residential: { ar: "سكني", en: "Residential" },
  administrative: { ar: "إداري", en: "Administrative" },
  coastal: { ar: "ساحلي", en: "Coastal" },
};

function mapNeonListingRow(row: Record<string, unknown>): ManagedPropertyListing {
  const payload = (row.payload ?? {}) as Record<string, unknown>;
  const category = (row.category as ManagedPropertyListing["category"]) || "residential";
  return {
    id: String(row.id),
    category,
    categoryLabel:
      (payload.categoryLabel as ManagedPropertyListing["categoryLabel"]) ||
      CATEGORY_LABELS[category],
    title: payload.title as ManagedPropertyListing["title"],
    compound: payload.compound as ManagedPropertyListing["compound"],
    region: payload.region as ManagedPropertyListing["region"],
    details: payload.details as ManagedPropertyListing["details"],
    highlights: payload.highlights as ManagedPropertyListing["highlights"],
    deliveryNote: payload.deliveryNote as ManagedPropertyListing["deliveryNote"],
    areaSqm: Number(row.area_sqm),
    priceEgp: Number(row.price_egp),
    downPaymentPercent: Number(row.down_payment_percent),
    installmentYears: Number(row.installment_years),
    estimatedAnnualRoi: Number(row.estimated_annual_roi),
    image: String(row.image),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined,
  };
}

function mapNeonConsultationRow(row: Record<string, unknown>): ConsultationRequest {
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    interest: String(row.interest),
    branch: String(row.branch),
    budget: String(row.budget),
    notes: String(row.notes ?? ""),
    status: (row.status as ConsultationStatus) || "new",
    adminNotes: String(row.admin_notes ?? ""),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

// ============================================================================
// Listings CRUD
// ============================================================================

export async function getListings(onlyActive = false): Promise<ManagedPropertyListing[]> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = onlyActive
      ? await sql`
          SELECT * FROM madar_listings
          WHERE is_active = TRUE
          ORDER BY sort_order ASC, created_at DESC
        `
      : await sql`
          SELECT * FROM madar_listings
          ORDER BY sort_order ASC, created_at DESC
        `;
    return rows.map((row) => mapNeonListingRow(row as Record<string, unknown>));
  }

  const db = await readLocalDb();
  const sorted = [...db.listings].sort((a, b) => a.sortOrder - b.sortOrder);
  return onlyActive ? sorted.filter((u) => u.isActive) : sorted;
}

export type ListingInput = Omit<
  ManagedPropertyListing,
  "id" | "categoryLabel" | "createdAt" | "updatedAt"
> & {
  id?: string;
};

export async function createListing(input: ListingInput): Promise<ManagedPropertyListing> {
  const id =
    input.id?.trim() ||
    `unit-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const categoryLabel = CATEGORY_LABELS[input.category] ?? CATEGORY_LABELS.residential;
  const now = new Date().toISOString();

  const listing: ManagedPropertyListing = {
    ...input,
    id,
    categoryLabel,
    isActive: input.isActive ?? true,
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 10,
    createdAt: now,
    updatedAt: now,
  };

  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const payload = {
      title: listing.title,
      compound: listing.compound,
      region: listing.region,
      categoryLabel: listing.categoryLabel,
      details: listing.details,
      highlights: listing.highlights,
      deliveryNote: listing.deliveryNote,
    };
    const rows = await sql`
      INSERT INTO madar_listings (
        id, category, area_sqm, price_egp, down_payment_percent,
        installment_years, estimated_annual_roi, image, is_active,
        sort_order, payload
      ) VALUES (
        ${listing.id}, ${listing.category}, ${listing.areaSqm}, ${listing.priceEgp},
        ${listing.downPaymentPercent}, ${listing.installmentYears},
        ${listing.estimatedAnnualRoi}, ${listing.image}, ${listing.isActive},
        ${listing.sortOrder}, ${JSON.stringify(payload)}::jsonb
      )
      RETURNING *
    `;
    return mapNeonListingRow(rows[0] as Record<string, unknown>);
  }

  const db = await readLocalDb();
  db.listings.push(listing);
  await writeLocalDb(db);
  return listing;
}

export async function updateListing(
  id: string,
  input: Partial<ListingInput>
): Promise<ManagedPropertyListing | null> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const existingRows = await sql`SELECT * FROM madar_listings WHERE id = ${id}`;
    if (existingRows.length === 0) return null;

    const current = mapNeonListingRow(existingRows[0] as Record<string, unknown>);
    const nextCategory = input.category ?? current.category;
    const merged: ManagedPropertyListing = {
      ...current,
      ...input,
      id: current.id,
      category: nextCategory,
      categoryLabel: CATEGORY_LABELS[nextCategory] ?? current.categoryLabel,
    };

    const payload = {
      title: merged.title,
      compound: merged.compound,
      region: merged.region,
      categoryLabel: merged.categoryLabel,
      details: merged.details,
      highlights: merged.highlights,
      deliveryNote: merged.deliveryNote,
    };

    const rows = await sql`
      UPDATE madar_listings
      SET
        category = ${merged.category},
        area_sqm = ${merged.areaSqm},
        price_egp = ${merged.priceEgp},
        down_payment_percent = ${merged.downPaymentPercent},
        installment_years = ${merged.installmentYears},
        estimated_annual_roi = ${merged.estimatedAnnualRoi},
        image = ${merged.image},
        is_active = ${merged.isActive},
        sort_order = ${merged.sortOrder},
        payload = ${JSON.stringify(payload)}::jsonb,
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return mapNeonListingRow(rows[0] as Record<string, unknown>);
  }

  const db = await readLocalDb();
  const idx = db.listings.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const current = db.listings[idx];
  const nextCategory = input.category ?? current.category;
  const updated: ManagedPropertyListing = {
    ...current,
    ...input,
    id: current.id,
    category: nextCategory,
    categoryLabel: CATEGORY_LABELS[nextCategory] ?? current.categoryLabel,
    updatedAt: new Date().toISOString(),
  };

  db.listings[idx] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function deleteListing(id: string): Promise<boolean> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = await sql`
      DELETE FROM madar_listings WHERE id = ${id} RETURNING id
    `;
    return rows.length > 0;
  }

  const db = await readLocalDb();
  const before = db.listings.length;
  db.listings = db.listings.filter((item) => item.id !== id);
  if (db.listings.length === before) return false;
  await writeLocalDb(db);
  return true;
}

// ============================================================================
// Consultations CRUD
// ============================================================================

export async function getConsultations(): Promise<ConsultationRequest[]> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = await sql`
      SELECT * FROM madar_consultations
      ORDER BY created_at DESC
    `;
    return rows.map((row) => mapNeonConsultationRow(row as Record<string, unknown>));
  }

  const db = await readLocalDb();
  return [...db.consultations].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createConsultation(input: {
  name: string;
  phone: string;
  interest: string;
  branch: string;
  budget: string;
  notes?: string;
}): Promise<ConsultationRequest> {
  const id = `cons-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const now = new Date().toISOString();

  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = await sql`
      INSERT INTO madar_consultations (
        id, name, phone, interest, branch, budget, notes, status, admin_notes
      ) VALUES (
        ${id},
        ${input.name.trim()},
        ${input.phone.trim()},
        ${input.interest.trim()},
        ${input.branch.trim()},
        ${input.budget.trim()},
        ${(input.notes ?? "").trim()},
        'new',
        ''
      )
      RETURNING *
    `;
    return mapNeonConsultationRow(rows[0] as Record<string, unknown>);
  }

  const record: ConsultationRequest = {
    id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    interest: input.interest.trim(),
    branch: input.branch.trim(),
    budget: input.budget.trim(),
    notes: (input.notes ?? "").trim(),
    status: "new",
    adminNotes: "",
    createdAt: now,
    updatedAt: now,
  };

  const db = await readLocalDb();
  db.consultations.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function updateConsultation(
  id: string,
  updates: { status?: ConsultationStatus; adminNotes?: string }
): Promise<ConsultationRequest | null> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const existingRows = await sql`
      SELECT * FROM madar_consultations WHERE id = ${id}
    `;
    if (existingRows.length === 0) return null;

    const current = mapNeonConsultationRow(existingRows[0] as Record<string, unknown>);
    const nextStatus = updates.status ?? current.status;
    const nextNotes =
      updates.adminNotes !== undefined ? updates.adminNotes : current.adminNotes;

    const rows = await sql`
      UPDATE madar_consultations
      SET status = ${nextStatus}, admin_notes = ${nextNotes}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return mapNeonConsultationRow(rows[0] as Record<string, unknown>);
  }

  const db = await readLocalDb();
  const idx = db.consultations.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const current = db.consultations[idx];
  const updated: ConsultationRequest = {
    ...current,
    status: updates.status ?? current.status,
    adminNotes:
      updates.adminNotes !== undefined ? updates.adminNotes : current.adminNotes,
    updatedAt: new Date().toISOString(),
  };

  db.consultations[idx] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function deleteConsultation(id: string): Promise<boolean> {
  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = await sql`
      DELETE FROM madar_consultations WHERE id = ${id} RETURNING id
    `;
    return rows.length > 0;
  }

  const db = await readLocalDb();
  const before = db.consultations.length;
  db.consultations = db.consultations.filter((item) => item.id !== id);
  if (db.consultations.length === before) return false;
  await writeLocalDb(db);
  return true;
}

// ============================================================================
// Site Configuration
// ============================================================================

export async function getSiteConfig(): Promise<SiteConfig> {
  const defaults = getDefaultSiteConfig();

  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    const rows = await sql`
      SELECT value FROM madar_site_config WHERE key = 'main'
    `;
    if (rows.length === 0) return defaults;
    const stored = (rows[0].value ?? {}) as Partial<SiteConfig>;
    return {
      brand: { ...defaults.brand, ...(stored.brand ?? {}) },
      copy: { ...defaults.copy, ...(stored.copy ?? {}) },
      kpiStats: Array.isArray(stored.kpiStats) ? stored.kpiStats : defaults.kpiStats,
      services: Array.isArray(stored.services) ? stored.services : defaults.services,
      branches: Array.isArray(stored.branches) ? stored.branches : defaults.branches,
    };
  }

  const db = await readLocalDb();
  return {
    brand: { ...defaults.brand, ...(db.siteConfig.brand ?? {}) },
    copy: { ...defaults.copy, ...(db.siteConfig.copy ?? {}) },
    kpiStats: Array.isArray(db.siteConfig.kpiStats)
      ? db.siteConfig.kpiStats
      : defaults.kpiStats,
    services: Array.isArray(db.siteConfig.services)
      ? db.siteConfig.services
      : defaults.services,
    branches: Array.isArray(db.siteConfig.branches)
      ? db.siteConfig.branches
      : defaults.branches,
  };
}

export async function updateSiteConfig(partial: Partial<SiteConfig>): Promise<SiteConfig> {
  const current = await getSiteConfig();
  const next: SiteConfig = {
    brand: partial.brand ? { ...current.brand, ...partial.brand } : current.brand,
    copy: partial.copy ? { ...current.copy, ...partial.copy } : current.copy,
    kpiStats: partial.kpiStats ?? current.kpiStats,
    services: partial.services ?? current.services,
    branches: partial.branches ?? current.branches,
  };

  if (getStorageMode() === "neon") {
    const sql = await ensureNeonInitialized();
    await sql`
      INSERT INTO madar_site_config (key, value, updated_at)
      VALUES ('main', ${JSON.stringify(next)}::jsonb, NOW())
      ON CONFLICT (key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
    return next;
  }

  const db = await readLocalDb();
  db.siteConfig = next;
  await writeLocalDb(db);
  return next;
}
