"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import { GalleryPhoto } from "@/lib/types";

interface GalleryImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (photo: GalleryPhoto) => void;
  photos: GalleryPhoto[];
  selectedImageUrl?: string;
  onPhotoUploaded?: () => Promise<void> | void;
  defaultAlbum?: string;
}

export function GalleryImagePickerModal({
  isOpen,
  onClose,
  onSelect,
  photos,
  selectedImageUrl,
  onPhotoUploaded,
  defaultAlbum = "Köyümüzden Kareler",
}: GalleryImagePickerModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAlbum, setSelectedAlbum] = useState("Tümü");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setUploadError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen && !isUploading) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isUploading, onClose]);

  const albums = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => {
      if (p.album) set.add(p.album);
    });
    return ["Tümü", ...Array.from(set)];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("tr-TR");
    return photos.filter((p) => {
      const matchAlbum = selectedAlbum === "Tümü" || p.album === selectedAlbum;
      if (!matchAlbum) return false;
      if (!term) return true;
      const titleMatch = (p.title || "").toLocaleLowerCase("tr-TR").includes(term);
      const descMatch = (p.description || "").toLocaleLowerCase("tr-TR").includes(term);
      const albumMatch = (p.album || "").toLocaleLowerCase("tr-TR").includes(term);
      const yearMatch = (p.taken_year || "").includes(term);
      return titleMatch || descMatch || albumMatch || yearMatch;
    });
  }, [photos, searchTerm, selectedAlbum]);

  async function handleDirectFileUpload(file: File | null | undefined) {
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const cleanTitle =
        file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[_-]+/g, " ")
          .split(" ")
          .filter(Boolean)
          .map(
            (w) =>
              w.charAt(0).toLocaleUpperCase("tr-TR") +
              w.slice(1).toLocaleLowerCase("tr-TR")
          )
          .join(" ") || "Yeni Yüklenen Görsel";

      const targetAlbum =
        selectedAlbum !== "Tümü" ? selectedAlbum : defaultAlbum;

      const fd = new FormData();
      fd.append("file", file);
      fd.append("addToGallery", "1");
      fd.append("title", cleanTitle);
      fd.append("album", targetAlbum);
      fd.append("year", String(new Date().getFullYear()));

      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const upJson = (await upRes.json().catch(() => ({}))) as {
        url?: string;
        photo?: GalleryPhoto;
        error?: string;
      };
      if (!upRes.ok || !upJson.url) {
        throw new Error(upJson.error || "Fotoğraf sunucuya yüklenemedi.");
      }

      let createdPhoto: GalleryPhoto = upJson.photo || {
        id: `up-${Date.now()}`,
        title: cleanTitle,
        album: targetAlbum,
        image_url: upJson.url,
        image_alt: cleanTitle,
        taken_year: String(new Date().getFullYear()),
        created_at: new Date().toISOString(),
      };

      // Fallback if upload didn't return photo object directly
      if (!upJson.photo) {
        const galRes = await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: cleanTitle,
            album: targetAlbum,
            image_url: upJson.url,
            image_alt: cleanTitle,
            taken_year: String(new Date().getFullYear()),
          }),
        });
        if (galRes.ok) {
          const galJson = (await galRes.json().catch(() => ({}))) as {
            photo?: GalleryPhoto;
          };
          if (galJson.photo) {
            createdPhoto = galJson.photo;
          }
        }
      }

      if (onPhotoUploaded) {
        await onPhotoUploaded();
      }

      onSelect(createdPhoto);
      onClose();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Görsel yüklenirken hata oluştu."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isUploading) onClose();
        }}
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-picker-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-[#e6e5e0] bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#e6e5e0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#b5091a]/10 text-[#b5091a]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 id="gallery-picker-title" className="text-base font-bold text-[#191919]">
                Fotoğraf Yükle veya Galeriden Seç
              </h2>
              <p className="text-xs text-[#666560]">
                Bilgisayarınızdan/telefonunuzdan tek tıkla yeni fotoğraf yükleyin veya mevcut {photos.length} fotoğraftan seçin
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isUploading}
            onClick={onClose}
            className="rounded-lg border border-[#e6e5e0] p-1.5 text-[#666560] transition hover:bg-[#f4f3ef] hover:text-[#191919]"
            title="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Direct 1-Click Upload Dropzone Banner */}
        <div className="border-b border-[#e6e5e0] bg-gradient-to-r from-[#fff8f8] via-white to-[#fbfbfa] px-5 py-3.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleDirectFileUpload(f);
            }}
            onClick={() => {
              if (!isUploading) fileInputRef.current?.click();
            }}
            className={`flex cursor-pointer flex-col items-center justify-between gap-3 rounded-xl border-2 border-dashed px-4 py-3 transition sm:flex-row ${
              isDragging
                ? "border-[#b5091a] bg-red-50/60"
                : "border-[#d8d3c8] bg-white hover:border-[#191919] hover:bg-[#faf9f7]"
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b5091a] text-white shadow-xs">
                {isUploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-[#191919] sm:text-sm">
                  {isUploading
                    ? "Fotoğraf yükleniyor ve sayfaya yerleştiriliyor..."
                    : "+ Bilgisayardan veya Telefondan Yeni Fotoğraf Yükle (Tek Tıkla)"}
                </p>
                <p className="text-[11px] text-[#666560]">
                  Seçtiğiniz fotoğraf otomatik olarak yüklenir, galeriye kaydedilir ve anında bu alana uygulanır.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-semibold text-white shadow-xs">
              <Plus className="h-3.5 w-3.5" />
              {isUploading ? "Yükleniyor..." : "Dosya Seç & Uygula"}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleDirectFileUpload(f);
              }}
            />
          </div>
          {uploadError && (
            <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
              {uploadError}
            </p>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="border-b border-[#e6e5e0] bg-[#fbfbfa] p-4 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#888780]" />
              <input
                type="text"
                placeholder="Görsel adı, albüm veya yıl ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-[#e6e5e0] bg-white py-2 pr-3 pl-9 text-xs focus:border-[#191919] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-2.5 text-xs text-[#888780] hover:text-[#191919]"
                >
                  Temizle
                </button>
              )}
            </div>
            <span className="text-xs text-[#666560]">
              {filteredPhotos.length} fotoğraf bulundu
            </span>
          </div>

          {/* Album Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {albums.map((alb) => (
              <button
                key={alb}
                type="button"
                onClick={() => setSelectedAlbum(alb)}
                className={`whitespace-nowrap rounded-md px-3 py-1 font-medium transition ${
                  selectedAlbum === alb
                    ? "bg-[#191919] text-white"
                    : "border border-[#e6e5e0] bg-white text-[#666560] hover:bg-[#f4f3ef] hover:text-[#191919]"
                }`}
              >
                {alb}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Grid Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {filteredPhotos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-[#666560]">
              <ImageIcon className="h-10 w-10 text-[#dcdbd5]" />
              <p className="mt-3 text-sm font-semibold text-[#191919]">
                Eşleşen fotoğraf bulunamadı
              </p>
              <p className="mt-1 text-xs text-[#666560]">
                Yukarıdaki &quot;Yeni Fotoğraf Yükle&quot; alanına tıklayarak bilgisayarınızdan yeni görsel yükleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
              {filteredPhotos.map((photo) => {
                const isSelected = selectedImageUrl === photo.image_url;
                return (
                  <div
                    key={photo.id}
                    onClick={() => {
                      onSelect(photo);
                      onClose();
                    }}
                    className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-all hover:shadow-md ${
                      isSelected
                        ? "border-[#b5091a] ring-2 ring-[#b5091a]"
                        : "border-[#e6e5e0] bg-[#fbfbfa] hover:border-[#191919]"
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f4f3ef]">
                      <img
                        src={photo.image_url}
                        alt={photo.image_alt || photo.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {isSelected && (
                        <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#b5091a] text-white shadow-md">
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                        {photo.album}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-1 flex-col justify-between p-2.5">
                      <div>
                        <p className="line-clamp-1 text-xs font-semibold text-[#191919]">
                          {photo.title}
                        </p>
                        {photo.taken_year && (
                          <p className="mt-0.5 text-[11px] text-[#666560]">
                            Yıl: {photo.taken_year}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`mt-2 w-full rounded-md py-1 text-center text-[11px] font-medium transition ${
                          isSelected
                            ? "bg-[#b5091a] text-white"
                            : "border border-[#e6e5e0] bg-white text-[#191919] group-hover:bg-[#191919] group-hover:text-white"
                        }`}
                      >
                        {isSelected ? "Seçili Görsel" : "Bu Görseli Seç"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-[#e6e5e0] bg-[#fbfbfa] px-5 py-3">
          <p className="text-xs text-[#666560]">
            Bir fotoğrafa tıklayarak veya yeni dosya yükleyerek anında uygulayabilirsiniz.
          </p>
          <button
            type="button"
            disabled={isUploading}
            onClick={onClose}
            className="rounded-lg border border-[#e6e5e0] bg-white px-4 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#f4f3ef]"
          >
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  );
}
