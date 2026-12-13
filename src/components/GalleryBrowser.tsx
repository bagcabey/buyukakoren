"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Images } from "lucide-react";
import {
  getGalleryCategory,
  DEFAULT_GALLERY_CATEGORIES,
  GALLERY_CATEGORY_ACTIVITY,
} from "@/lib/gallery";
import { activityAlbumTitle } from "@/lib/activity";
import { GalleryAlbum, GalleryPhoto, Post } from "@/lib/types";
import { GalleryLightbox } from "./GalleryLightbox";

function activityPhotos(activity: Post): GalleryPhoto[] {
  const album = activityAlbumTitle(activity.title);
  return [
    ...(activity.image_url
      ? [{
          id: `${activity.id}-cover`,
          title: `${activity.title} • Kapak`,
          album,
          category: GALLERY_CATEGORY_ACTIVITY,
          image_url: activity.image_url,
          image_alt: activity.image_alt || activity.title,
          created_at: activity.created_at,
        }]
      : []),
    ...((activity.extra_images || []).map((image, index) => ({
      id: image.id || `${activity.id}-photo-${index}`,
      title: image.title || activity.title,
      album,
      category: GALLERY_CATEGORY_ACTIVITY,
      image_url: image.image_url,
      image_alt: image.title || activity.title,
      description: image.description || null,
      attribution_author: image.author || null,
      attribution_license: image.license || null,
      attribution_url: image.license_url || null,
      source_url: image.source_url || null,
      created_at: activity.created_at,
    })) as GalleryPhoto[]),
  ];
}

