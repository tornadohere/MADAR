import { NextResponse } from "next/server";
import { createConsultation } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      interest?: string;
      branch?: string;
      budget?: string;
      notes?: string;
    };

    const name = (body.name ?? "").trim();
    const phone = (body.phone ?? "").trim();

    if (!name || phone.length < 8) {
      return NextResponse.json(
        { error: "Name and a valid phone number are required." },
        { status: 400 }
      );
    }

    const record = await createConsultation({
      name,
      phone,
      interest: body.interest || "residential",
      branch: body.branch || "new-cairo",
      budget: body.budget || "8-12m",
      notes: body.notes || "",
    });

    return NextResponse.json({ consultation: record }, { status: 201 });
  } catch (error) {
    console.error("POST /api/consultations error:", error);
    return NextResponse.json(
      { error: "Failed to submit consultation request." },
      { status: 500 }
    );
  }
}
