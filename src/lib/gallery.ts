import { GalleryPhoto } from "./types";

export const GALLERY_CATEGORY_VILLAGE = "Köyümüzden Kareler";
export const GALLERY_CATEGORY_ASSOCIATION = "Dernek Resimleri";
export const GALLERY_CATEGORY_ACTIVITY = "Faaliyet Resimleri";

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
  if (/^faaliyet resimleri$/i.test(album)) return GALLERY_CATEGORY_ACTIVITY;
  return album || GALLERY_CATEGORY_VILLAGE;
}

export function isActivityGalleryPhoto(photo: Pick<GalleryPhoto, "album" | "category">): boolean {
  return getGalleryCategory(photo) === GALLERY_CATEGORY_ACTIVITY;
}
