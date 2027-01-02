import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  adminCookieOptions,
} from "@/lib/auth/adminSession";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });

  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...adminCookieOptions(request),
    maxAge: 0,
  });

  return response;
}
