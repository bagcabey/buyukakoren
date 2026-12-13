"use client";

import { useState } from "react";
import { renderSafeRichText, sanitizeSafeUrl } from "@/lib/sanitize";
import { ContactForm } from "./ContactForm";
import { CopyIbanButton } from "./CopyIbanButton";
import { GalleryLightbox } from "./GalleryLightbox";
import { SmartImage } from "./SmartImage";
import { ShareButtons } from "./ShareButtons";
import { condolenceShareTitle } from "@/lib/condolence";
import {
  formatDateTR,
  getCategoryLabel,
  isValidTurkishIban,
  STATUS_LABELS,
} from "@/lib/format";
import { GalleryPhoto, PageBlock, PageConfig, Post, StoreData } from "@/lib/types";
import { BoardGroup } from "@/lib/types";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar,
  Camera,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  HeartHandshake,
  Landmark,
  Layers,
  Mail,
  MapPin,
  MessageSquarePlus,
  Palette,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

interface HeroTheme {
  sectionPill: string;
  pillClass: string;
  containerClass: string;
  chipBorder: string;
  primaryBtnClass: string;
  secondaryBtnClass: string;
}

const HERO_THEMES: Record<string, HeroTheme> = {
  "/": {
    sectionPill: "Ana Sayfa • Resmî Portal",
    pillClass: "bg-[#b5091a] text-white",
    containerClass:
      "border-[#e6dfd5] border-t-4 border-t-[#b5091a] bg-gradient-to-br from-[#fffaf8] via-white to-[#f6f2ea]",
    chipBorder: "border-[#e5ddd2]",
    primaryBtnClass: "bg-[#b5091a] text-white hover:bg-[#991b1b]",
    secondaryBtnClass:
      "border border-[#d8d3c8] bg-white text-[#191919] hover:bg-[#f7f4ee]",
  },
  "/koyumuz": {
    sectionPill: "Bölüm • Köyümüz & Tarihçe",
    pillClass: "bg-emerald-800 text-white",
    containerClass:
      "border-emerald-200/90 border-l-4 border-l-emerald-700 bg-gradient-to-br from-[#f2fbf6] via-white to-[#eaf6ef]",
    chipBorder: "border-emerald-200",
    primaryBtnClass: "bg-emerald-800 text-white hover:bg-emerald-900",
    secondaryBtnClass:
      "border border-emerald-200 bg-white text-emerald-950 hover:bg-emerald-50",
  },
  "/dernek": {
    sectionPill: "Bölüm • Derneğimiz & Yönetim",
    pillClass: "bg-[#991b1b] text-white",
    containerClass:
      "border-red-200/90 border-l-4 border-l-[#991b1b] bg-gradient-to-br from-[#fdf5f5] via-white to-[#faecec]",
    chipBorder: "border-red-200",
    primaryBtnClass: "bg-[#991b1b] text-white hover:bg-[#7f1d1d]",
    secondaryBtnClass:
      "border border-red-200 bg-white text-[#191919] hover:bg-red-50/60",
  },
  "/duyurular": {
    sectionPill: "Bölüm • Duyuru & Haberler",
    pillClass: "bg-[#b5091a] text-white",
    containerClass:
      "border-red-200/80 border-l-4 border-l-[#b5091a] bg-gradient-to-r from-[#fdf5f5] via-white to-[#faf8f5]",
    chipBorder: "border-red-200",
    primaryBtnClass: "bg-[#b5091a] text-white hover:bg-[#991b1b]",
    secondaryBtnClass:
      "border border-red-200 bg-white text-[#191919] hover:bg-red-50",
  },
  "/taziye": {
    sectionPill: "Bölüm • Taziye & Vefat İlanları",
    pillClass: "bg-stone-800 text-white",
    containerClass:
      "border-stone-300/80 border-l-4 border-l-stone-700 bg-gradient-to-r from-stone-100/80 via-white to-[#faf9f7]",
    chipBorder: "border-stone-300",
    primaryBtnClass: "bg-stone-800 text-white hover:bg-stone-900",
    secondaryBtnClass:
      "border border-stone-300 bg-white text-stone-900 hover:bg-stone-100",
  },
  "/faaliyetler": {
    sectionPill: "Bölüm • Faaliyet Raporları",
    pillClass: "bg-indigo-700 text-white",
    containerClass:
      "border-indigo-200/80 border-l-4 border-l-indigo-700 bg-gradient-to-r from-indigo-50/70 via-white to-[#f8f9fc]",
    chipBorder: "border-indigo-200",
    primaryBtnClass: "bg-indigo-700 text-white hover:bg-indigo-800",
    secondaryBtnClass:
      "border border-indigo-200 bg-white text-indigo-950 hover:bg-indigo-50",
  },
  "/galeri": {
    sectionPill: "Bölüm • Fotoğraf Galerisi",
    pillClass: "bg-teal-800 text-white",
    containerClass:
      "border-teal-200/80 border-l-4 border-l-teal-700 bg-gradient-to-r from-teal-50/70 via-white to-[#f7fbfa]",
    chipBorder: "border-teal-200",
    primaryBtnClass: "bg-teal-800 text-white hover:bg-teal-900",
    secondaryBtnClass:
      "border border-teal-200 bg-white text-teal-950 hover:bg-teal-50",
  },
  "/bagis": {
    sectionPill: "Bölüm • Bağış & Üyelik Aidatı",
    pillClass: "bg-amber-700 text-white",
    containerClass:
      "border-amber-200/90 border-l-4 border-l-amber-600 bg-gradient-to-br from-[#fefaf0] via-white to-[#fbf3df]",
    chipBorder: "border-amber-200",
    primaryBtnClass: "bg-amber-700 text-white hover:bg-amber-800",
    secondaryBtnClass:
      "border border-amber-200 bg-white text-amber-950 hover:bg-amber-50",
  },
  "/iletisim": {
    sectionPill: "Bölüm • İletişim & Konum",
    pillClass: "bg-sky-800 text-white",
    containerClass:
      "border-sky-200/90 border-l-4 border-l-sky-700 bg-gradient-to-br from-[#f1f8fe] via-white to-[#e8f3fc]",
    chipBorder: "border-sky-200",
    primaryBtnClass: "bg-sky-800 text-white hover:bg-sky-900",
    secondaryBtnClass:
      "border border-sky-200 bg-white text-sky-950 hover:bg-sky-50",
  },
};

function getHeroTheme(pageSlug: string, pageTitle: string): HeroTheme {
  return (
    HERO_THEMES[pageSlug] || {
      sectionPill: `Bölüm • ${pageTitle}`,
      pillClass: "bg-[#191919] text-white",
      containerClass:
        "border-[#e6e5e0] border-l-4 border-l-[#191919] bg-gradient-to-br from-[#fbfbfa] via-white to-[#f4f3ef]",
      chipBorder: "border-[#e6e5e0]",
      primaryBtnClass: "bg-[#191919] text-white hover:bg-[#333333]",
      secondaryBtnClass:
        "border border-[#d8d6cf] bg-white text-[#191919] hover:bg-[#f4f3ef]",
    }
  );
}

export interface PageBlockVisualStyle {
  fontFamily?: "sans" | "serif" | "mono";
  titleSize?: "sm" | "md" | "lg" | "xl";
  bodySize?: "sm" | "md" | "lg";
  textAlign?: "left" | "center" | "right";
  textColor?: string;
  backgroundColor?: string;
  accentColor?: string;
  padding?: "compact" | "normal" | "spacious";
  borderRadius?: "none" | "md" | "2xl";
}

export function extractBlockStyle(block: PageBlock): PageBlockVisualStyle {
  const bAny = block as unknown as { style?: PageBlockVisualStyle };
  const fromData =
    block.data && typeof block.data._style === "object" && block.data._style !== null
      ? (block.data._style as PageBlockVisualStyle)
      : {};
  return { ...(fromData || {}), ...(bAny.style || {}) };
}

function getFontClass(fontFamily?: string): string {
  if (fontFamily === "serif") return "font-serif";
  if (fontFamily === "mono") return "font-mono";
  return "font-sans";
}

function getAlignClass(textAlign?: string): string {
  if (textAlign === "center") return "text-center";
  if (textAlign === "right") return "text-right";
  return "text-left";
}

