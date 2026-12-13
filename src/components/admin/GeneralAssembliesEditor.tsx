"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, FileText, Plus, Trash2, Upload } from "lucide-react";
import { GeneralAssembly, GeneralAssemblyDocument, GeneralAssemblyMemberLists } from "@/lib/types";

const GROUPS: Array<[keyof GeneralAssemblyMemberLists, string]> = [
  ["yonetim_asil", "Yönetim Kurulu (Asil)"],
  ["yonetim_yedek", "Yönetim Kurulu (Yedek)"],
  ["denetim_asil", "Denetim Kurulu (Asil)"],
  ["denetim_yedek", "Denetim Kurulu (Yedek)"],
];

function blankLists(): GeneralAssemblyMemberLists {
  return { yonetim_asil: [], yonetim_yedek: [], denetim_asil: [], denetim_yedek: [] };
}

function makeAssembly(index: number): GeneralAssembly {
  return {
    id: `assembly-${Date.now()}-${index}`,
    title: `${index + 1}. Olağan Genel Kurul`,
    date: "",
    description: "",
    member_lists: blankLists(),
    documents: [],
    display_order: index + 1,
  };
}

export function GeneralAssembliesEditor({
  initialAssemblies,
  storeVersion,
  uploadFile,
  notify,
  onSaved,
}: {
  initialAssemblies: GeneralAssembly[];
  storeVersion: number;
  uploadFile: (file: File, opts?: { type?: "image" | "doc" }) => Promise<string | null>;
  notify: (message: string, error?: boolean) => void;
  onSaved: (assemblies: GeneralAssembly[], version?: number) => void;
}) {
  const [assemblies, setAssemblies] = useState<GeneralAssembly[]>(initialAssemblies || []);
  const [saving, setSaving] = useState(false);

  function updateAssembly(id: string, patch: Partial<GeneralAssembly>) {
    setAssemblies((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  function updateNames(id: string, key: keyof GeneralAssemblyMemberLists, value: string) {
    const names = value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
    setAssemblies((current) => current.map((item) => item.id === id ? { ...item, member_lists: { ...item.member_lists, [key]: names } } : item));
  }

  function moveAssembly(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= assemblies.length) return;
    const next = [...assemblies];
    [next[index], next[target]] = [next[target], next[index]];
    setAssemblies(next.map((item, itemIndex) => ({ ...item, display_order: itemIndex + 1 })));
  }

  async function addDocuments(id: string, files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.type.includes("pdf") && !file.type.startsWith("image/") && !file.name.toLowerCase().endsWith(".pdf")) {
        notify("Yalnızca fotoğraf veya PDF yükleyebilirsiniz.", true);
        continue;
      }
      const url = await uploadFile(file, { type: "doc" });
      if (!url) continue;
      const document: GeneralAssemblyDocument = {
        id: `assembly-doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url,
        mime_type: file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/*"),
      };
      setAssemblies((current) => current.map((item) => item.id === id ? { ...item, documents: [...item.documents, document] } : item));
    }
  }

  async function save() {
    setSaving(true);
    try {
      const normalized = assemblies.map((item, index) => ({ ...item, display_order: index + 1 }));
      const response = await fetch("/api/assemblies", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ general_assemblies: normalized, expected_version: storeVersion }),
      });
      const json = (await response.json().catch(() => ({}))) as { general_assemblies?: GeneralAssembly[]; version?: number; error?: string };
      if (!response.ok) {
        notify(json.error || "Genel kurul toplantıları kaydedilemedi.", true);
        return;
      }
      const saved = json.general_assemblies || normalized;
      setAssemblies(saved);
      onSaved(saved, json.version);
      notify("Genel kurul toplantıları kaydedildi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 space-y-5 sm:mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4">
        <div><h2 className="text-base font-bold text-[#191919]">Genel Kurul Toplantılarımız</h2><p className="mt-1 text-xs text-[#666560]">Toplantı bilgilerini, seçilen kurulları ve fotoğraf/PDF belgelerini buradan yönetin.</p></div>
        <button type="button" onClick={() => setAssemblies((current) => [...current, makeAssembly(current.length)])} className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-semibold text-white"><Plus className="h-4 w-4" />Toplantı Ekle</button>
      </div>

      {assemblies.length === 0 && <div className="rounded-xl border border-dashed border-[#d8d3c8] bg-white p-8 text-center text-sm text-[#666560]">Henüz toplantı eklenmedi.</div>}
      {assemblies.map((assembly, index) => (
        <article key={assembly.id} className="rounded-xl border border-[#e6e5e0] bg-white p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#e6e5e0] pb-3"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#191919] text-xs font-bold text-white">{index + 1}</span><span className="text-sm font-bold text-[#191919]">Toplantı kaydı</span></div><div className="flex items-center gap-1"><button type="button" onClick={() => moveAssembly(index, -1)} disabled={index === 0} className="rounded border border-[#e6e5e0] p-1.5 disabled:opacity-30" aria-label="Toplantıyı yukarı taşı"><ArrowUp className="h-4 w-4" /></button><button type="button" onClick={() => moveAssembly(index, 1)} disabled={index === assemblies.length - 1} className="rounded border border-[#e6e5e0] p-1.5 disabled:opacity-30" aria-label="Toplantıyı aşağı taşı"><ArrowDown className="h-4 w-4" /></button><button type="button" onClick={() => setAssemblies((current) => current.filter((item) => item.id !== assembly.id))} className="rounded border border-red-200 p-1.5 text-red-700" aria-label="Toplantıyı sil"><Trash2 className="h-4 w-4" /></button></div></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2"><div><label className="text-xs font-semibold text-[#191919]">Toplantı başlığı *</label><input value={assembly.title} onChange={(event) => updateAssembly(assembly.id, { title: event.target.value })} className="mt-1 w-full rounded-lg border border-[#e6e5e0] px-3 py-2 text-sm" /></div><div><label className="text-xs font-semibold text-[#191919]">Tarih</label><input value={assembly.date || ""} onChange={(event) => updateAssembly(assembly.id, { date: event.target.value })} placeholder="13 Aralık 2026" className="mt-1 w-full rounded-lg border border-[#e6e5e0] px-3 py-2 text-sm" /></div></div>
          <div className="mt-3"><label className="text-xs font-semibold text-[#191919]">Açıklama</label><textarea rows={3} value={assembly.description || ""} onChange={(event) => updateAssembly(assembly.id, { description: event.target.value })} className="mt-1 w-full rounded-lg border border-[#e6e5e0] px-3 py-2 text-sm" /></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{GROUPS.map(([key, label]) => <div key={key}><label className="text-xs font-semibold text-[#191919]">{label}</label><textarea rows={4} value={(assembly.member_lists?.[key] || []).join("\n")} onChange={(event) => updateNames(assembly.id, key, event.target.value)} placeholder="Her isim ayrı satırda" className="mt-1 w-full rounded-lg border border-[#e6e5e0] px-3 py-2 text-sm" /></div>)}</div>
          <div className="mt-5 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold text-[#191919]">Belgeler</h4><label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs font-semibold text-[#191919]"><Upload className="h-3.5 w-3.5" />Fotoğraf veya PDF yükle<input type="file" multiple accept="image/*,.pdf,application/pdf" className="hidden" onChange={(event) => { void addDocuments(assembly.id, event.target.files); event.currentTarget.value = ""; }} /></label></div>{assembly.documents.length > 0 && <div className="mt-3 space-y-2">{assembly.documents.map((document) => <div key={document.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs"><span className="inline-flex min-w-0 items-center gap-2 truncate"><FileText className="h-4 w-4 shrink-0 text-red-800" />{document.name}</span><button type="button" onClick={() => updateAssembly(assembly.id, { documents: assembly.documents.filter((item) => item.id !== document.id) })} className="shrink-0 text-red-700 underline">Kaldır</button></div>)}</div>}</div>
        </article>
      ))}

      <button type="button" disabled={saving} onClick={() => void save()} className="rounded-lg bg-[#191919] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Kaydediliyor..." : "Toplantıları Kaydet"}</button>
    </div>
  );
}
