import { NextResponse } from "next/server";
import { getListings, getSiteConfig, getStorageMode } from "@/lib/db";

export async function GET() {
  try {
    const [listings, config] = await Promise.all([
      getListings(true),
      getSiteConfig(),
    ]);
    return NextResponse.json(
      {
        listings,
        config,
        storageMode: getStorageMode(),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/site-data error:", error);
    return NextResponse.json(
      { error: "Failed to load site data" },
      { status: 500 }
    );
  }
}