function getTitleSizeClass(size?: string, isHero = false): string {
  if (size === "sm") return isHero ? "text-xl sm:text-2xl" : "text-lg sm:text-xl";
  if (size === "lg") return isHero ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl";
  if (size === "xl") return isHero ? "text-4xl sm:text-6xl" : "text-3xl sm:text-4xl";
  return isHero
    ? "text-2xl sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]"
    : "text-xl sm:text-2xl";
}

function getBodySizeClass(size?: string): string {
  if (size === "sm") return "text-xs sm:text-sm";
  if (size === "lg") return "text-base sm:text-lg";
  return "text-sm sm:text-base";
}

export const BLOCK_TYPE_LABELS: Record<string, string> = {
  hero: "Üst Karşılama Manşeti",
  rich_text: "Zengin Metin & Açıklama",
  image: "Tekil Büyük Fotoğraf",
  image_text: "Fotoğraf + Metin Yan Yana",
  card_grid: "Fotoğraflı Kart Izgarası",
  custom_tabs: "Özel Sekmeli Bilgi Alanı",
  condolence_list: "Taziye & Vefat İlanları Alanı",
  stats: "Rakamlar & İstatistik Şeridi",
  timeline: "Tarihçe & Nüfus Çizelgesi",
  gallery_preview: "Fotoğraf Galerisi Vitrini",
  latest_posts: "Duyuru & Haber Listesi",
  cta: "Çağrı & Yönlendirme Kutusu",
  faq: "Sıkça Sorulan Sorular",
  iban_card: "Dernek IBAN & Bağış Kartı",
  board_members: "Yönetim Kurulu Listesi",
  general_assemblies: "Genel Kurul Toplantıları",
  contact_card: "İletişim Bilgileri & Form",
  map: "Konum Haritası",
};

export interface VisualEditorCallbacks {
  selectedBlockId?: string | null;
  onSelectBlock: (blockId: string, tab?: "content" | "style" | "settings") => void;
  onMoveBlock: (index: number, dir: -1 | 1) => void;
  onDuplicateBlock: (block: PageBlock) => void;
  onDeleteBlock: (blockId: string) => void;
  onToggleVisible: (blockId: string) => void;
  onInsertBlockAt: (orderIndex: number) => void;
  onOpenImagePicker: (
    blockId: string,
    fieldKey: string,
    cardIndex?: number
  ) => void;
  onInlineTextChange: (blockId: string, fieldKey: string, nextValue: string) => void;
}

interface PageBlocksRendererProps {
  page: PageConfig;
  storeData: StoreData;
  isDonatePage?: boolean;
  editable?: boolean;
  editorCallbacks?: VisualEditorCallbacks;
}

function asString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function asNumber(val: unknown, fallback: number): number {
  return typeof val === "number" && !Number.isNaN(val) ? val : fallback;
}

function asArray<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asStringArray(val: unknown): string[] {
  return Array.isArray(val)
    ? val.filter((x): x is string => typeof x === "string")
    : [];
}