export function GalleryBrowser({
  photos,
  activities,
  definedAlbums = [],
  customCategories = [],
}: {
  photos: GalleryPhoto[];
  activities: Post[];
  definedAlbums?: GalleryAlbum[];
  customCategories?: string[];
}) {
  const allPhotos = useMemo(() => {
    const existingActivityPhotos = new Set(
      photos
        .filter((photo) => getGalleryCategory(photo) === GALLERY_CATEGORY_ACTIVITY)
        .map((photo) => photo.image_url)
    );
    const derived = activities
      .flatMap(activityPhotos)
      .filter((photo) => !existingActivityPhotos.has(photo.image_url));
    return [...photos, ...derived];
  }, [photos, activities]);

  const categories = useMemo(() => {
    const extras = [
      ...customCategories,
      ...allPhotos.map((photo) => getGalleryCategory(photo)),
      ...definedAlbums.map((album) => album.category),
    ];
    return [...new Set([...DEFAULT_GALLERY_CATEGORIES, ...extras.filter(Boolean)])];
  }, [allPhotos, customCategories, definedAlbums]);

  const [activeCategory, setActiveCategory] = useState(categories[0] || DEFAULT_GALLERY_CATEGORIES[0]);
  const [activeAlbum, setActiveAlbum] = useState<string | null>(null);
  const categoryPhotos = allPhotos.filter((photo) => getGalleryCategory(photo) === activeCategory);

  const activityAlbums = useMemo(() => {
    if (activeCategory !== GALLERY_CATEGORY_ACTIVITY) return [];
    const byTitle = new Map<string, { title: string; cover_url?: string | null; count: number }>();
    for (const album of definedAlbums.filter((item) => item.category === GALLERY_CATEGORY_ACTIVITY)) {
      const title = activityAlbumTitle(album.title);
      byTitle.set(title, { title, cover_url: album.cover_url, count: 0 });
    }
    for (const photo of categoryPhotos) {
      const title = activityAlbumTitle(photo.album);
      const current = byTitle.get(title) || { title, cover_url: null, count: 0 };
      byTitle.set(title, { ...current, cover_url: current.cover_url || photo.image_url, count: current.count + 1 });
    }
    for (const activity of activities) {
      const title = activityAlbumTitle(activity.title);
      const activityPhotosInGallery = categoryPhotos.filter((photo) => activityAlbumTitle(photo.album) === title);
      const derivedPhotos = activityPhotos(activity);
      const current = byTitle.get(title) || { title, cover_url: null, count: 0 };
      byTitle.set(title, {
        ...current,
        cover_url: current.cover_url || activityPhotosInGallery[0]?.image_url || derivedPhotos[0]?.image_url,
        count: Math.max(current.count, activityPhotosInGallery.length, derivedPhotos.length),
      });
    }
    return [...byTitle.values()].sort((a, b) => a.title.localeCompare(b.title, "tr-TR"));
  }, [activeCategory, activities, categoryPhotos, definedAlbums]);

  useEffect(() => {
    if (activeCategory !== "Tümü" && !categories.includes(activeCategory)) {
      setActiveCategory(categories[0] || DEFAULT_GALLERY_CATEGORIES[0]);
      setActiveAlbum(null);
    }
  }, [activeCategory, categories]);

  const visiblePhotos = activeCategory === GALLERY_CATEGORY_ACTIVITY && activeAlbum
    ? (() => {
        const albumPhotos = categoryPhotos.filter(
          (photo) => activityAlbumTitle(photo.album) === activeAlbum
        );
        const selectedActivity = activities.find(
          (activity) => activityAlbumTitle(activity.title) === activeAlbum
        );
        const derivedPhotos = selectedActivity ? activityPhotos(selectedActivity) : [];
        const byUrl = new Set<string>();
        return [...albumPhotos, ...derivedPhotos].filter((photo) => {
          if (byUrl.has(photo.image_url)) return false;
          byUrl.add(photo.image_url);
          return true;
        });
      })()
    : categoryPhotos;

  function selectCategory(category: string) {
    setActiveCategory(category);
    setActiveAlbum(null);
  }

  return (
    <section className="mt-8">
      <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {[...categories, "Tümü"].map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => selectCategory(category === "Tümü" ? "Tümü" : category)}
            className={`inline-flex min-h-[44px] shrink-0 items-center rounded-lg border px-3 py-2 text-xs font-semibold transition sm:min-h-[36px] ${activeCategory === category ? "border-[#191919] bg-[#191919] text-white" : "border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:text-[#191919]"}`}
          >
            {category}
            <span className="ml-1.5 rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
              {category === "Tümü" ? allPhotos.length : allPhotos.filter((photo) => getGalleryCategory(photo) === category).length}
            </span>
          </button>
        ))}
      </div>

      {activeCategory === GALLERY_CATEGORY_ACTIVITY && !activeAlbum ? (
        activityAlbums.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activityAlbums.map((album) => (
              <button key={album.title} type="button" onClick={() => setActiveAlbum(album.title)} className="group overflow-hidden rounded-xl border border-[#e6e5e0] bg-white text-left transition hover:border-[#cfcec8] hover:shadow-sm">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#f4f3ef]">
                  {album.cover_url ? <img src={album.cover_url} alt={album.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-[#aaa79e]"><Images className="h-10 w-10" /></div>}
                </div>
                <div className="p-4"><h2 className="text-base font-bold text-[#191919]">{album.title}</h2><p className="mt-1 text-xs text-[#666560]">{album.count} fotoğraf • Albümü aç</p></div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-[#d8d3c8] bg-[#fbfbfa] p-10 text-center text-sm text-[#666560]">Henüz faaliyet albümü eklenmedi.</div>
        )
      ) : (
        <div className="mt-8">
          {activeCategory === GALLERY_CATEGORY_ACTIVITY && activeAlbum && (
            <button type="button" onClick={() => setActiveAlbum(null)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#191919] hover:underline"><ArrowLeft className="h-4 w-4" />Tüm faaliyet albümlerine dön</button>
          )}
          <GalleryLightbox photos={activeCategory === "Tümü" ? allPhotos : visiblePhotos} showAlbumTabs={false} />
        </div>
      )}
    </section>
  );
}
