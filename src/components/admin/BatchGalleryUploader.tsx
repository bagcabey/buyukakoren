"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string;
  status: "idle" | "uploading" | "success" | "error";
  errorMsg?: string;
}

interface BatchGalleryUploaderProps {
  category: string;
  album: string;
  year: string;
  author: string;
  license: string;
  expectedVersion?: number;
  onUploadComplete: () => Promise<void>;
  notify: (msg: string, err?: boolean) => void;
}

export function BatchGalleryUploader({
  category,
  album,
  year,
  author,
  license,
  onUploadComplete,
  notify,
}: BatchGalleryUploaderProps) {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queueRef = useRef<QueuedFile[]>([]);
  queueRef.current = queue;

  useEffect(() => {
    return () => {
      queueRef.current.forEach((q) => URL.revokeObjectURL(q.previewUrl));
    };
  }, []);

  async function processItemsImmediately(itemsToProcess: QueuedFile[]) {
    if (itemsToProcess.length === 0) return;

    setIsProcessing(true);
    let successCounter = 0;

    for (const item of itemsToProcess) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "uploading", errorMsg: undefined } : q))
      );

      try {
        const cleanTitle =
          item.file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[_-]+/g, " ")
            .split(" ")
            .filter(Boolean)
            .map(
              (w) =>
                w.charAt(0).toLocaleUpperCase("tr-TR") +
                w.slice(1).toLocaleLowerCase("tr-TR")
            )
            .join(" ") || "Köy Fotoğrafı";

        const fd = new FormData();
        fd.append("file", item.file);
        fd.append("addToGallery", "1");
        fd.append("title", cleanTitle);
        fd.append("album", album || "Köyümüzden Kareler");
        fd.append("category", category || "Köyümüzden Kareler");
        fd.append("year", year || "2026");
        if (author) fd.append("author", author);
        if (license) fd.append("license", license);

        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upJson = (await upRes.json().catch(() => ({}))) as {
          url?: string;
          photo?: unknown;
          error?: string;
        };
        if (!upRes.ok || !upJson.url) {
          throw new Error(upJson.error || "Görsel sunucuya yüklenemedi.");
        }
        const uploadedUrl = upJson.url;

        // If backend didn't auto-create gallery record yet, create it
        if (!upJson.photo) {
          const galRes = await fetch("/api/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: cleanTitle,
              album: album || "Köyümüzden Kareler",
              category: category || "Köyümüzden Kareler",
              image_url: uploadedUrl,
              image_alt: cleanTitle,
              taken_year: year || "2026",
              attribution_author: author || "",
              attribution_license: license || "",
            }),
          });

          if (!galRes.ok) {
            const errJson = (await galRes.json().catch(() => ({}))) as { error?: string };
            throw new Error(errJson.error || "Galeri kaydı oluşturulamadı.");
          }
        }

        successCounter += 1;
        setUploadedCount((prev) => prev + 1);

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: "success" } : q
          )
        );
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Yükleme hatası";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: "error", errorMsg } : q
          )
        );
      }
    }

    setIsProcessing(false);
    if (successCounter > 0) {
      await onUploadComplete();
      notify(`${successCounter} fotoğraf otomatik olarak yüklendi ve "${album}" albümüne kaydedildi!`);
    }
  }

  function handleAddFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const newItems: QueuedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      newItems.push({
        id: `file-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: "idle",
      });
    }

    if (newItems.length > 0) {
      setQueue((prev) => [...prev, ...newItems]);
      // Start uploading immediately in 1 step!
      void processItemsImmediately(newItems);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    handleAddFiles(e.dataTransfer.files);
  }

  function handleRemoveFromQueue(id: string) {
    setQueue((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }

  function clearCompleted() {
    setQueue((prev) => {
      const remaining = prev.filter((item) => item.status !== "success");
      const completed = prev.filter((item) => item.status === "success");
      completed.forEach((c) => URL.revokeObjectURL(c.previewUrl));
      return remaining;
    });
    setUploadedCount(0);
  }

  async function handleStartBatchUpload() {
    const pending = queue.filter((q) => q.status === "error" || q.status === "idle");
    if (pending.length === 0) return;
    await processItemsImmediately(pending);
  }

  async function retryFailed() {
    await handleStartBatchUpload();
  }

  const failedCount = queue.filter(
    (q) => q.status === "error" || q.status === "idle"
  ).length;
  const completedCount = queue.filter((q) => q.status === "success").length;
  const totalCount = queue.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
            Tek Adımda Otomatik Yükleme
          </span>
          <h3 className="mt-1 text-sm font-semibold text-[#191919]">
            Hızlı Fotoğraf Yükleyici ({album})
          </h3>
          <p className="text-xs text-[#666560]">
            Fotoğrafları seçtiğiniz anda otomatik olarak yüklenir ve anında sitede yayınlanır (ikinci kez kaydetmeye gerek yoktur).
          </p>
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={clearCompleted}
            className="shrink-0 text-xs font-medium text-[#666560] hover:text-[#191919] underline"
          >
            Listeyi Temizle ({completedCount})
          </button>
        )}
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
          isDragging
            ? "border-[#b5091a] bg-red-50/50"
            : "border-[#d8d7d1] bg-white hover:border-[#191919] hover:bg-[#faf9f7]"
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#b5091a] text-white shadow-sm">
          {isProcessing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Upload className="h-6 w-6" />
          )}
        </div>
        <p className="mt-2.5 text-xs font-bold text-[#191919] sm:text-sm">
          {isProcessing
            ? "Fotoğraflar yükleniyor ve galeriye kaydediliyor..."
            : "Fotoğrafları Seçmek İçin Tıklayın veya Buraya Sürükleyin"}
        </p>
        <p className="mt-1 text-[11px] text-[#666560]">
          Tek veya çoklu fotoğraf seçebilirsiniz • Seçilen fotoğraflar otomatik olarak &quot;{album}&quot; albümüne eklenir
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleAddFiles(e.target.files);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
      </div>

      {/* Queue List */}
      {queue.length > 0 && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#191919]">
              Yükleme Durumu ({completedCount} / {queue.length} Tamamlandı)
            </span>
            <span className="font-mono text-[#666560]">%{progressPercent}</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6e5e0]">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Queue Item Cards */}
          <div className="grid max-h-[340px] grid-cols-2 gap-2.5 overflow-y-auto p-1 sm:grid-cols-3">
            {queue.map((item) => (
              <div
                key={item.id}
                className="relative flex flex-col overflow-hidden rounded-lg border border-[#e6e5e0] bg-white p-2"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded bg-stone-100">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-cover"
                  />
                  {item.status === "uploading" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 text-white">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="mt-1 text-[10px] font-medium">Yükleniyor...</span>
                    </div>
                  )}
                  {item.status === "success" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-900/60 text-white">
                      <CheckCircle2 className="h-6 w-6 text-white" />
                      <span className="mt-0.5 text-[10px] font-semibold">Yayında</span>
                    </div>
                  )}
                  {item.status === "error" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/75 p-1 text-center text-white">
                      <AlertCircle className="h-5 w-5 text-white" />
                      <span className="mt-0.5 line-clamp-2 text-[9px]">
                        {item.errorMsg || "Hata"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex flex-1 items-start justify-between gap-1 text-[11px]">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#191919]" title={item.file.name}>
                      {item.file.name}
                    </p>
                    <p className="text-[10px] text-[#666560]">
                      {(item.file.size / 1024).toFixed(0)} KB •{" "}
                      {item.status === "success"
                        ? "Kaydedildi"
                        : item.status === "uploading"
                        ? "Yükleniyor"
                        : item.status === "error"
                        ? "Başarısız"
                        : "Bekliyor"}
                    </p>
                  </div>
                  {item.status !== "uploading" && (
                    <button
                      type="button"
                      onClick={() => handleRemoveFromQueue(item.id)}
                      className="rounded p-1 text-[#666560] hover:bg-stone-100 hover:text-red-600"
                      title="Listeden Kaldır"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {failedCount > 0 && !isProcessing && (
            <button
              type="button"
              onClick={retryFailed}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#191919] py-2.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
            >
              <RotateCcw className="h-4 w-4" />
              Başarısız Olan {failedCount} Fotoğrafı Tekrar Dene
            </button>
          )}
        </div>
      )}
    </div>
  );
}
