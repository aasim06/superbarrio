import { NextRequest, NextResponse } from "next/server";
import { getCustomers, saveCustomerLogin } from "@/lib/firebase/db";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const customers = await getCustomers();
    return NextResponse.json(
      { success: true, count: customers.length, data: customers },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch customers";
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || !body.email) {
      return NextResponse.json(
        { success: false, error: "Customer email is required" },
        { status: 400 },
      );
    }

    const saved = await saveCustomerLogin({
      uid: body.uid || `cust-${Date.now()}`,
      name: body.name || body.displayName,
      email: body.email,
      photoURL: body.photoURL,
      provider: body.provider || "google",
      phone: body.phone,
      address: body.address,
      city: body.city,
    });

    return NextResponse.json({ success: true, data: saved }, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to record customer login";
    console.error("POST /api/customers error:", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
