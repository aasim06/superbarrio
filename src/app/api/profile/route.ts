import { NextRequest, NextResponse } from "next/server";
import { getAdminProfile, updateAdminProfile } from "@/lib/firebase/db";
import { ProfileSchema } from "@/lib/validations/profile";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";

function sanitizeProfile<T extends { password?: unknown }>(profile: T) {
  const { password: _omitted, ...safe } = profile;
  void _omitted;
  return safe;
}

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const profile = await getAdminProfile();
    return NextResponse.json({ success: true, data: sanitizeProfile(profile) });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const json = await request.json();
    const current = await getAdminProfile();
    const mergedInput = {
      ...current,
      ...json,
      password: current.password,
      username: json?.username ?? current.username,
    };
    const parseResult = ProfileSchema.safeParse(mergedInput);

    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, errors: parseResult.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const updated = await updateAdminProfile(parseResult.data);
    return NextResponse.json({ success: true, data: sanitizeProfile(updated) });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
