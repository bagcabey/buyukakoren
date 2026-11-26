import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, readMediaFile } from "@/lib/db";

export const runtime = "nodejs";

function inferMimeFromId(id: string): string {
  const lower = id.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return "image/webp";
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = path.basename((id || "").trim());
  if (!cleanId) {
    return NextResponse.json({ error: "Geçersiz dosya kimliği." }, { status: 400 });
  }

  try {
    if (isDbConfigured()) {
      const row = await readMediaFile(cleanId);
      if (row && row.data) {
        return new NextResponse(new Uint8Array(row.data), {
          status: 200,
          headers: {
            "Content-Type": row.mime || inferMimeFromId(cleanId),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }

    // Local filesystem fallback (dev / tests)
    for (const folder of ["image", "doc"]) {
      const candidate = path.join(process.cwd(), "public", "uploads", folder, cleanId);
      if (fs.existsSync(candidate)) {
        const buf = fs.readFileSync(candidate);
        return new NextResponse(new Uint8Array(buf), {
          status: 200,
          headers: {
            "Content-Type": inferMimeFromId(cleanId),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }

    return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 404 });
  } catch (err) {
    console.error("[api/media] Dosya okunamadı:", err);
    return NextResponse.json({ error: "Dosya okunamadı." }, { status: 500 });
  }
}
