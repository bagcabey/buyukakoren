"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, Trash2, Upload } from "lucide-react";

export interface AdminMediaItem {
  id: string;
  name: string;
  url: string;
  mime_type?: string | null;
}

interface PendingUpload {
  id: string;
  file: File;
  preview_url: string;
  status: "uploading" | "error";
  error?: string;
}

interface AdminMediaUploaderProps {
  value: AdminMediaItem[];
  onChange: (items: AdminMediaItem[]) => void;
  uploadFile: (file: File) => Promise<string | null>;
  accept: string;
  label: string;
  hint?: string;
  multiple?: boolean;
  emptyLabel?: string;
}

function isImage(item: Pick<AdminMediaItem, "mime_type" | "url">): boolean {
  return Boolean(
    item.mime_type?.startsWith("image/") ||
      /\.(avif|gif|jpe?g|png|webp|svg)$/i.test(item.url.split("?")[0])
  );
}

export function AdminMediaUploader({
  value,
  onChange,
  uploadFile,
  accept,
  label,
  hint,
  multiple = false,
  emptyLabel = "Henüz dosya seçilmedi.",
}: AdminMediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<PendingUpload[]>([]);
  const valueRef = useRef<AdminMediaItem[]>(value);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      pendingRef.current.forEach((item) => URL.revokeObjectURL(item.preview_url));
    };
  }, []);

  const progress = useMemo(() => {
    if (pending.length === 0) return 0;
    return Math.round(
      (pending.filter((item) => item.status === "error").length / pending.length) * 100
    );
  }, [pending]);

  async function uploadSelected(files: File[]) {
    const selected = multiple ? files : files.slice(0, 1);
    const queued = selected.map((file, index) => ({
      id: `upload-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      preview_url: URL.createObjectURL(file),
      status: "uploading" as const,
    }));
    setPending((current) => [...current, ...queued]);

    for (const item of queued) {
      try {
        const url = await uploadFile(item.file);
        if (!url) throw new Error("Dosya yüklenemedi.");
        const uploaded: AdminMediaItem = {
          id: `${item.id}-saved`,
          name: item.file.name,
          url,
          mime_type: item.file.type || null,
        };
        onChange(multiple ? [...valueRef.current, uploaded] : [uploaded]);
        valueRef.current = multiple ? [...valueRef.current, uploaded] : [uploaded];
        setPending((current) => current.filter((entry) => entry.id !== item.id));
        URL.revokeObjectURL(item.preview_url);
      } catch (error) {
        setPending((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  status: "error",
                  error: error instanceof Error ? error.message : "Dosya yüklenemedi.",
                }
              : entry
          )
        );
      }
    }
  }

  function removeItem(item: AdminMediaItem) {
    if (!window.confirm(`“${item.name}” dosyasını kaldırmak istediğinize emin misiniz?`)) {
      return;
    }
    onChange(value.filter((entry) => entry.id !== item.id));
  }

  function removePending(item: PendingUpload) {
    URL.revokeObjectURL(item.preview_url);
    setPending((current) => current.filter((entry) => entry.id !== item.id));
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void uploadSelected(Array.from(event.dataTransfer.files));
        }}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragging
            ? "border-[#b5091a] bg-red-50"
            : "border-[#d8d3c8] bg-[#fbfaf7] hover:border-[#b5091a]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#191919]">{label}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#666560]">
              {hint || "Dosyayı buraya sürükleyin veya telefondan seçin."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b5091a] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#8f1423]"
          >
            <Upload className="h-4 w-4" />
            Dosya seç
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(event) => {
            void uploadSelected(Array.from(event.target.files || []));
            event.currentTarget.value = "";
          }}
        />
      </div>

      {pending.length > 0 && (
        <div className="rounded-lg border border-[#e6e5e0] bg-white p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#191919]">Yükleme durumu</span>
            <span className="text-[#666560]">
              {pending.some((item) => item.status === "uploading") ? "Yükleniyor..." : `%${progress}`}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eeeae3]">
            <div
              className={`h-full transition-all ${pending.some((item) => item.status === "uploading") ? "w-2/3 bg-[#d9a441]" : "w-full bg-[#b5091a]"}`}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {pending.map((item) => (
              <div key={item.id} className="relative overflow-hidden rounded-lg border border-[#e6e5e0] bg-[#fbfaf7] p-2">
                {item.file.type.startsWith("image/") ? (
                  <img src={item.preview_url} alt={item.file.name} className="aspect-[4/3] w-full rounded object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded bg-[#f4f0ea] text-[#a51d2d]"><FileText className="h-7 w-7" /></div>
                )}
                <p className="mt-1 truncate text-[11px] font-medium text-[#191919]">{item.file.name}</p>
                <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                  {item.status === "uploading" ? <span className="inline-flex items-center gap-1 text-[#666560]"><Loader2 className="h-3 w-3 animate-spin" />Yükleniyor</span> : <span className="inline-flex items-center gap-1 text-red-700"><CheckCircle2 className="h-3 w-3" />{item.error}</span>}
                  <button type="button" onClick={() => removePending(item)} className="text-red-700 underline">Kaldır</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {value.length === 0 && pending.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[#e6e5e0] px-3 py-2 text-xs text-[#77756e]">{emptyLabel}</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {value.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-lg border border-[#e6e5e0] bg-white p-2">
              {isImage(item) ? <img src={item.url} alt={item.name} className="aspect-[4/3] w-full rounded object-contain bg-[#f4f0ea]" /> : <div className="flex aspect-[4/3] items-center justify-center rounded bg-[#f4f0ea] text-[#a51d2d]"><FileText className="h-7 w-7" /></div>}
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-semibold text-[#191919]" title={item.name}>{item.name}</span>
                <button type="button" onClick={() => removeItem(item)} className="shrink-0 rounded p-1 text-red-700 hover:bg-red-50" aria-label={`${item.name} dosyasını kaldır`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
