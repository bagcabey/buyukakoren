import { GalleryPhoto } from "./types";

export const GALLERY_CATEGORY_VILLAGE = "Köyümüzden Kareler";
export const GALLERY_CATEGORY_ASSOCIATION = "Dernek Resimleri";
export const GALLERY_CATEGORY_ACTIVITY = "Faaliyet Resimleri";
export const GALLERY_ALBUM_OTHER_ACTIVITY = "Diğer Faaliyet Fotoğrafları";

export const DEFAULT_GALLERY_CATEGORIES = [
  GALLERY_CATEGORY_VILLAGE,
  GALLERY_CATEGORY_ASSOCIATION,
  GALLERY_CATEGORY_ACTIVITY,
];

export function getGalleryCategory(photo: Pick<GalleryPhoto, "album" | "category">): string {
  const explicit = photo.category?.trim();
  if (explicit === "faaliyet") return GALLERY_CATEGORY_ACTIVITY;
  if (explicit === "dernek") return GALLERY_CATEGORY_ASSOCIATION;
  if (explicit === "koy") return GALLERY_CATEGORY_VILLAGE;
  if (explicit) return explicit;

  const album = (photo.album || "").trim();
  if (/^dernek faaliyetleri$/i.test(album)) return GALLERY_CATEGORY_ASSOCIATION;
  if (/^yıldızeli ve çevresi$/i.test(album)) return GALLERY_CATEGORY_VILLAGE;
  if (/^(faaliyet resimleri|diğer faaliyet fotoğrafları)$/i.test(album)) {
    return GALLERY_CATEGORY_ACTIVITY;
  }
  return album || GALLERY_CATEGORY_VILLAGE;
}

/**
 * Görev 3 canlı yüklemelerindeki kategori boşluğunu yalnızca açık kategori
 * yokken düzeltir. Böylece müdürün sonradan yaptığı kategori seçimi korunur.
 */
export function inferUploadedGalleryPlacement(
  photo: Pick<GalleryPhoto, "title" | "album" | "category" | "image_url">
): { category: string; album: string } | null {
  if (photo.category?.trim()) return null;
  if (!/^\/api\/media\//i.test(photo.image_url || "")) return null;

  const title = (photo.title || "").trim();
  const normalizedTitle = title.toLocaleLowerCase("tr-TR");
  if (normalizedTitle === "logo" || normalizedTitle.includes("ilk olağan genel kurul")) {
    return {
      category: GALLERY_CATEGORY_ASSOCIATION,
      album: GALLERY_CATEGORY_ASSOCIATION,
    };
  }

  return {
    category: GALLERY_CATEGORY_ACTIVITY,
    album: GALLERY_ALBUM_OTHER_ACTIVITY,
  };
}

export function isActivityGalleryPhoto(photo: Pick<GalleryPhoto, "album" | "category">): boolean {
  return getGalleryCategory(photo) === GALLERY_CATEGORY_ACTIVITY;
}
