import { NextRequest, NextResponse } from "next/server";
import { ChangePasswordSchema } from "@/lib/validations/profile";
import { getAdminProfile, updateAdminProfile } from "@/lib/firebase/db";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "No autorizado." },
      { status: 401 },
    );
  }

  try {
    const json = await request.json();
    const parseResult = ChangePasswordSchema.safeParse(json);

    if (!parseResult.success) {
      const fieldErrors = parseResult.error.flatten().fieldErrors;
      const firstError =
        Object.values(fieldErrors)[0]?.[0] || "Datos inválidos";
      return NextResponse.json(
        { success: false, error: firstError, errors: fieldErrors },
        { status: 400 },
      );
    }

    const { currentPassword, newPassword } = parseResult.data;
    const profile = await getAdminProfile();
    const existingPassword = String(
      process.env.ADMIN_PASSWORD || profile.password || "ChangeMeNow!2027",
    ).trim();

    if (String(currentPassword).trim() !== existingPassword) {
      return NextResponse.json(
        { success: false, error: "La contraseña actual no es correcta." },
        { status: 400 },
      );
    }

    await updateAdminProfile({
      ...profile,
      password: newPassword.trim(),
    });

    return NextResponse.json({
      success: true,
      message:
        "Contraseña actualizada con éxito. Use su nueva clave en el próximo inicio de sesión.",
    });
  } catch (error) {
    console.error("POST /api/profile/password error:", error);
    return NextResponse.json(
      { success: false, error: "Error al actualizar la contraseña." },
      { status: 500 },
    );
  }
}
