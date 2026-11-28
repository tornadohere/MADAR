import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createListing,
  deleteListing,
  getListings,
  updateListing,
  type ListingInput,
} from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const listings = await getListings(false);
    return NextResponse.json(
      { listings },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/admin/listings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as ListingInput;
    if (!body.title?.ar?.trim() || !body.compound?.ar?.trim()) {
      return NextResponse.json(
        { error: "Arabic title and compound name are required" },
        { status: 400 }
      );
    }

    const listing = await createListing({
      title: {
        ar: body.title.ar.trim(),
        en: (body.title.en || body.title.ar).trim(),
      },
      compound: {
        ar: body.compound.ar.trim(),
        en: (body.compound.en || body.compound.ar).trim(),
      },
      region: {
        ar: (body.region?.ar || "").trim(),
        en: (body.region?.en || body.region?.ar || "").trim(),
      },
      category: body.category || "residential",
      areaSqm: Number(body.areaSqm) || 120,
      details: {
        ar: (body.details?.ar || "").trim(),
        en: (body.details?.en || body.details?.ar || "").trim(),
      },
      highlights: {
        ar: Array.isArray(body.highlights?.ar)
          ? body.highlights.ar.filter(Boolean)
          : [],
        en: Array.isArray(body.highlights?.en)
          ? body.highlights.en.filter(Boolean)
          : [],
      },
      priceEgp: Number(body.priceEgp) || 0,
      downPaymentPercent: Number(body.downPaymentPercent) || 10,
      installmentYears: Number(body.installmentYears) || 8,
      estimatedAnnualRoi: Number(body.estimatedAnnualRoi) || 10,
      deliveryNote: {
        ar: (body.deliveryNote?.ar || "").trim(),
        en: (body.deliveryNote?.en || body.deliveryNote?.ar || "").trim(),
      },
      image: (body.image || "/images/unit-solara.jpg").trim(),
      isActive: body.isActive ?? true,
      sortOrder: Number(body.sortOrder) || 10,
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/listings error:", error);
    return NextResponse.json(
      { error: "Failed to create listing" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<ListingInput> & { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Missing listing id" }, { status: 400 });
    }

    const updated = await updateListing(body.id, body);
    if (!updated) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({ listing: updated });
  } catch (error) {
    console.error("PUT /api/admin/listings error:", error);
    return NextResponse.json(
      { error: "Failed to update listing" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing listing id" }, { status: 400 });
    }

    const deleted = await deleteListing(id);
    if (!deleted) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/admin/listings error:", error);
    return NextResponse.json(
      { error: "Failed to delete listing" },
      { status: 500 }
    );
  }
}
