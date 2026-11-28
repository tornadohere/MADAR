"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  getDefaultManagedListings,
  getDefaultSiteConfig,
} from "@/lib/default-site-config";
import type {
  ManagedPropertyListing,
  PublicSiteData,
  SiteConfig,
} from "@/types/site";

interface SiteDataContextValue {
  listings: ManagedPropertyListing[];
  config: SiteConfig;
  isLoaded: boolean;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<ManagedPropertyListing[]>(() =>
    getDefaultManagedListings()
  );
  const [config, setConfig] = useState<SiteConfig>(() => getDefaultSiteConfig());
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/site-data", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as PublicSiteData;
      if (Array.isArray(data.listings)) {
        setListings(data.listings);
      }
      if (data.config) {
        setConfig(data.config);
      }
    } catch {
      // Keep default fallback data if network call fails
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteDataContext.Provider value={{ listings, config, isLoaded, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error("useSiteData must be used within a SiteDataProvider");
  }
  return ctx;
}
