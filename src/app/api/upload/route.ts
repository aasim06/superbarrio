import { NextRequest, NextResponse } from "next/server";
import { getAdminStorage, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { getAdminSessionFromRequest } from "@/lib/auth/adminSession";
import fs from "fs";
import path from "path";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 },
      );
    }

    if (file.type && !ALLOWED_IMAGE_MIME.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { success: false, error: "Unsupported image format" },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "File exceeds 5 MB limit" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueFilename = `${Date.now()}-${sanitizedName}`;

    // 1. If Firebase Storage is connected, upload to cloud bucket first
    if (isFirebaseAdminConfigured()) {
      const adminStorage = await getAdminStorage();
      if (adminStorage) {
        try {
          const bucket = adminStorage.bucket();
          const cloudFilename = `uploads/${uniqueFilename}`;
          const fileRef = bucket.file(cloudFilename);

          await fileRef.save(buffer, {
            metadata: { contentType: file.type || "image/jpeg" },
            public: true,
          });

          const cloudUrl = `https://storage.googleapis.com/${bucket.name}/${cloudFilename}`;
          return NextResponse.json({ success: true, url: cloudUrl });
        } catch (storageErr) {
          console.warn(
            "Firebase storage upload failed, falling back to local disk:",
            storageErr,
          );
        }
      }
    }

    // 2. Fallback: persist cleanly to public/uploads on disk (for persistent Node.js / VPS hosting)
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localFilePath = path.join(uploadDir, uniqueFilename);
    await fs.promises.writeFile(localFilePath, buffer);
    const localPublicUrl = `/uploads/${uniqueFilename}`;

    return NextResponse.json({ success: true, url: localPublicUrl });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { success: false, error: "File upload failed" },
      { status: 500 },
    );
  }
}