export function PageBlocksRenderer({
  page,
  storeData,
  isDonatePage = false,
  editable = false,
  editorCallbacks,
}: PageBlocksRendererProps) {
  const orderedBlocks = [...(page.blocks || [])]
    .filter((b) => (editable ? true : b.visible !== false))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const { site_settings: settings, board_members: boardMembers } = storeData;

  return (
    <div className="space-y-10 sm:space-y-14">
      {editable && editorCallbacks && orderedBlocks.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-[#d8d3c8] bg-[#fbfbfa] p-10 text-center">
          <p className="text-sm font-semibold text-[#191919]">
            Bu sayfada henüz bir bölüm bulunmuyor.
          </p>
          <p className="mt-1 text-xs text-[#666560]">
            Aşağıdaki butona tıklayarak sayfanıza yeni bir başlık, fotoğraf, taziye alanı veya özel sekme ekleyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => editorCallbacks.onInsertBlockAt(1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#b5091a] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#991b1b]"
          >
            <Plus className="h-4 w-4" />
            + İlk Bölümü / Sekmeyi Ekle
          </button>
        </div>
      )}

      {orderedBlocks.map((block, idx) => {
        const isSelected =
          editable && editorCallbacks?.selectedBlockId === block.id;
        const isHidden = block.visible === false;
        const bType = block.type as string;
        const blockLabel = BLOCK_TYPE_LABELS[bType] || bType;
        const hasPrimaryImage =
          bType === "hero" || bType === "image" || bType === "image_text";

        const renderedSection = (
          <BlockSection
            block={block}
            pageSlug={page.slug}
            pageTitle={page.title}
            storeData={storeData}
            settings={settings}
            boardMembers={boardMembers}
            isDonatePage={isDonatePage}
            editable={editable}
            editorCallbacks={editorCallbacks}
          />
        );

        if (!editable || !editorCallbacks) {
          return <div key={block.id}>{renderedSection}</div>;
        }

        return (
          <div key={block.id} className="space-y-4">
            {/* Inserter before first block */}
            {idx === 0 && (
              <div className="group/ins relative flex items-center justify-center py-1">
                <div className="h-px w-full bg-[#e6e5e0] transition-colors group-hover/ins:bg-[#b5091a]/40" />
                <button
                  type="button"
                  onClick={() => editorCallbacks.onInsertBlockAt(1)}
                  className="absolute inline-flex items-center gap-1.5 rounded-full border border-[#d8d3c8] bg-white px-3.5 py-1 text-[11px] font-bold text-[#191919] shadow-xs transition hover:border-[#b5091a] hover:bg-[#b5091a] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  En Üste Yeni Bölüm / Sekme Ekle
                </button>
              </div>
            )}

            {/* Interactive Visual Wrapper */}
            <div
              onClick={(e) => {
                // Prevent navigating links while inside visual canvas
                const target = e.target as HTMLElement;
                if (target.closest("a")) {
                  e.preventDefault();
                }
                editorCallbacks.onSelectBlock(block.id);
              }}
              className={`group/blk relative cursor-pointer rounded-2xl transition-all ${
                isSelected
                  ? "ring-3 ring-[#b5091a] ring-offset-4 ring-offset-white"
                  : "hover:ring-2 hover:ring-[#191919]/50 hover:ring-offset-2"
              } ${isHidden ? "opacity-55 grayscale" : ""}`}
            >
              {/* Floating Top Action Bar */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`z-30 flex flex-wrap items-center justify-between gap-2 rounded-t-xl px-3 py-1.5 text-xs shadow-md transition-opacity ${
                  isSelected
                    ? "bg-[#b5091a] text-white opacity-100"
                    : "bg-[#191919] text-white opacity-95 group-hover/blk:opacity-100"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/20 px-2 py-0.5 font-mono text-[10px] font-bold">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold">{blockLabel}</span>
                  {isHidden && (
                    <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-[#191919]">
                      Gizli Bölüm
                    </span>
                  )}
                </div>

                {/* Quick Action Buttons */}
                <div className="flex flex-wrap items-center gap-1">
                  {hasPrimaryImage && (
                    <button
                      type="button"
                      onClick={() =>
                        editorCallbacks.onOpenImagePicker(block.id, "image_url")
                      }
                      className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-[11px] font-bold text-[#191919] shadow-2xs hover:bg-stone-100"
                      title="Fotoğrafı Değiştir / Yükle"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#b5091a]" />
                      Fotoğrafı Değiştir
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      editorCallbacks.onSelectBlock(block.id, "content")
                    }
                    className="inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
                    title="Yazıyı ve İçeriği Düzenle"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Yazıyı Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editorCallbacks.onSelectBlock(block.id, "style")
                    }
                    className="inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
                    title="Yazı Tipi, Boyut ve Renk Ayarları"
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Yazı Tipi & Renk
                  </button>
                  <span className="mx-0.5 h-3.5 w-px bg-white/25" />
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => editorCallbacks.onMoveBlock(idx, -1)}
                    className="rounded bg-white/15 p-1 text-white hover:bg-white/25 disabled:opacity-35"
                    title="Yukarı Taşı"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedBlocks.length - 1}
                    onClick={() => editorCallbacks.onMoveBlock(idx, 1)}
                    className="rounded bg-white/15 p-1 text-white hover:bg-white/25 disabled:opacity-35"
                    title="Aşağı Taşı"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editorCallbacks.onDuplicateBlock(block)}
                    className="rounded bg-white/15 p-1 text-white hover:bg-white/25"
                    title="Bu Bölümü Kopyala (Çoğalt)"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editorCallbacks.onToggleVisible(block.id)}
                    className="rounded bg-white/15 p-1 text-white hover:bg-white/25"
                    title={isHidden ? "Sitede Göster" : "Sitede Gizle"}
                  >
                    {isHidden ? (
                      <EyeOff className="h-3.5 w-3.5 text-amber-300" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => editorCallbacks.onDeleteBlock(block.id)}
                    className="rounded bg-white/15 p-1 text-red-200 hover:bg-red-950 hover:text-white"
                    title="Bölümü Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Actual Live Rendered Block */}
              <div>{renderedSection}</div>
            </div>

            {/* Between-Section "+ Yeni Bölüm / Sekme Ekle" Divider */}
            <div className="group/ins relative flex items-center justify-center py-2">
              <div className="h-px w-full bg-[#e6e5e0] transition-colors group-hover/ins:bg-[#b5091a]/50" />
              <button
                type="button"
                onClick={() => editorCallbacks.onInsertBlockAt(idx + 2)}
                className="absolute inline-flex items-center gap-1.5 rounded-full border-2 border-[#b5091a]/30 bg-white px-4 py-1.5 text-xs font-bold text-[#b5091a] shadow-sm transition hover:scale-105 hover:border-[#b5091a] hover:bg-[#b5091a] hover:text-white"
              >
                <Plus className="h-4 w-4" />
                + Buraya Yeni Bölüm / Sekme Ekle
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CustomTabsSection({
  block,
  style,
  editable,
  editorCallbacks,
}: {
  block: PageBlock;
  style: PageBlockVisualStyle;
  editable?: boolean;
  editorCallbacks?: VisualEditorCallbacks;
}) {
  const d = block.data || {};
  const eyebrow = asString(d.eyebrow);
  const title = asString(d.title, "Özel Bilgi Sekmeleri");
  const subtitle = asString(d.subtitle);
  const tabs = asArray<{
    id?: string;
    label: string;
    title?: string;
    content?: string;
    image_url?: string;
    badge?: string;
    cta_label?: string;
    cta_href?: string;
  }>(d.tabs);

  const visibleTabs = tabs.filter((tab) => {
    const text = [tab.label, tab.title, tab.content]
      .filter(Boolean)
      .join(" ");
    const placeholder = /birinci sekme içerik başlığı|bu sekmeye ait detaylı açıklama metnini|2\. sekme başlığı|özel bilgi sekmeleri|sekme başlığı|detaylı açıklama metnini/i;
    return !placeholder.test(text) || Boolean(tab.image_url);
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < visibleTabs.length ? activeIndex : 0;
  const activeTab = visibleTabs[safeIndex];

  return (
    <section
      style={{
        backgroundColor: style.backgroundColor || "#ffffff",
        color: style.textColor || undefined,
      }}
      className={`rounded-2xl border border-[#e6e5e0] p-6 shadow-xs sm:p-8 ${getFontClass(
        style.fontFamily
      )} ${getAlignClass(style.textAlign)}`}
    >
      {(eyebrow || title || subtitle) && (
        <div className="mb-6">
          {eyebrow && (
            <p
              style={{ color: style.accentColor || undefined }}
              className="text-xs font-semibold tracking-wider text-red-800 uppercase"
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h2
              style={{ color: style.textColor || undefined }}
              className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                style.titleSize
              )}`}
            >
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-1.5 text-sm text-[#666560]">{subtitle}</p>
          )}
        </div>
      )}

      {/* Tab Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e6e5e0] pb-3">
        {visibleTabs.map((t, i) => {
          const isActive = i === safeIndex;
          return (
            <button
              key={t.id || i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(i);
              }}
              style={
                isActive && style.accentColor
                  ? { backgroundColor: style.accentColor, color: "#ffffff" }
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                isActive
                  ? "bg-[#b5091a] text-white shadow-xs"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#44433f] hover:border-[#191919] hover:text-[#191919]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {t.label || `Sekme ${i + 1}`}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab ? (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {activeTab.image_url && (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#e6e5e0] bg-stone-100 lg:col-span-5">
              <SmartImage
                src={activeTab.image_url}
                alt={activeTab.title || activeTab.label}
                fill
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover"
              />
              {editable && editorCallbacks && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    editorCallbacks.onOpenImagePicker(
                      block.id,
                      "tab_image",
                      safeIndex
                    );
                  }}
                  className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:bg-[#b5091a]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Sekme Fotoğrafını Değiştir
                </button>
              )}
            </div>
          )}
          <div
            className={
              activeTab.image_url ? "lg:col-span-7" : "lg:col-span-12"
            }
          >
            {activeTab.badge && (
              <span className="inline-block rounded-md bg-[#f4f3ef] px-2.5 py-1 text-xs font-semibold text-[#191919]">
                {activeTab.badge}
              </span>
            )}
            {activeTab.title && (
              <h3 className="mt-2 text-lg font-bold text-[#191919] sm:text-xl">
                {activeTab.title}
              </h3>
            )}
            {activeTab.content && (
              <div
                className={`prose prose-stone mt-3 max-w-none leading-relaxed text-[#2e2d2a] [&_p]:mb-2 ${getBodySizeClass(
                  style.bodySize
                )}`}
                dangerouslySetInnerHTML={{
                  __html: renderSafeRichText(activeTab.content),
                }}
              />
            )}
            {activeTab.cta_label && activeTab.cta_href && (
              <div className="mt-5">
                <Link
                  href={sanitizeSafeUrl(activeTab.cta_href) || "#"}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#191919] px-4 py-2 text-xs font-semibold text-white hover:bg-[#333333] sm:text-sm"
                >
                  {activeTab.cta_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-[#666560]">
          Henüz sekme eklenmemiş. Sağdaki panelden yeni sekme ekleyebilirsiniz.
        </p>
      )}
    </section>
  );
}

function BlockSection({
  block,
  pageSlug,
  pageTitle,
  storeData,
  settings,
  boardMembers,
  isDonatePage,
  editable = false,
  editorCallbacks,
}: {
  block: PageBlock;
  pageSlug: string;
  pageTitle: string;
  storeData: StoreData;
  settings: StoreData["site_settings"];
  boardMembers: StoreData["board_members"];
  isDonatePage: boolean;
  editable?: boolean;
  editorCallbacks?: VisualEditorCallbacks;
}) {
  const d = block.data || {};
  const style = extractBlockStyle(block);
  const customStyle: React.CSSProperties = {
    backgroundColor: style.backgroundColor || undefined,
    color: style.textColor || undefined,
  };
  const fontClass = getFontClass(style.fontFamily);
  const alignClass = getAlignClass(style.textAlign);

  switch (block.type as string) {
    case "hero": {
      const badge = asString(d.badge);
      const title = asString(d.title);
      const subtitle = asString(d.subtitle);
      const imageUrl = asString(d.image_url);
      const imageAlt = asString(d.image_alt, title);
      const attribution = asString(d.attribution);
      const attributionUrl = sanitizeSafeUrl(asString(d.attribution_url));
      const primaryLabel = asString(d.primary_label);
      const primaryHref = sanitizeSafeUrl(asString(d.primary_href));
      const secondaryLabel = asString(d.secondary_label);
      const secondaryHref = sanitizeSafeUrl(asString(d.secondary_href));
      const theme = getHeroTheme(pageSlug, pageTitle);

      const quickChips =
        pageSlug === "/"
          ? ["2025 Nüfus: 449", "Rakım: 1.276 m", "Posta Kodu: 58502"]
          : pageSlug === "/koyumuz"
            ? ["Sivas: 62 km", "Yıldızeli: 49 km", "1907 Ağören"]
            : [];

      const president = boardMembers.find((m) =>
        (m.role || "").toLowerCase().includes("başkan")
      );
      const activityExtraImages =
        pageSlug === "/faaliyetler" && Array.isArray(d.extra_images)
          ? (d.extra_images as Record<string, unknown>[]).filter(
              (item) => typeof item?.image_url === "string" && item.image_url.trim()
            )
          : [];
      const activityGalleryPhotos: GalleryPhoto[] = [
        ...(imageUrl
          ? [
              {
                id: `${block.id}-cover`,
                title: `${title} • Kapak`,
                album: title,
                category: "Faaliyet Resimleri",
                image_url: imageUrl,
                image_alt: imageAlt,
                created_at: "2026-01-01T00:00:00.000Z",
              },
            ]
          : []),
        ...activityExtraImages.map((item, index) => ({
          id:
            typeof item.id === "string" && item.id
              ? item.id
              : `${block.id}-photo-${index}`,
          title:
            typeof item.title === "string" && item.title.trim()
              ? item.title
              : title,
          album: title,
          category: "Faaliyet Resimleri",
          image_url: String(item.image_url),
          image_alt: typeof item.title === "string" ? item.title : title,
          description: typeof item.description === "string" ? item.description : null,
          attribution_author: typeof item.author === "string" ? item.author : null,
          attribution_license: typeof item.license === "string" ? item.license : null,
          attribution_url: typeof item.license_url === "string" ? item.license_url : null,
          source_url: typeof item.source_url === "string" ? item.source_url : null,
          created_at: "2026-01-01T00:00:00.000Z",
        })),
      ];

      return (
        <section
          style={customStyle}
          className={`overflow-hidden rounded-2xl border p-5 shadow-xs sm:p-8 lg:p-10 ${
            style.backgroundColor ? "border-[#e6e5e0]" : theme.containerClass
          } ${fontClass} ${alignClass}`}
        >
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div
                className={`flex flex-wrap items-center gap-2 ${
                  style.textAlign === "center" ? "justify-center" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon-48.png"
                  alt="Büyük Akören Köyü Derneği Amblemi"
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-lg shadow-xs ring-1 ring-black/10"
                />
                <span
                  style={
                    style.accentColor
                      ? { backgroundColor: style.accentColor, color: "#ffffff" }
                      : undefined
                  }
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase ${theme.pillClass}`}
                >
                  {theme.sectionPill}
                </span>
                {badge && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border bg-white px-2.5 py-1 text-xs font-medium text-[#44433f] ${theme.chipBorder}`}
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#b5091a]" />
                    {badge}
                  </span>
                )}
              </div>

              <h1
                style={{ color: style.textColor || undefined }}
                className={`mt-4 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                  style.titleSize,
                  true
                )}`}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  style={{ color: style.textColor || undefined }}
                  className={`mt-3 max-w-2xl leading-relaxed text-[#44433f] ${getBodySizeClass(
                    style.bodySize
                  )} ${style.textAlign === "center" ? "mx-auto" : ""}`}
                >
                  {subtitle}
                </p>
              )}

              {quickChips.length > 0 && (
                <div
                  className={`mt-4 flex flex-wrap gap-2 ${
                    style.textAlign === "center" ? "justify-center" : ""
                  }`}
                >
                  {quickChips.map((chip) => (
                    <span
                      key={chip}
                      className={`rounded-lg border bg-white px-2.5 py-1 text-xs font-semibold text-[#191919] shadow-2xs ${theme.chipBorder}`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}

              {(primaryLabel || secondaryLabel) && (
                <div
                  className={`mt-6 flex flex-wrap gap-3 ${
                    style.textAlign === "center" ? "justify-center" : ""
                  }`}
                >
                  {primaryLabel &&
                    primaryHref &&
                    (primaryHref.startsWith("http") ? (
                      <a
                        href={primaryHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={
                          style.accentColor
                            ? {
                                backgroundColor: style.accentColor,
                                color: "#ffffff",
                              }
                            : undefined
                        }
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-2xs transition ${theme.primaryBtnClass}`}
                      >
                        {primaryLabel}
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link
                        href={primaryHref}
                        style={
                          style.accentColor
                            ? {
                                backgroundColor: style.accentColor,
                                color: "#ffffff",
                              }
                            : undefined
                        }
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-2xs transition ${theme.primaryBtnClass}`}
                      >
                        {primaryLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ))}
                  {secondaryLabel &&
                    secondaryHref &&
                    (secondaryHref.startsWith("http") ? (
                      <a
                        href={secondaryHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition ${theme.secondaryBtnClass}`}
                      >
                        {secondaryLabel}
                      </a>
                    ) : (
                      <Link
                        href={secondaryHref}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition ${theme.secondaryBtnClass}`}
                      >
                        {secondaryLabel}
                      </Link>
                    ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              {imageUrl ? (
                <figure
                  className={`relative overflow-hidden rounded-xl border bg-white p-1.5 shadow-sm ${theme.chipBorder}`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#f4f3ef]">
                    <SmartImage
                      src={imageUrl}
                      alt={imageAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 460px"
                      className="object-cover"
                    />
                    {editable && editorCallbacks && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editorCallbacks.onOpenImagePicker(block.id, "image_url");
                        }}
                        className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-lg bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#b5091a]"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Fotoğrafı Değiştir
                      </button>
                    )}
                  </div>
                  {attribution && (
                    <figcaption className="px-2 pt-2 pb-1 text-[11px] leading-snug text-[#666560]">
                      {attributionUrl ? (
                        <a
                          href={attributionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[#cfcec8] underline-offset-2 hover:text-[#191919]"
                        >
                          {attribution}
                        </a>
                      ) : (
                        attribution
                      )}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div
                  className={`relative rounded-xl border bg-white/95 p-5 shadow-xs ${theme.chipBorder}`}
                >
                  <div className="flex items-center gap-3 border-b border-[#efeee9] pb-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/icon-96.png"
                      alt="Büyük Akören Köyü Derneği"
                      width={44}
                      height={44}
                      className="h-11 w-11 shrink-0 rounded-xl shadow-xs ring-1 ring-black/10"
                    />
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#666560] uppercase">
                        {pageSlug === "/bagis"
                          ? "Resmî Mali Şeffaflık"
                          : pageSlug === "/iletisim"
                            ? "Güvenli İletişim Kanalı"
                            : "Kurumsal Kimlik"}
                      </p>
                      <p className="text-sm font-bold text-[#191919]">
                        {settings.association_name || "Büyük Akören Köyü Derneği"}
                      </p>
                    </div>
                  </div>
                  <dl className="mt-3.5 space-y-2 text-xs text-[#44433f]">
                    {pageSlug === "/dernek" && (
                      <>
                        {president && (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[#666560]">Dernek Başkanı:</dt>
                            <dd className="font-semibold text-[#191919]">
                              {president.full_name}
                            </dd>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#666560]">Merkez:</dt>
                          <dd className="font-medium text-[#191919]">
                            Büyükakören, Yıldızeli / Sivas
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#666560]">İlkeler:</dt>
                          <dd className="font-medium text-[#191919]">
                            Dayanışma • Eğitim • Şeffaflık
                          </dd>
                        </div>
                      </>
                    )}
                    {pageSlug === "/bagis" && (
                      <>
                        <div className="flex items-center gap-2 font-medium text-[#191919]">
                          <Landmark className="h-4 w-4 shrink-0 text-amber-700" />
                          <span>5253 Sayılı Dernekler Kanunu Kapsamında Takip</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                          <span>
                            {settings.iban_number
                              ? "Resmî TR IBAN bilgisi aşağıda aktiftir."
                              : "Resmî IBAN doğrulandığında bu sayfada yayımlanır."}
                          </span>
                        </div>
                      </>
                    )}
                    {pageSlug === "/iletisim" && (
                      <>
                        <div className="flex items-center gap-2 font-medium text-[#191919]">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-sky-700" />
                          <span>AES-256-GCM Şifreli & KVKK Onaylı İletişim</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#666560]">Posta / Alan Kodu:</dt>
                          <dd className="font-semibold text-[#191919]">
                            58502 / 0346
                          </dd>
                        </div>
                      </>
                    )}
                    {pageSlug !== "/dernek" &&
                      pageSlug !== "/bagis" &&
                      pageSlug !== "/iletisim" && (
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-[#191919]" />
                          <span>Sivas Yıldızeli Büyükakören Köyü Resmî Bilgi Sayfası</span>
                        </div>
                      )}
                  </dl>
                  {editable && editorCallbacks && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        editorCallbacks.onOpenImagePicker(block.id, "image_url");
                      }}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#b5091a] bg-red-50/50 px-3 py-2 text-xs font-bold text-[#b5091a] hover:bg-red-100/70"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      + Manşete Fotoğraf Yükle / Seç
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          {activityGalleryPhotos.length > 0 && (
            <div className="mt-6 border-t border-white/30 pt-5">
              <p className="mb-2 text-xs font-semibold text-[#44433f]">
                Faaliyet fotoğrafları ({activityGalleryPhotos.length})
              </p>
              <GalleryLightbox
                photos={activityGalleryPhotos}
                showAlbumTabs={false}
                featuredFirst
              />
            </div>
          )}
        </section>
      );
    }

    case "stats": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const subtitle = asString(d.subtitle);
      const items = asArray<{
        id?: string;
        label: string;
        value: string;
        subtext?: string;
      }>(d.items);

      return (
        <section
          style={customStyle}
          className={`${
            style.backgroundColor ? "rounded-2xl border border-[#e6e5e0] p-6" : ""
          } ${fontClass} ${alignClass}`}
        >
          {(eyebrow || title) && (
            <div className="mb-5">
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2
                  style={{ color: style.textColor || undefined }}
                  className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                    style.titleSize
                  )}`}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-1 text-xs text-[#666560]">{subtitle}</p>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-xl border border-[#e6e5e0] bg-white p-5 transition hover:border-[#cfcec8]"
              >
                <p className="text-xs font-medium text-[#666560]">
                  {item.label}
                </p>
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="mt-2 text-2xl font-bold tracking-tight text-[#191919]"
                >
                  {item.value}
                </p>
                {item.subtext && (
                  <p className="mt-1 text-xs text-[#666560]">{item.subtext}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "rich_text": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const content = asString(d.content);
      const sourceNote = asString(d.source_note);
      const html = renderSafeRichText(content);

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`rounded-2xl border border-[#e6e5e0] p-6 sm:p-8 lg:p-10 ${fontClass} ${alignClass}`}
        >
          {eyebrow && (
            <p
              style={{ color: style.accentColor || undefined }}
              className="text-xs font-semibold tracking-wider text-red-800 uppercase"
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h2
              style={{ color: style.textColor || undefined }}
              className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                style.titleSize
              )}`}
            >
              {title}
            </h2>
          )}
          <div
            style={{ color: style.textColor || undefined }}
            className={`prose prose-stone mt-5 max-w-none leading-relaxed text-[#2e2d2a] ${getBodySizeClass(
              style.bodySize
            )} [&_a]:text-red-800 [&_a]:underline [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#191919] [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {sourceNote && (
            <p className="mt-6 border-t border-[#e6e5e0] pt-4 text-xs text-[#666560]">
              {sourceNote}
            </p>
          )}
        </section>
      );
    }

    case "image": {
      const imageUrl = asString(d.image_url);
      if (!imageUrl && !editable) return null;
      const alt = asString(
        d.alt,
        asString(d.caption, settings.association_name)
      );
      const caption = asString(d.caption);
      const attribution = asString(d.attribution);

      return (
        <figure
          style={customStyle}
          className={`overflow-hidden rounded-2xl border border-[#e6e5e0] bg-white ${fontClass}`}
        >
          <div className="relative aspect-[16/9] max-h-[540px] w-full bg-stone-100">
            {imageUrl ? (
              <SmartImage
                src={imageUrl}
                alt={alt}
                fill
                sizes="(max-width: 1200px) 100vw, 1152px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center text-[#666560]">
                <Camera className="h-10 w-10 text-stone-400" />
                <p className="mt-2 text-sm font-semibold text-[#191919]">
                  Henüz Fotoğraf Seçilmedi
                </p>
              </div>
            )}
            {editable && editorCallbacks && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  editorCallbacks.onOpenImagePicker(block.id, "image_url");
                }}
                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-black/80 px-3.5 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-[#b5091a]"
              >
                <Camera className="h-4 w-4" />
                {imageUrl ? "Fotoğrafı Değiştir" : "Fotoğraf Yükle / Seç"}
              </button>
            )}
          </div>
          {(caption || attribution) && (
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6e5e0] px-5 py-3 text-xs text-[#666560]">
              <span>{caption}</span>
              {attribution && <span className="font-medium">{attribution}</span>}
            </figcaption>
          )}
        </figure>
      );
    }

    case "image_text": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const text = asString(d.text);
      const imageUrl = asString(d.image_url);
      const imageAlt = asString(d.image_alt, title);
      const imageAttribution = asString(d.image_attribution);
      const imageAttributionUrl = sanitizeSafeUrl(
        asString(d.image_attribution_url)
      );
      const imagePosition = asString(d.image_position, "left");
      const bullets = asStringArray(d.bullets);
      const ctaLabel = asString(d.cta_label);
      const ctaHref = sanitizeSafeUrl(asString(d.cta_href));
      const html = renderSafeRichText(text);

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`overflow-hidden rounded-2xl border border-[#e6e5e0] ${fontClass} ${alignClass}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {(imageUrl || editable) && (
              <div
                className={`relative min-h-[240px] overflow-hidden bg-stone-100 lg:col-span-5 ${
                  imagePosition === "right" ? "lg:order-2" : ""
                }`}
              >
                {imageUrl ? (
                  <SmartImage
                    src={imageUrl}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-6 text-center text-[#666560]">
                    <Camera className="h-8 w-8 text-stone-400" />
                    <p className="mt-2 text-xs font-semibold">Görsel Alanı</p>
                  </div>
                )}
                {editable && editorCallbacks && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      editorCallbacks.onOpenImagePicker(block.id, "image_url");
                    }}
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-black/80 px-3 py-1.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#b5091a]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {imageUrl ? "Fotoğrafı Değiştir" : "Fotoğraf Yükle"}
                  </button>
                )}
                {imageAttribution && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 py-2 text-[11px] text-white/90">
                    {imageAttributionUrl ? (
                      <a
                        href={imageAttributionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-white/50 underline-offset-2 hover:text-white"
                      >
                        {imageAttribution}
                      </a>
                    ) : (
                      imageAttribution
                    )}
                  </div>
                )}
              </div>
            )}
            <div
              className={`p-6 sm:p-8 lg:p-10 ${
                imageUrl || editable ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2
                  style={{ color: style.textColor || undefined }}
                  className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                    style.titleSize
                  )}`}
                >
                  {title}
                </h2>
              )}
              <div
                style={{ color: style.textColor || undefined }}
                className={`mt-4 space-y-3 leading-relaxed text-[#4a4945] ${getBodySizeClass(
                  style.bodySize
                )} [&_p]:mb-2`}
                dangerouslySetInnerHTML={{ __html: html }}
              />
              {bullets.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-[#191919]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {ctaLabel && ctaHref && (
                <div className="mt-6">
                  {ctaHref.startsWith("http") ? (
                    <a
                      href={ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={
                        style.accentColor
                          ? {
                              backgroundColor: style.accentColor,
                              color: "#ffffff",
                            }
                          : undefined
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#191919] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#333333]"
                    >
                      {ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href={ctaHref}
                      style={
                        style.accentColor
                          ? {
                              backgroundColor: style.accentColor,
                              color: "#ffffff",
                            }
                          : undefined
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#191919] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#333333]"
                    >
                      {ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "card_grid": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const subtitle = asString(d.subtitle);
      const cols = asNumber(d.columns, 3);
      const cards = asArray<{
        id?: string;
        badge?: string;
        title: string;
        description?: string;
        image_url?: string;
        attribution?: string;
        attribution_url?: string;
        link_label?: string;
        link_href?: string;
      }>(d.cards);

      const gridClass =
        cols === 2
          ? "sm:grid-cols-2"
          : cols === 4
            ? "sm:grid-cols-2 lg:grid-cols-4"
            : "sm:grid-cols-2 lg:grid-cols-3";

      return (
        <section
          style={customStyle}
          className={`${
            style.backgroundColor ? "rounded-2xl border border-[#e6e5e0] p-6" : ""
          } ${fontClass} ${alignClass}`}
        >
          {(eyebrow || title) && (
            <div className="mb-5">
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2
                  style={{ color: style.textColor || undefined }}
                  className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                    style.titleSize
                  )}`}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-[#666560]">{subtitle}</p>
              )}
            </div>
          )}
          <div className={`grid grid-cols-1 gap-5 ${gridClass}`}>
            {cards.map((card, i) => {
              const safeCardLink = sanitizeSafeUrl(card.link_href);
              const isExternal = safeCardLink.startsWith("http");
              return (
                <div
                  key={card.id || i}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#e6e5e0] bg-white p-6 transition hover:border-[#cfcec8]"
                >
                  <div>
                    {card.image_url ? (
                      <div className="mb-4">
                        <div className="relative h-44 w-full overflow-hidden rounded-lg bg-stone-100">
                          <SmartImage
                            src={card.image_url}
                            alt={card.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 360px"
                            className="object-cover"
                          />
                          {editable && editorCallbacks && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                editorCallbacks.onOpenImagePicker(
                                  block.id,
                                  "card_image",
                                  i
                                );
                              }}
                              className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/80 px-2.5 py-1 text-[11px] font-bold text-white shadow-md hover:bg-[#b5091a]"
                            >
                              <Camera className="h-3 w-3" />
                              Fotoğrafı Değiştir
                            </button>
                          )}
                        </div>
                        {card.attribution && (
                          <p className="mt-1.5 text-[11px] text-[#666560]">
                            {sanitizeSafeUrl(card.attribution_url || "") ? (
                              <a
                                href={sanitizeSafeUrl(card.attribution_url || "")}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-[#191919]"
                              >
                                {card.attribution}
                              </a>
                            ) : (
                              card.attribution
                            )}
                          </p>
                        )}
                      </div>
                    ) : (
                      editable &&
                      editorCallbacks && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            editorCallbacks.onOpenImagePicker(
                              block.id,
                              "card_image",
                              i
                            );
                          }}
                          className="mb-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cfcec8] bg-[#fbfbfa] py-2.5 text-xs font-medium text-[#666560] hover:border-[#b5091a] hover:text-[#b5091a]"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          + Karta Fotoğraf Ekle
                        </button>
                      )
                    )}
                    {card.badge && (
                      <span className="inline-block rounded-md bg-[#f4f3ef] px-2.5 py-1 text-[11px] font-semibold text-[#191919]">
                        {card.badge}
                      </span>
                    )}
                    <h3 className="mt-3 text-base font-bold text-[#191919]">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="mt-2 text-sm leading-relaxed text-[#666560]">
                        {card.description}
                      </p>
                    )}
                  </div>
                  {card.link_label && safeCardLink && (
                    <div className="mt-4 pt-3">
                      {isExternal ? (
                        <a
                          href={safeCardLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-800 hover:text-red-950"
                        >
                          {card.link_label}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link
                          href={safeCardLink}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#191919] hover:underline"
                        >
                          {card.link_label}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    case "custom_tabs": {
      return (
        <CustomTabsSection
          block={block}
          style={style}
          editable={editable}
          editorCallbacks={editorCallbacks}
        />
      );
    }

    case "condolence_list": {
      const eyebrow = asString(d.eyebrow, "Taziye & Vefat Duyuruları");
      const title = asString(d.title, "Güncel Taziye İlanları");
      const description = asString(
        d.description,
        "Köyümüzden ve gurbetteki hemşehrilerimizden vefat haberleri, cenaze vakitleri ve başsağlığı mesajları."
      );
      const customNote = asString(d.custom_note);
      const limit = asNumber(d.limit, 20);
      const showPrompt = d.show_prompt !== false;

      const condolences = (storeData.condolences || [])
        .filter(
          (c) =>
            c.is_published &&
            c.status !== "archived" &&
            !/örnek|panelden/i.test(c.deceased_name || "")
        )
        .slice(0, limit);

      return (
        <section
          style={customStyle}
          className={`space-y-6 ${
            style.backgroundColor ? "rounded-2xl border border-[#e6e5e0] p-6" : ""
          } ${fontClass} ${alignClass}`}
        >
          {(eyebrow || title || description) && (
            <div>
              {eyebrow && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-800 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
                  <HeartHandshake className="h-3.5 w-3.5" />
                  {eyebrow}
                </div>
              )}
              {title && (
                <h2
                  style={{ color: style.textColor || undefined }}
                  className={`mt-2.5 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                    style.titleSize
                  )}`}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1.5 text-sm text-[#44433f]">{description}</p>
              )}
            </div>
          )}

          {customNote && (
            <div className="rounded-xl border border-stone-300 bg-stone-50/90 p-4 text-sm leading-relaxed text-stone-800">
              {customNote}
            </div>
          )}

          <div className="space-y-4">
            {condolences.length === 0 ? (
              <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-8 text-center text-sm text-[#666560]">
                Şu anda yayında olan taziye ilanı bulunmamaktadır.
              </div>
            ) : (
              condolences.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#e6e5e0] bg-white p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.deceased_name}
                          className="h-16 w-16 shrink-0 rounded-xl border border-[#e6e5e0] object-cover shadow-xs"
                        />
                      )}
                      <div>
                        <h3 className="text-lg font-semibold text-[#191919] sm:text-xl">
                          {item.deceased_name}
                        </h3>
                        {item.age_or_note && (
                          <p className="mt-0.5 text-xs text-[#666560] sm:text-sm">
                            {item.age_or_note}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="rounded-md bg-[#f4f3ef] px-2.5 py-1 text-xs font-medium text-[#666560]">
                      {formatDateTR(item.created_at)}
                    </span>
                  </div>

                  {(item.funeral_date || item.burial_place) && (
                    <div className="mt-4 grid gap-2.5 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] p-3.5 text-xs sm:grid-cols-2 sm:gap-3 sm:p-4 sm:text-sm">
                      {item.funeral_date && (
                        <div className="flex items-start gap-2 text-[#191919]">
                          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#666560]" />
                          <span>
                            <strong>Defin / Vakit:</strong> {item.funeral_date}
                          </span>
                        </div>
                      )}
                      {item.burial_place && (
                        <div className="flex items-start gap-2 text-[#191919]">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#666560]" />
                          <span>
                            <strong>Defin Yeri:</strong> {item.burial_place}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {item.message && (
                    <p className="mt-4 text-sm leading-relaxed text-[#666560]">
                      {item.message}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e5e0] pt-3.5">
                    {item.relatives ? (
                      <p className="text-xs font-medium text-[#191919]">
                        İlanı Paylaşan / Yakınları: {item.relatives}
                      </p>
                    ) : (
                      <span className="text-xs text-[#666560]">
                        Başsağlığı dileriz
                      </span>
                    )}
                    <ShareButtons
                      title={condolenceShareTitle(item)}
                      path="/taziye"
                      showPrint
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {showPrompt && (
            <div className="no-print flex flex-col gap-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#191919]">
                  Yeni Taziye Bildirimi İletmek İster misiniz?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#666560]">
                  Vefat ve cenaze vakti duyurularını portalda yayımlatmak için İletişim
                  sayfasından derneğimize hızlıca bilgi ulaştırabilirsiniz.
                </p>
              </div>
              <Link
                href="/iletisim"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#191919] px-4 py-2 text-xs font-medium text-white hover:bg-[#333333]"
              >
                <MessageSquarePlus className="h-4 w-4" />
                Taziye Bildirimi İlet
              </Link>
            </div>
          )}
        </section>
      );
    }

    case "timeline": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const description = asString(d.description);
      const items = asArray<{
        id?: string;
        year: string;
        value: string;
        note?: string;
        highlight?: boolean;
      }>(d.items);

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`rounded-2xl border border-[#e6e5e0] p-6 sm:p-8 ${fontClass} ${alignClass}`}
        >
          {eyebrow && (
            <p
              style={{ color: style.accentColor || undefined }}
              className="text-xs font-semibold tracking-wider text-red-800 uppercase"
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h2
              style={{ color: style.textColor || undefined }}
              className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                style.titleSize
              )}`}
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1.5 text-sm text-[#666560]">{description}</p>
          )}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((row, idx) => (
              <div
                key={row.id || idx}
                className={`rounded-xl border p-4 ${
                  row.highlight
                    ? "border-red-200 bg-red-50/60"
                    : "border-[#e6e5e0] bg-[#fbfbfa]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-[#191919]">
                    {row.year}
                  </span>
                  <span
                    style={{ color: style.accentColor || undefined }}
                    className="text-lg font-bold text-red-800"
                  >
                    {row.value}
                  </span>
                </div>
                {row.note && (
                  <p className="mt-1 text-xs text-[#666560]">{row.note}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "latest_posts": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title, "Güncel Duyuru ve Haberler");
      const limit = asNumber(d.limit, 6);
      const category = asString(d.category, "all");
      const moreLabel = asString(d.more_label, "Tümünü Gör");
      const moreHref =
        sanitizeSafeUrl(asString(d.more_href, "/duyurular")) || "/duyurular";

      const posts: Post[] = (storeData.posts || [])
        .filter((p) =>
          category === "all" || !category ? true : p.category === category
        )
        .slice(0, limit);

      return (
        <section
          style={customStyle}
          className={`${
            style.backgroundColor ? "rounded-2xl border border-[#e6e5e0] p-6" : ""
          } ${fontClass} ${alignClass}`}
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              <h2
                style={{ color: style.textColor || undefined }}
                className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                  style.titleSize
                )}`}
              >
                {title}
              </h2>
            </div>
            <Link
              href={moreHref}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#191919] hover:underline"
            >
              {moreLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-8 text-center text-sm text-[#666560]">
              Henüz yayınlanmış duyuru veya haber bulunmamaktadır.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/duyurular/${post.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#e6e5e0] bg-white transition hover:border-[#cfcec8] hover:shadow-sm"
                >
                  <div>
                    {post.image_url && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                        <SmartImage
                          src={post.image_url}
                          alt={post.image_alt || post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#666560]">
                        <span className="rounded bg-[#f4f3ef] px-2 py-0.5 font-semibold text-[#191919]">
                          {getCategoryLabel(post.category)}
                        </span>
                        {post.project_status && (
                          <span className="rounded border border-[#e6e5e0] px-2 py-0.5 font-medium">
                            {STATUS_LABELS[post.project_status]}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 line-clamp-2 text-base font-bold text-[#191919] group-hover:underline">
                        {post.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-[#666560]">
                        {post.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#e6e5e0] px-5 py-3 text-xs text-[#666560]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateTR(post.published_at)}
                    </span>
                    <span className="font-semibold text-[#191919]">
                      Oku →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "gallery_preview": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title, "Fotoğraf Galerisi");
      const limit = asNumber(d.limit, 6);
      const album = asString(d.album, "Tümü");
      const moreLabel = asString(d.more_label, "Galeriyi Aç");
      const moreHref =
        sanitizeSafeUrl(asString(d.more_href, "/galeri")) || "/galeri";

      const photos = (storeData.gallery_photos || [])
        .filter((g) => (album === "Tümü" || !album ? true : g.album === album))
        .slice(0, limit);

      if (photos.length === 0 && !editable) return null;

      return (
        <section
          style={customStyle}
          className={`${
            style.backgroundColor ? "rounded-2xl border border-[#e6e5e0] p-6" : ""
          } ${fontClass} ${alignClass}`}
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              <h2
                style={{ color: style.textColor || undefined }}
                className={`mt-1 font-bold tracking-tight text-[#191919] ${getTitleSizeClass(
                  style.titleSize
                )}`}
              >
                {title}
              </h2>
            </div>
            <Link
              href={moreHref}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#191919] hover:underline"
            >
              {moreLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {photos.length > 0 ? (
            <GalleryLightbox photos={photos} />
          ) : (
            <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-8 text-center text-sm text-[#666560]">
              Bu albümde henüz fotoğraf yok.
            </div>
          )}
        </section>
      );
    }

    case "cta": {
      const theme = asString(d.theme, "dark");
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title);
      const description = asString(d.description);
      const primaryLabel = asString(d.primary_label);
      const primaryHref = sanitizeSafeUrl(asString(d.primary_href));
      const secondaryLabel = asString(d.secondary_label);
      const secondaryHref = sanitizeSafeUrl(asString(d.secondary_href));

      const wrapperClass =
        theme === "red"
          ? "bg-red-800 text-white border-red-900"
          : theme === "light"
            ? "bg-[#fbfbfa] text-[#191919] border-[#e6e5e0]"
            : "bg-[#191919] text-white border-[#191919]";

      const descClass =
        theme === "light" ? "text-[#666560]" : "text-stone-200";

      return (
        <section
          style={customStyle}
          className={`rounded-2xl border p-7 sm:p-10 ${wrapperClass} ${fontClass} ${alignClass}`}
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              {eyebrow && (
                <p
                  className={`text-xs font-semibold tracking-wider uppercase ${
                    theme === "light" ? "text-red-800" : "text-red-300"
                  }`}
                >
                  {eyebrow}
                </p>
              )}
              <h2
                className={`mt-1.5 font-bold ${getTitleSizeClass(
                  style.titleSize
                )}`}
              >
                {title}
              </h2>
              {description && (
                <p className={`mt-2 text-sm leading-relaxed ${descClass}`}>
                  {description}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {primaryLabel &&
                primaryHref &&
                (primaryHref.startsWith("http") ? (
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
                      theme === "light"
                        ? "bg-[#191919] text-white hover:bg-[#333333]"
                        : "bg-white text-[#191919] hover:bg-stone-100"
                    }`}
                  >
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href={primaryHref}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
                      theme === "light"
                        ? "bg-[#191919] text-white hover:bg-[#333333]"
                        : "bg-white text-[#191919] hover:bg-stone-100"
                    }`}
                  >
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ))}
              {secondaryLabel &&
                secondaryHref &&
                (secondaryHref.startsWith("http") ? (
                  <a
                    href={secondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition ${
                      theme === "light"
                        ? "border-[#e6e5e0] bg-white text-[#191919] hover:bg-[#f4f3ef]"
                        : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {secondaryLabel}
                  </a>
                ) : (
                  <Link
                    href={secondaryHref}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition ${
                      theme === "light"
                        ? "border-[#e6e5e0] bg-white text-[#191919] hover:bg-[#f4f3ef]"
                        : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {secondaryLabel}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      );
    }

    case "faq": {
      const eyebrow = asString(d.eyebrow);
      const title = asString(d.title, "Sıkça Sorulan Sorular");
      const items = asArray<{ id?: string; question: string; answer: string }>(
        d.items
      );

      if (items.length === 0 && !editable) return null;

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`rounded-2xl border border-[#e6e5e0] p-6 sm:p-8 ${fontClass} ${alignClass}`}
        >
          {eyebrow && (
            <p
              style={{ color: style.accentColor || undefined }}
              className="text-xs font-semibold tracking-wider text-red-800 uppercase"
            >
              {eyebrow}
            </p>
          )}
          <h2
            style={{ color: style.textColor || undefined }}
            className={`mt-1 font-bold text-[#191919] ${getTitleSizeClass(
              style.titleSize
            )}`}
          >
            {title}
          </h2>
          <div className="mt-6 divide-y divide-[#e6e5e0]">
            {items.map((item, i) => (
              <details key={item.id || i} className="group py-4" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#191919] sm:text-base">
                  <span>{item.question}</span>
                  <span className="text-lg text-[#666560] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#666560]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      );
    }

    case "iban_card": {
      const rawIban = settings.iban_number?.trim() || "";
      const iban =
        rawIban &&
        isValidTurkishIban(rawIban) &&
        !/^TR00/i.test(rawIban.replace(/\s+/g, ""))
          ? rawIban
          : "";
      const rawBank = settings.iban_bank?.trim() || "";
      const bank = rawBank.toLowerCase().includes("panelden") ? "" : rawBank;
      const accountName = settings.iban_account_name?.trim() || "";
      const note = settings.donation_note?.trim() || "";
      const eyebrow = asString(d.eyebrow, "Bağış ve Aidat");
      const title = asString(d.title, "Resmî Banka Hesap Bilgileri");
      const description = asString(d.description);

      // Ana sayfada IBAN tanımlı değilse bu bölüm ziyaretçide gizlenir, ancak canlı editörde gösterilir
      if (!iban && !isDonatePage && !editable) {
        return null;
      }

      if (!iban && (isDonatePage || editable)) {
        return (
          <section
            style={customStyle}
            className={`rounded-2xl border border-[#e6e5e0] bg-[#fbfbfa] p-6 sm:p-8 ${fontClass}`}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#e6e5e0] bg-white text-[#191919]">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#191919]">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4a4945]">
                  Bağış bilgileri yakında paylaşılacaktır; dernek yönetimiyle{" "}
                  <Link href="/iletisim" className="font-semibold underline">
                    iletişim sayfasından
                  </Link>{" "}
                  doğrudan irtibata geçebilirsiniz.
                </p>
              </div>
            </div>
          </section>
        );
      }

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`rounded-2xl border border-[#e6e5e0] p-6 sm:p-8 ${fontClass}`}
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              {eyebrow && (
                <p
                  style={{ color: style.accentColor || undefined }}
                  className="text-xs font-semibold tracking-wider text-red-800 uppercase"
                >
                  {eyebrow}
                </p>
              )}
              <h2
                style={{ color: style.textColor || undefined }}
                className={`mt-1 font-bold text-[#191919] ${getTitleSizeClass(
                  style.titleSize
                )}`}
              >
                {title}
              </h2>
              {description && (
                <p className="mt-2 max-w-xl text-sm text-[#666560]">
                  {description}
                </p>
              )}
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                {bank && (
                  <div className="rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] p-3">
                    <dt className="text-xs text-[#666560]">Banka Adı</dt>
                    <dd className="mt-0.5 font-semibold text-[#191919]">
                      {bank}
                    </dd>
                  </div>
                )}
                {accountName && (
                  <div className="rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] p-3">
                    <dt className="text-xs text-[#666560]">Hesap Sahibi</dt>
                    <dd className="mt-0.5 font-semibold text-[#191919]">
                      {accountName}
                    </dd>
                  </div>
                )}
              </dl>
              {note && (
                <p className="mt-3 text-xs leading-relaxed text-[#666560]">
                  {note}
                </p>
              )}
            </div>
            <div className="shrink-0 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-5">
              <p className="text-xs font-medium text-[#666560]">
                TR IBAN Numarası
              </p>
              <p className="mt-1.5 font-mono text-sm font-bold tracking-wider text-[#191919] sm:text-base">
                {iban}
              </p>
              <div className="mt-3">
                <CopyIbanButton iban={iban} />
              </div>
            </div>
          </div>
        </section>
      );
    }

    case "board_members": {
      const validMembers = (boardMembers || [])
        .filter(
          (m) =>
            m.full_name &&
            m.full_name.trim() !== "" &&
            !m.full_name.toLowerCase().includes("panelden")
        )
        .sort((a, b) => (a.display_order ?? 99) - (b.display_order ?? 99));

      const eyebrow = asString(d.eyebrow, "Yönetim");
      const title = asString(d.title, "Yönetim Kurulu");
      const description = asString(d.description);

      const groups: Array<{ key: BoardGroup; label: string }> = [
        { key: "yonetim_asil", label: "Yönetim Kurulu (Asil)" },
        { key: "yonetim_yedek", label: "Yönetim Kurulu (Yedek)" },
        { key: "denetim_asil", label: "Denetim Kurulu (Asil)" },
        { key: "denetim_yedek", label: "Denetim Kurulu (Yedek)" },
      ];

      const renderMemberCard = (member: (typeof validMembers)[number]) => {
        const initials =
          (member.full_name || "")
            .split(" ")
            .filter(Boolean)
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || "Ü";

        return (
          <div
            key={member.id}
            className="flex items-start gap-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4"
          >
            {member.photo_url ? (
              <img
                src={member.photo_url}
                alt={member.full_name}
                className="h-14 w-14 shrink-0 rounded-full border border-[#e6e5e0] object-cover shadow-xs"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#e6e5e0] bg-[#f4f3ef] text-sm font-bold text-stone-700 shadow-xs">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              {member.role?.trim() && (
                <span className="inline-block rounded bg-white px-2.5 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-[#e6e5e0]">
                  {member.role}
                </span>
              )}
              <h3 className="mt-1.5 text-sm font-bold text-[#191919] sm:text-base">
                {member.full_name}
              </h3>
              {member.bio && (
                <p className="mt-1 text-xs leading-relaxed text-[#666560]">
                  {member.bio}
                </p>
              )}
            </div>
          </div>
        );
      };

      return (
        <section
          style={{
            backgroundColor: style.backgroundColor || "#ffffff",
            color: style.textColor || undefined,
          }}
          className={`rounded-2xl border border-[#e6e5e0] p-6 sm:p-8 ${fontClass}`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-red-800 uppercase">
            <Users className="h-4 w-4" />
            <span>{eyebrow}</span>
          </div>
          <h2
            style={{ color: style.textColor || undefined }}
            className={`mt-1 font-bold text-[#191919] ${getTitleSizeClass(
              style.titleSize
            )}`}
          >
            {title}
          </h2>
          {description && (
            <p className="mt-1.5 text-sm text-[#666560]">{description}</p>
          )}
          <div className="mt-6 space-y-6">
            {groups.map((group) => {
              const members = validMembers.filter(
                (member) => (member.group || "yonetim_asil") === group.key
              );
              return (
                <div key={group.key}>
                  <h3 className="text-sm font-bold text-[#191919] sm:text-base">
                    {group.label}
                  </h3>
                  {members.length > 0 ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      {members.map(renderMemberCard)}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-lg border border-dashed border-[#d8d3c8] bg-[#fbfbfa] px-3 py-2 text-xs text-[#77756e]">
                      Bu gruba henüz üye eklenmedi.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    case "contact_card": {
      const title = asString(d.title, "İletişim Bilgileri & Mesaj Formu");
      const description = asString(d.description);
      const showForm = d.show_form !== false;

      const phone =
        settings.show_association_phone && settings.association_phone?.trim()
          ? settings.association_phone.trim()
          : "";
      const email =
        settings.association_email &&
        !settings.association_email.includes("buyukakoren.org")
          ? settings.association_email.trim()
          : "";

      return (
        <section className={`grid grid-cols-1 gap-8 lg:grid-cols-12 ${fontClass}`}>
          <div className="space-y-4 lg:col-span-5">
            <div
              style={{
                backgroundColor: style.backgroundColor || "#ffffff",
                color: style.textColor || undefined,
              }}
              className="rounded-2xl border border-[#e6e5e0] p-6"
            >
              <h2 className="text-lg font-bold text-[#191919]">{title}</h2>
              {description && (
                <p className="mt-1.5 text-sm text-[#666560]">{description}</p>
              )}

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-800" />
                  <div>
                    <p className="font-semibold text-[#191919]">
                      Yerleşim / Merkez
                    </p>
                    <p className="text-[#666560]">
                      {settings.association_address ||
                        "Büyükakören Köyü, Yıldızeli / Sivas PK: 58502"}
                    </p>
                  </div>
                </div>

                {phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-800" />
                    <div>
                      <p className="font-semibold text-[#191919]">
                        Dernek Telefonu
                      </p>
                      <a
                        href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                        className="text-[#666560] hover:text-[#191919] hover:underline"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                )}

                {email && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-red-800" />
                    <div>
                      <p className="font-semibold text-[#191919]">E-posta</p>
                      <a
                        href={`mailto:${email}`}
                        className="text-[#666560] hover:text-[#191919] hover:underline"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-red-800" />
                  <div>
                    <p className="font-semibold text-[#191919]">
                      Resmî Kurum Bağlantıları
                    </p>
                    <p className="text-[#666560]">
                      Yıldızeli / Sivas mülki idare portalları
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <a
                        href="https://www.yildizeli.gov.tr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#e6e5e0] bg-[#fbfbfa] px-2.5 py-1 font-medium text-[#191919] hover:bg-[#f4f3ef]"
                      >
                        Yıldızeli Kaymakamlığı
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href="https://www.sivas.gov.tr"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#e6e5e0] bg-[#fbfbfa] px-2.5 py-1 font-medium text-[#191919] hover:bg-[#f4f3ef]"
                      >
                        Sivas Valiliği
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showForm && (
            <div className="rounded-2xl border border-[#e6e5e0] bg-white p-6 sm:p-8 lg:col-span-7">
              <h3 className="mb-4 text-base font-bold text-[#191919]">
                Yönetime Doğrudan Mesaj Gönderin
              </h3>
              <ContactForm />
            </div>
          )}
        </section>
      );
    }

    case "map": {
      const title = asString(d.title, "Konum Haritası");
      const description = asString(d.description);
      const lat = asNumber(d.lat, 39.603056);
      const lng = asNumber(d.lng, 36.438056);
      const bboxDelta = 0.04;
      const osmEmbed = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - bboxDelta}%2C${lat - bboxDelta}%2C${lng + bboxDelta}%2C${lat + bboxDelta}&layer=mapnik&marker=${lat}%2C${lng}`;
      const googleUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      const osmLink = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`;

      return (
        <section className={`overflow-hidden rounded-2xl border border-[#e6e5e0] bg-white ${fontClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e5e0] p-5 sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-[#191919]">{title}</h2>
              {description && (
                <p className="mt-1 text-xs text-[#666560]">{description}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#f4f3ef]"
              >
                Google Haritalar&apos;da Aç
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={osmLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#f4f3ef]"
              >
                OpenStreetMap
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
          <div className="h-[340px] w-full bg-stone-100 sm:h-[400px]">
            <iframe
              title={title}
              src={osmEmbed}
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      );
    }

    default:
      return null;
  }
}
