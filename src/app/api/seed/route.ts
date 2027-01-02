import { NextRequest, NextResponse } from "next/server";
import { seedInitialData } from "@/lib/firebase/db";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const result = await seedInitialData();
    return NextResponse.json({
      success: true,
      message: "Database seeded successfully",
      ...result,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to seed database";
    console.error("POST /api/seed error:", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
