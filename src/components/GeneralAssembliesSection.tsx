"use client";

import { useState } from "react";
import { FileText, Maximize2, X } from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/sanitize";
import { GeneralAssembly, GeneralAssemblyDocument } from "@/lib/types";

const MEMBER_GROUPS = [
  ["yonetim_asil", "Yönetim Kurulu (Asil)"],
  ["yonetim_yedek", "Yönetim Kurulu (Yedek)"],
  ["denetim_asil", "Denetim Kurulu (Asil)"],
  ["denetim_yedek", "Denetim Kurulu (Yedek)"],
] as const;

function isPdf(document: GeneralAssemblyDocument): boolean {
  return Boolean(
    document.mime_type?.toLowerCase().includes("pdf") ||
      document.url.toLowerCase().split("?")[0].endsWith(".pdf")
  );
}

export function GeneralAssembliesSection({
  assemblies,
}: {
  assemblies: GeneralAssembly[];
}) {
  const [selectedImage, setSelectedImage] = useState<GeneralAssemblyDocument | null>(null);
  const ordered = [...assemblies].sort(
    (a, b) => (a.display_order ?? 99) - (b.display_order ?? 99)
  );

  return (
    <section className="mt-10 rounded-2xl border border-[#e6e5e0] bg-white p-6 sm:p-8">
      <p className="text-xs font-semibold tracking-wider text-red-800 uppercase">
        Dernek Arşivi
      </p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#191919]">
        Genel Kurul Toplantılarımız
      </h2>
      {ordered.length === 0 ? (
        <p className="mt-3 text-sm text-[#666560]">
          Genel kurul toplantı kayıtları yakında burada paylaşılacaktır.
        </p>
      ) : (
        <div className="mt-6 space-y-8">
          {ordered.map((assembly) => (
            <article key={assembly.id} className="border-t border-[#e6e5e0] pt-6 first:border-t-0 first:pt-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#191919] sm:text-xl">
                    {assembly.title}
                  </h3>
                  {assembly.date && <p className="mt-1 text-sm font-medium text-[#666560]">{assembly.date}</p>}
                </div>
              </div>
              {assembly.description && (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#44433f]">
                  {assembly.description}
                </p>
              )}

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {MEMBER_GROUPS.map(([key, label]) => {
                  const names = assembly.member_lists?.[key] || [];
                  return (
                    <div key={key} className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4">
                      <h4 className="text-xs font-bold text-[#191919]">{label}</h4>
                      {names.length > 0 ? (
                        <ul className="mt-2 space-y-1 text-sm text-[#55534d]">
                          {names.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs text-[#8a8882]">İsim listesi eklenmedi.</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {assembly.documents?.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-bold text-[#191919]">Belgeler</h4>
                  <div className="mt-3 space-y-4">
                    {assembly.documents.map((document) => {
                      const safeUrl = sanitizeSafeUrl(document.url);
                      if (!safeUrl) return null;
                      return isPdf(document) ? (
                        <div key={document.id} className="overflow-hidden rounded-xl border border-[#e6e5e0] bg-[#fbfbfa]">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e5e0] px-4 py-3">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#191919]"><FileText className="h-4 w-4 text-red-800" />{document.name}</span>
                            <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-red-800 underline">Yeni sekmede aç</a>
                          </div>
                          <iframe title={document.name} src={safeUrl} className="h-[520px] w-full bg-white" />
                        </div>
                      ) : (
                        <figure key={document.id} className="overflow-hidden rounded-xl border border-[#e6e5e0] bg-[#fbfbfa]">
                          <button type="button" onClick={() => setSelectedImage(document)} className="group block w-full cursor-zoom-in bg-[#f4f3ef] p-2 text-left">
                            <img src={safeUrl} alt={document.name} className="mx-auto max-h-[620px] w-full object-contain transition group-hover:opacity-90" />
                            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#55534d]"><Maximize2 className="h-3.5 w-3.5" />{document.name} • Büyüt</span>
                          </button>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6" onClick={() => setSelectedImage(null)}>
          <div className="relative flex max-h-[96vh] w-full max-w-6xl items-center justify-center rounded-xl bg-black p-2" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setSelectedImage(null)} className="absolute right-2 top-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white" aria-label="Belgeyi kapat"><X className="h-5 w-5" /></button>
            <img src={sanitizeSafeUrl(selectedImage.url) || selectedImage.url} alt={selectedImage.name} className="max-h-[92vh] max-w-full object-contain" />
          </div>
        </div>
      )}
    </section>
  );
}
