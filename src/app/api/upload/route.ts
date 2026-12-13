import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdminAuth } from "@/lib/auth";
import { isDbConfigured, saveMediaFile } from "@/lib/db";
import { appendAuditLog } from "@/lib/security-store";
import { createGalleryPhoto, getStoreVersion } from "@/lib/store";
import { GALLERY_CATEGORY_VILLAGE } from "@/lib/gallery";
import { GalleryPhoto } from "@/lib/types";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

type DetectedFileKind = "jpeg" | "png" | "webp" | "pdf";

function detectMagicBytes(buf: Buffer): DetectedFileKind | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  // PDF: %PDF-
  if (buf.toString("ascii", 0, 5) === "%PDF-") {
    return "pdf";
  }

  return null;
}

function cleanHumanTitleFromFilename(fileName: string): string {
  const cleaned = (fileName || "")
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map(
      (w) =>
        w.charAt(0).toLocaleUpperCase("tr-TR") +
        w.slice(1).toLocaleLowerCase("tr-TR")
    )
    .join(" ");
  return cleaned || "Köyümüzden Kare";
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminAuth();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("type") as string) || "image";
    const folder = rawFolder === "doc" ? "doc" : "image";
    const addToGallery =
      formData.get("addToGallery") === "1" ||
      formData.get("addToGallery") === "true";
    const galleryCategory =
      (formData.get("category") as string | null)?.trim() ||
      GALLERY_CATEGORY_VILLAGE;

    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const detected = detectMagicBytes(inputBuffer);

    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Güvenlik doğrulaması başarısız: Yalnızca geçerli JPEG, PNG, WebP görseller ve PDF belgeleri yüklenebilir (SVG/HTML/komut dosyalarına izin verilmez).",
        },
        { status: 400 }
      );
    }

    if (detected === "pdf") {
      if (inputBuffer.length > MAX_PDF_BYTES) {
        return NextResponse.json(
          { error: "PDF dosya boyutu 15 MB sınırını aşamaz." },
          { status: 413 }
        );
      }
    } else {
      if (inputBuffer.length > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Görsel dosya boyutu 8 MB sınırını aşamaz." },
          { status: 413 }
        );
      }
    }

    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "dosya";

    let finalBuffer: Buffer;
    let finalExt: string;
    let finalMime: string;

    if (detected === "pdf") {
      finalBuffer = inputBuffer;
      finalExt = "pdf";
      finalMime = "application/pdf";
    } else {
      // EXIF yönlendirmesini düzelt, uzun kenarı max 2000px yap ve WebP'ye dönüştür
      finalBuffer = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();
      finalExt = "webp";
      finalMime = "image/webp";
    }

    const randSuffix = Math.random().toString(36).slice(2, 7);
    const filename = `${Date.now()}-${randSuffix}-${baseName}.${finalExt}`;
    let uploadedUrl = "";

    // 1. Öncelik: Neon Postgres kalıcı medya tablosu (askıya alınmış Vercel Blob'a bağımlılık yok)
    if (isDbConfigured()) {
      await saveMediaFile(filename, finalMime, finalBuffer, file.name);
      uploadedUrl = `/api/media/${filename}`;
    } else {
      // 2. Yerel geliştirme / test ortamı: public/uploads klasörü
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const targetPath = path.join(uploadDir, filename);
        fs.writeFileSync(targetPath, finalBuffer);
        uploadedUrl = `/uploads/${folder}/${filename}`;
      } catch (fsErr) {
        console.warn("[upload] Yerel dosya yazılamadı, data URL kullanılıyor:", fsErr);
        uploadedUrl = `data:${finalMime};base64,${finalBuffer.toString("base64")}`;
      }
    }

    await appendAuditLog({
      username: auth.session.sub,
      role: auth.session.role,
      action: "upload.create",
      target: uploadedUrl,
      detail: `${finalMime} (${Math.round(finalBuffer.length / 1024)} KB)`,
    });

    let createdPhoto: GalleryPhoto | undefined;
    let nextVersion: number | undefined;

    if (addToGallery && detected !== "pdf") {
      const rawTitle = (formData.get("title") as string | null)?.trim();
      const rawAlbum = (formData.get("album") as string | null)?.trim();
      const rawYear = (formData.get("year") as string | null)?.trim();
      const rawAuthor = (formData.get("author") as string | null)?.trim();
      const rawLicense = (formData.get("license") as string | null)?.trim();
      const title = rawTitle || cleanHumanTitleFromFilename(file.name);

      createdPhoto = await createGalleryPhoto({
        title,
        album: rawAlbum || "Köyümüzden Kareler",
        category: galleryCategory,
        image_url: uploadedUrl,
        image_alt: title,
        taken_year: rawYear || String(new Date().getFullYear()),
        description: null,
        attribution_author: rawAuthor || null,
        attribution_license: rawLicense || null,
        attribution_url: null,
        source_url: null,
      });
      nextVersion = await getStoreVersion();

      await appendAuditLog({
        username: auth.session.sub,
        role: auth.session.role,
        action: "gallery.add",
        target: createdPhoto.id,
        detail: createdPhoto.title,
      });

      revalidatePath("/", "layout");
      revalidatePath("/galeri");
      revalidatePath("/admin");
      revalidatePath("/yonetmenbgc");
    }

    return NextResponse.json({
      url: uploadedUrl,
      name: file.name,
      mime: finalMime,
      size: finalBuffer.length,
      ...(createdPhoto ? { photo: createdPhoto, version: nextVersion } : {}),
    });
  } catch (err) {
    console.error("[upload] Dosya yükleme hatası:", err);
    return NextResponse.json(
      { error: "Dosya işlenirken veya yüklenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
