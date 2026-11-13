import { NextResponse } from "next/server";
import { getContactInfoDynamic, getCertificationsDynamic } from "@/lib/payload";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [contactInfo, certifications] = await Promise.all([
      getContactInfoDynamic(),
      getCertificationsDynamic(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        contactInfo,
        certifications,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to fetch contact details",
      },
      { status: 500 }
    );
  }
}

