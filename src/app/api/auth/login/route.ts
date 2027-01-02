import { NextRequest, NextResponse } from "next/server";
import { getAdminProfile } from "@/lib/firebase/db";
import { adminAuth } from "@/lib/firebase/admin";
import {
  ADMIN_SESSION_COOKIE,
  adminCookieOptions,
  createAdminSessionToken,
  getAdminSessionFromRequest,
} from "@/lib/auth/adminSession";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        email: session.email,
        role: session.role,
      },
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier, password, isGoogle, googleEmail, idToken } = body;

    const profile = await getAdminProfile();
    const adminEmail = (
      process.env.ADMIN_EMAIL ||
      profile.email ||
      "pedidos@superbarrio.es"
    )
      .toLowerCase()
      .trim();
    const adminUsername = (
      process.env.ADMIN_USERNAME ||
      profile.username ||
      "admin"
    )
      .toLowerCase()
      .trim();
    const adminPassword = String(
      process.env.ADMIN_PASSWORD || profile.password || "admin",
    ).trim();

    // 1. Google Auth check (verified via Firebase Admin ID Token)
    if (isGoogle) {
      const hasAdminCreds = Boolean(
        process.env.FIREBASE_PROJECT_ID &&
          process.env.FIREBASE_CLIENT_EMAIL &&
          process.env.FIREBASE_PRIVATE_KEY,
      );

      if (!hasAdminCreds) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Google Admin Login requiere configurar FIREBASE_CLIENT_EMAIL y FIREBASE_PRIVATE_KEY en el servidor.",
          },
          { status: 503 },
        );
      }

      if (!idToken || typeof idToken !== "string") {
        return NextResponse.json(
          { success: false, error: "Token de Google requerido." },
          { status: 400 },
        );
      }

      try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        const verifiedEmail = (decoded.email || googleEmail || "")
          .toLowerCase()
          .trim();

        if (!verifiedEmail || verifiedEmail !== adminEmail) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Acceso denegado. Esta cuenta de Google no tiene permisos de administrador.",
            },
            { status: 403 },
          );
        }

        const token = await createAdminSessionToken(adminEmail, profile.role);
        const response = NextResponse.json({
          success: true,
          message: "Admin authenticated via Google",
          user: {
            name: `${profile.firstName} ${profile.lastName}`,
            email: adminEmail,
            role: profile.role,
          },
        });

        response.cookies.set(
          ADMIN_SESSION_COOKIE,
          token,
          adminCookieOptions(request),
        );
        return response;
      } catch {
        return NextResponse.json(
          {
            success: false,
            error: "No se pudo verificar el token de Google Admin.",
          },
          { status: 401 },
        );
      }
    }

    // 2. Standard Username/Email & Password check
    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Por favor introduzca usuario/email y contraseña.",
        },
        { status: 400 },
      );
    }

    const cleanId = String(identifier)
      .toLowerCase()
      .trim()
      .replace(/['"]/g, "");
    const cleanPass = String(password).trim();

    const isIdMatch = cleanId === adminEmail || cleanId === adminUsername;
    const isPassMatch = cleanPass === adminPassword;

    if (isIdMatch && isPassMatch) {
      const token = await createAdminSessionToken(adminEmail, profile.role);
      const response = NextResponse.json({
        success: true,
        message: "Login successful",
        user: {
          name: `${profile.firstName} ${profile.lastName}`,
          email: adminEmail,
          role: profile.role,
        },
      });

      response.cookies.set(
        ADMIN_SESSION_COOKIE,
        token,
        adminCookieOptions(request),
      );
      return response;
    }

    return NextResponse.json(
      {
        success: false,
        error: "Usuario o contraseña incorrectos. Compruebe sus credenciales.",
      },
      { status: 401 },
    );
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor al autenticar." },
      { status: 500 },
    );
  }
}
