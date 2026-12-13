"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  HeartHandshake,
  HelpCircle,
  History,
  Image as ImageIcon,
  Images,
  Landmark,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Mail,
  MapPin,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  GalleryPhoto,
  PageBlock,
  PageBlockType,
  PageConfig,
  PostExtraImage,
  PublishStatus,
  StoreData,
} from "@/lib/types";
import { GALLERY_CATEGORY_ACTIVITY } from "@/lib/gallery";
import {
  BLOCK_TYPE_LABELS,
  extractBlockStyle,
  PageBlocksRenderer,
  PageBlockVisualStyle,
} from "@/components/PageBlocksRenderer";
import { GalleryImagePickerModal } from "./GalleryImagePickerModal";

type ExtendedBlockType = PageBlockType | "condolence_list" | "custom_tabs";

interface BlockTemplateDef {
  type: ExtendedBlockType;
  category: "visual" | "content" | "village";
  label: string;
  description: string;
  defaultData: Record<string, unknown>;
}

const BLOCK_TEMPLATES: BlockTemplateDef[] = [
  {
    type: "hero",
    category: "visual",
    label: "Üst Karşılama Manşeti",
    description: "Sayfanın en üstündeki büyük karşılama başlığı, fotoğraf ve yönlendirme butonları.",
    defaultData: {
      badge: "Sivas • Yıldızeli • Büyükakören",
      title: "Sayfa Başlığı",
      subtitle: "Kısa tanıtım ve açıklama metni.",
      image_url: "/images/katalog/04-kirsal-yasam-tarim/07_geminbeli_manzara.webp",
      image_alt: "Büyükakören Köyü Manzarası",
      primary_label: "Detaylı İncele",
      primary_href: "/koyumuz",
      secondary_label: "İletişim",
      secondary_href: "/iletisim",
    },
  },
  {
    type: "image_text",
    category: "visual",
    label: "Fotoğraf + Yazı Yan Yana",
    description: "Bir tarafta fotoğraf, diğer tarafta başlık, açıklama ve maddeler.",
    defaultData: {
      eyebrow: "Büyükakören",
      title: "Fotoğraflı Tanıtım Bölümü",
      text: "Köyümüz ve derneğimiz hakkında detaylı açıklama metnini buraya yazabilirsiniz.",
      image_url: "/images/katalog/01-koy-cevresi/01_kalekoy_kivsak_arasi_manzara.webp",
      image_alt: "Köyümüzden Görünüm",
      image_position: "left",
      bullets: ["Önemli bilgi maddesi 1", "Önemli bilgi maddesi 2"],
      cta_label: "",
      cta_href: "",
    },
  },
  {
    type: "image",
    category: "visual",
    label: "Tekil Büyük Fotoğraf",
    description: "Tam genişlikte büyük fotoğraf ve altında açıklama yazısı.",
    defaultData: {
      image_url: "/images/katalog/04-kirsal-yasam-tarim/01_sivas_bugday_hasadi.webp",
      alt: "Köy Fotoğrafı",
      caption: "Fotoğraf alt açıklaması",
      attribution: "",
    },
  },
  {
    type: "gallery_preview",
    category: "visual",
    label: "Fotoğraf Galerisi Vitrini",
    description: "Seçtiğiniz albümdeki fotoğrafları sayfada ızgara halinde gösterir.",
    defaultData: {
      eyebrow: "Görsel Arşiv",
      title: "Köyümüzden ve Bölgemizden Kareler",
      limit: 6,
      album: "Tümü",
      more_label: "Tüm Galeriyi Gör",
      more_href: "/galeri",
    },
  },
  {
    type: "rich_text",
    category: "content",
    label: "Zengin Metin & Duyuru Alanı",
    description: "Başlık, alt başlıklar, kalın yazılar ve maddelerden oluşan serbest yazı alanı.",
    defaultData: {
      eyebrow: "Bilgilendirme",
      title: "Yeni Bölüm Başlığı",
      content: "## Alt Başlık\n\nBuraya dilediğiniz açıklamayı, duyuru metnini veya bilgiyi yazabilirsiniz.",
      source_note: "",
    },
  },
  {
    type: "custom_tabs",
    category: "content",
    label: "Özel Sekmeli Bilgi Alanı (Sekmeler)",
    description: "Ziyaretçilerin tıklayarak geçiş yapabileceği sekmeli bilgi ve fotoğraf kutusu.",
    defaultData: {
      eyebrow: "Sekmeli Rehber",
      title: "Özel Bilgi Sekmeleri",
      subtitle: "İlgili başlığa tıklayarak detaylı bilgileri inceleyebilirsiniz.",
      tabs: [
        {
          id: `tab-1`,
          label: "1. Sekme Başlığı",
          badge: "Bilgi",
          title: "Birinci Sekme İçerik Başlığı",
          content: "Bu sekmeye ait detaylı açıklama metnini ve bilgileri buradan düzenleyebilirsiniz.",
          image_url: "/images/katalog/01-koy-cevresi/01_kalekoy_kivsak_arasi_manzara.webp",
          cta_label: "",
          cta_href: "",
        },
        {
          id: `tab-2`,
          label: "2. Sekme Başlığı",
          badge: "Detay",
          title: "İkinci Sekme İçerik Başlığı",
          content: "İkinci sekmenin içeriğini, duyurusunu veya fotoğrafını buradan değiştirebilirsiniz.",
          image_url: "",
          cta_label: "",
          cta_href: "",
        },
      ],
    },
  },
  {
    type: "card_grid",
    category: "content",
    label: "Fotoğraflı Kart Izgarası (2, 3 veya 4'lü Kutu)",
    description: "Yan yana dizilmiş fotoğraflı veya başlıklı bilgi kartları.",
    defaultData: {
      eyebrow: "Öne Çıkanlar",
      title: "Bilgi Kartları Bölümü",
      subtitle: "",
      columns: 3,
      cards: [
        {
          id: `c-1`,
          badge: "01",
          title: "1. Kart Başlığı",
          description: "Kart açıklama yazısı.",
          image_url: "",
          link_label: "",
          link_href: "",
        },
        {
          id: `c-2`,
          badge: "02",
          title: "2. Kart Başlığı",
          description: "Kart açıklama yazısı.",
          image_url: "",
          link_label: "",
          link_href: "",
        },
        {
          id: `c-3`,
          badge: "03",
          title: "3. Kart Başlığı",
          description: "Kart açıklama yazısı.",
          image_url: "",
          link_label: "",
          link_href: "",
        },
      ],
    },
  },
  {
    type: "faq",
    category: "content",
    label: "Sıkça Sorulan Sorular (Açılır-Kapanır)",
    description: "Tıklandığında açılan soru ve cevap listesi.",
    defaultData: {
      eyebrow: "Merak Edilenler",
      title: "Sıkça Sorulan Sorular",
      items: [
        {
          id: `fq-1`,
          question: "Dernek üyeliği veya başvuru nasıl yapılır?",
          answer: "İletişim sayfasındaki form üzerinden veya dernek yönetimimizle irtibata geçerek başvurabilirsiniz.",
        },
      ],
    },
  },
  {
    type: "condolence_list",
    category: "village",
    label: "Cenaze & Taziye İlanları Özel Alanı",
    description: "Yayındaki taziye ve vefat ilanlarını, cenaze vakitlerini ve özel başsağlığı notunu gösterir.",
    defaultData: {
      eyebrow: "Taziye & Vefat Duyuruları",
      title: "Cenaze ve Taziye İlanları",
      description: "Köyümüz halkından ve gurbetteki hemşehrilerimizden vefat duyuruları ve cenaze namazı vakitleri.",
      custom_note: "",
      limit: 20,
      show_prompt: true,
    },
  },
  {
    type: "latest_posts",
    category: "village",
    label: "Son Duyuru, Haber & Faaliyet Listesi",
    description: "Yayınladığınız duyuru, haber veya faaliyetleri otomatik kartlar halinde listeler.",
    defaultData: {
      eyebrow: "Güncel Yayınlar",
      title: "Son Duyuru ve Haberler",
      limit: 6,
      category: "all",
      more_label: "Tüm Duyuruları Gör",
      more_href: "/duyurular",
    },
  },
  {
    type: "stats",
    category: "village",
    label: "Rakamlarla Köyümüz (İstatistik Kutuları)",
    description: "Nüfus, rakım, mesafe veya önemli sayıları 4'lü şerit halinde gösterir.",
    defaultData: {
      eyebrow: "Veriler",
      title: "Rakamlarla Büyükakören",
      subtitle: "",
      items: [
        { id: `st-1`, label: "2025 Nüfusu", value: "449 Kişi", subtext: "TÜİK ADNKS" },
        { id: `st-2`, label: "Rakım", value: "1.276 m", subtext: "Yıldızeli / Sivas" },
        { id: `st-3`, label: "Mesafe", value: "62 km", subtext: "Sivas Merkez" },
        { id: `st-4`, label: "Posta Kodu", value: "58502", subtext: "Alan Kodu: 0346" },
      ],
    },
  },
  {
    type: "timeline",
    category: "village",
    label: "Tarihçe & Yıllara Göre Çizelge",
    description: "Yıl-değer-açıklama formatında nüfus veya tarihçe kutuları.",
    defaultData: {
      eyebrow: "Tarihçe",
      title: "Yıllara Göre Gelişim",
      description: "",
      items: [
        { id: `tl-1`, year: "2025", value: "449 Kişi", note: "Güncel Nüfus", highlight: true },
      ],
    },
  },
  {
    type: "board_members",
    category: "village",
    label: "Dernek Yönetim Kurulu Listesi",
    description: "Ayarlar bölümünde tanımlanan yönetim kurulu üyelerini fotoğraflı olarak gösterir.",
    defaultData: {
      eyebrow: "Yönetim",
      title: "Dernek Yönetim Kurulu",
      description: "Genel kurul kararları doğrultusunda görev yapan yönetim kurulu üyelerimiz.",
    },
  },
  {
    type: "iban_card",
    category: "village",
    label: "Dernek IBAN & Bağış Kartı",
    description: "Tek tıkla kopyalanabilir resmî dernek banka hesabı ve IBAN kutusu.",
    defaultData: {
      eyebrow: "Dayanışma & Aidat",
      title: "Resmî Dernek Banka Hesabı",
      description: "Bağış ve üye aidatı ödemeleriniz için resmî dernek banka hesabımız.",
    },
  },
  {
    type: "contact_card",
    category: "village",
    label: "İletişim Bilgileri & Mesaj Gönderme Formu",
    description: "Dernek adresi, telefonları ve ziyaretçilerin mesaj gönderebileceği iletişim formu.",
    defaultData: {
      title: "İletişim Bilgileri & Mesaj Formu",
      description: "Öneri, talep ve taziye bildirimlerinizi doğrudan yönetime iletebilirsiniz.",
      show_form: true,
    },
  },
  {
    type: "map",
    category: "village",
    label: "Köy Konum Haritası",
    description: "Büyükakören Köyü etkileşimli haritası ve Google Haritalar yol tarifi.",
    defaultData: {
      title: "Büyükakören Köyü Haritası",
      description: "Büyükakören Köyü, Yıldızeli / Sivas",
      lat: 39.603056,
      lng: 36.438056,
      zoom: 13,
    },
  },
  {
    type: "cta",
    category: "village",
    label: "Çağrı & Yönlendirme Kutusu",
    description: "Ziyaretçileri iletişim, bağış veya taziye sayfasına yönlendiren dikkat çekici bant.",
    defaultData: {
      theme: "dark",
      eyebrow: "Dayanışma",
      title: "Derneğimizle İletişime Geçin",
      description: "Görüş, öneri ve fotoğraf paylaşımlarınız için bize yazabilirsiniz.",
      primary_label: "Mesaj Gönder",
      primary_href: "/iletisim",
      secondary_label: "Taziye İlanları",
      secondary_href: "/taziye",
    },
  },
];

// Built-in synthesized fallback pages for core routes if backend store doesn't have them yet
const CORE_ROUTE_FALLBACKS: PageConfig[] = [
  {
    slug: "/duyurular",
    title: "Duyurular & Haberler",
    seo_title: "Duyuru ve Haberler | Büyük Akören Köyü Derneği",
    seo_description:
      "Büyükakören Köyü ve derneğimizden en güncel haberler, resmî açıklamalar ve duyurular.",
    status: "published",
    show_in_menu: true,
    menu_order: 2,
    menu_label: "Duyurular",
    updated_at: new Date().toISOString(),
    revisions: [],
    blocks: [
      {
        id: "duyurular-hero",
        type: "hero",
        visible: true,
        order: 1,
        data: {
          badge: "Dernek Bülteni",
          title: "Duyurular, Haberler ve Açıklamalar",
          subtitle:
            "Büyükakören (Büyük Akören) Köyü ve derneğimizle ilgili tüm güncel gelişmeler, resmî açıklamalar ve duyurular.",
        },
      },
      {
        id: "duyurular-list",
        type: "latest_posts",
        visible: true,
        order: 2,
        data: {
          eyebrow: "Tüm Yayınlar",
          title: "Güncel Duyuru ve Haberler",
          limit: 12,
          category: "all",
          more_label: "Tümünü Listele",
          more_href: "/duyurular",
        },
      },
    ],
  },
  {
    slug: "/taziye",
    title: "Taziye & Vefat İlanları",
    seo_title: "Taziye ve Vefat İlanları | Büyükakören Köyü",
    seo_description:
      "Büyükakören Köyü sakinleri ve hemşehrilerimizin vefat duyuruları, cenaze vakitleri ve taziye mesajları.",
    status: "published",
    show_in_menu: true,
    menu_order: 3,
    menu_label: "Taziye",
    updated_at: new Date().toISOString(),
    revisions: [],
    blocks: [
      {
        id: "taziye-hero",
        type: "hero",
        visible: true,
        order: 1,
        data: {
          badge: "Başsağlığı & Cenaze Vakitleri",
          title: "Taziye ve Vefat İlanları Alanı",
          subtitle:
            "Köyümüzden ve gurbetteki hemşehrilerimizden vefat haberleri, cenaze vakitleri ve taziye duyuruları.",
        },
      },
      {
        id: "taziye-main-list",
        type: "condolence_list" as PageBlockType,
        visible: true,
        order: 2,
        data: {
          eyebrow: "Taziye & Vefat İlanları",
          title: "Güncel Taziye Duyuruları",
          description:
            "Merhum ve merhumelerimize Allah'tan rahmet, kederli ailelerine ve tüm köy halkımıza başsağlığı dileriz.",
          custom_note: "",
          limit: 25,
          show_prompt: true,
        },
      },
    ],
  },
  {
    slug: "/faaliyetler",
    title: "Faaliyet Raporları",
    seo_title: "Faaliyet Raporları ve Projeler | Büyük Akören Köyü",
    seo_description:
      "900 çam fidanı dikimi, köy mezarlığı imece temizliği, Sivas tarih-kültür gezisi ve faaliyet raporları.",
    status: "published",
    show_in_menu: true,
    menu_order: 4,
    menu_label: "Faaliyetler",
    updated_at: new Date().toISOString(),
    revisions: [],
    blocks: [
      {
        id: "faaliyetler-hero",
        type: "hero",
        visible: true,
        order: 1,
        data: {
          badge: "Şeffaflık & Hesap Verebilirlik",
          title: "Faaliyet Raporları ve Köy Çalışmaları",
          subtitle:
            "Derneğimizin Büyükakören köyümüzde hayata geçirdiği projeler, devam eden çalışmalar ve planlanan faaliyetlerin güncel raporları.",
        },
      },
      {
        id: "faaliyetler-list",
        type: "latest_posts",
        visible: true,
        order: 2,
        data: {
          eyebrow: "Proje & Çalışmalar",
          title: "Tamamlanan ve Devam Eden Faaliyetler",
          limit: 12,
          category: "faaliyet",
          more_label: "Tüm Faaliyetler",
          more_href: "/faaliyetler",
        },
      },
    ],
  },
  {
    slug: "/galeri",
    title: "Fotoğraf Galerisi",
    seo_title: "Fotoğraf Galerisi | Büyük Akören, Yıldızeli ve Sivas",
    seo_description:
      "Büyükakören Köyü çevresi, Yıldızeli yaylaları, Sivas tarih-kültür mirası ve kırsal yaşam fotoğraf arşivi.",
    status: "published",
    show_in_menu: true,
    menu_order: 7,
    menu_label: "Galeri",
    updated_at: new Date().toISOString(),
    revisions: [],
    blocks: [
      {
        id: "galeri-hero",
        type: "hero",
        visible: true,
        order: 1,
        data: {
          badge: "Görsel Arşiv",
          title: "Büyük Akören Fotoğraf Galerisi",
          subtitle:
            "Köyümüz, Yıldızeli yaylaları, dernek etkinliklerimiz ve Sivas kültür mirasından fotoğraflar.",
          primary_label: "Köyümüzden Fotoğraf Gönderin",
          primary_href: "/iletisim",
        },
      },
      {
        id: "galeri-grid",
        type: "gallery_preview",
        visible: true,
        order: 2,
        data: {
          eyebrow: "Tüm Albümler",
          title: "Fotoğraf Arşivi",
          limit: 48,
          album: "Tümü",
          more_label: "Tüm Fotoğraflar",
          more_href: "/galeri",
        },
      },
    ],
  },
];

const BG_COLOR_PRESETS = [
  { label: "Saf Beyaz", value: "#ffffff" },
  { label: "Sıcak Krem", value: "#fbfbfa" },
  { label: "Akören Kırmızısı (Açık)", value: "#fdf5f5" },
  { label: "Yayla Yeşili (Açık)", value: "#f2fbf6" },
  { label: "Başak Kehribarı", value: "#fefaf0" },
  { label: "Gök Mavisi (Açık)", value: "#f1f8fe" },
  { label: "Taziye Taş Rengi", value: "#f5f5f4" },
];

const TEXT_COLOR_PRESETS = [
  { label: "Koyu Mürekkep", value: "#191919" },
  { label: "Yumuşak Antrasit", value: "#44433f" },
  { label: "Akören Bordo", value: "#991b1b" },
  { label: "Zümrüt Yeşili", value: "#065f46" },
  { label: "Gece Laciverti", value: "#1e3a8a" },
  { label: "Kehribar Kahve", value: "#92400e" },
];

const ACCENT_COLOR_PRESETS = [
  { label: "Akören Kırmızısı", value: "#b5091a" },
  { label: "Koyu Kurumsal", value: "#191919" },
  { label: "Yayla Yeşili", value: "#047857" },
  { label: "Kehribar Altın", value: "#b45309" },
  { label: "Anadolu Mavisi", value: "#0369a1" },
  { label: "Çivit Moru", value: "#4338ca" },
];

function autoGenerateTurkishSlug(
  title: string,
  existingSlugs: string[]
): string {
  const trMap: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    I: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u",
  };
  const base =
    title
      .trim()
      .split("")
      .map((ch) => trMap[ch] ?? ch)
      .join("")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `sayfa-${Date.now().toString(36)}`;

  let candidate = `/${base}`;
  let counter = 2;
  const set = new Set(existingSlugs.map((s) => s.toLowerCase()));
  while (set.has(candidate)) {
    candidate = `/${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

function cloneTemplate(type: ExtendedBlockType, order: number): PageBlock {
  const tpl =
    BLOCK_TEMPLATES.find((t) => t.type === type) || BLOCK_TEMPLATES[4];
  return {
    id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: tpl.type as PageBlockType,
    visible: true,
    order,
    data: JSON.parse(JSON.stringify(tpl.defaultData)) as Record<string, unknown>,
  };
}

export function PageDesignerTab({
  pages,
  galleryPhotos,
  storeData,
  storeVersion,
  initialSlug,
  onPagesUpdated,
  onRefreshAll,
  notify,
  uploadFile,
}: {
  pages: PageConfig[];
  galleryPhotos: GalleryPhoto[];
  storeData?: StoreData;
  storeVersion: number;
  initialSlug?: string;
  onPagesUpdated: (nextPages: PageConfig[], nextVersion?: number) => void;
  onRefreshAll?: () => Promise<void>;
  notify: (msg: string, err?: boolean) => void;
  uploadFile: (
    file: File,
    opts?: {
      addToGallery?: boolean;
      title?: string;
      album?: string;
      category?: string;
    }
  ) => Promise<string | null>;
}) {
  // Merge backend pages with core route fallbacks so ALL 9+ pages are always editable visually
  const allPages = useMemo(() => {
    const map = new Map<string, PageConfig>();
    pages.forEach((p) => map.set(p.slug, p));
    CORE_ROUTE_FALLBACKS.forEach((fb) => {
      if (!map.has(fb.slug)) {
        map.set(fb.slug, fb);
      }
    });
    const priorityOrder = [
      "/",
      "/dernek",
      "/faaliyetler",
      "/soyumuz",
      "/koyumuz",
      "/duyurular",
      "/galeri",
      "/taziye",
      "/bagis",
      "/iletisim",
    ];
    return Array.from(map.values()).sort((a, b) => {
      const ia = priorityOrder.indexOf(a.slug);
      const ib = priorityOrder.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return (a.menu_order ?? 99) - (b.menu_order ?? 99);
    });
  }, [pages]);

  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || allPages[0]?.slug || "/"
  );
  const [draftPage, setDraftPage] = useState<PageConfig | null>(() => {
    const target =
      allPages.find((p) => p.slug === (initialSlug || "/")) || allPages[0];
    return target ? (JSON.parse(JSON.stringify(target)) as PageConfig) : null;
  });
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    draftPage?.blocks?.[0]?.id || null
  );
  const [inspectorTab, setInspectorTab] = useState<
    "content" | "style" | "settings"
  >("content");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  // Add Section / Tab Modal State
  const [insertModalOrder, setInsertModalOrder] = useState<number | null>(null);

  // Image Picker Modal State (for any block or card or tab)
  const [imagePickerTarget, setImagePickerTarget] = useState<{
    blockId: string;
    fieldKey: string;
    itemIndex?: number;
  } | null>(null);

  // Create New Page Modal State (Automatic URL generation from title!)
  const [creatingNewPage, setCreatingNewPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageShowInMenu, setNewPageShowInMenu] = useState(true);

  useEffect(() => {
    if (initialSlug && initialSlug !== selectedSlug) {
      selectPage(initialSlug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSlug]);

  useEffect(() => {
    const found = allPages.find((p) => p.slug === selectedSlug) || allPages[0];
    if (found && !hasUnsavedChanges) {
      setDraftPage(JSON.parse(JSON.stringify(found)) as PageConfig);
      if (!selectedBlockId && found.blocks?.[0]?.id) {
        setSelectedBlockId(found.blocks[0].id);
      }
    }
  }, [allPages, selectedSlug, hasUnsavedChanges, selectedBlockId]);

  function selectPage(slug: string) {
    if (
      hasUnsavedChanges &&
      !confirm(
        "Kaydedilmemiş değişiklikleriniz var. Kaydetmeden başka sayfaya geçmek istediğinize emin misiniz?"
      )
    ) {
      return;
    }
    setSelectedSlug(slug);
    setHasUnsavedChanges(false);
    const found = allPages.find((p) => p.slug === slug);
    if (found) {
      const cloned = JSON.parse(JSON.stringify(found)) as PageConfig;
      setDraftPage(cloned);
      setSelectedBlockId(cloned.blocks?.[0]?.id || null);
      setInspectorTab("content");
    }
  }

  function updateBlockData(blockId: string, key: string, value: unknown) {
    if (!draftPage) return;
    setHasUnsavedChanges(true);
    setDraftPage({
      ...draftPage,
      blocks: draftPage.blocks.map((b) =>
        b.id === blockId ? { ...b, data: { ...b.data, [key]: value } } : b
      ),
    });
  }

  function updateBlockStyle(
    blockId: string,
    stylePatch: Partial<PageBlockVisualStyle>
  ) {
    if (!draftPage) return;
    setHasUnsavedChanges(true);
    setDraftPage({
      ...draftPage,
      blocks: draftPage.blocks.map((b) => {
        if (b.id !== blockId) return b;
        const currentStyle = extractBlockStyle(b);
        const nextStyle = { ...currentStyle, ...stylePatch };
        return {
          ...b,
          data: {
            ...b.data,
            _style: nextStyle,
          },
        };
      }),
    });
  }

  function moveBlock(idx: number, dir: -1 | 1) {
    if (!draftPage) return;
    const sorted = [...draftPage.blocks].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const tmp = sorted[idx];
    sorted[idx] = sorted[target];
    sorted[target] = tmp;
    const reordered = sorted.map((b, i) => ({ ...b, order: i + 1 }));
    setHasUnsavedChanges(true);
    setDraftPage({ ...draftPage, blocks: reordered });
  }

  function insertBlockAtOrder(type: ExtendedBlockType, targetOrder: number) {
    if (!draftPage) return;
    const sorted = [...draftPage.blocks].sort((a, b) => a.order - b.order);
    const newBlock = cloneTemplate(type, targetOrder);
    const insertIdx = Math.max(0, Math.min(sorted.length, targetOrder - 1));
    sorted.splice(insertIdx, 0, newBlock);
    const reordered = sorted.map((b, i) => ({ ...b, order: i + 1 }));
    setHasUnsavedChanges(true);
    setDraftPage({ ...draftPage, blocks: reordered });
    setSelectedBlockId(newBlock.id);
    setInspectorTab("content");
    setInsertModalOrder(null);
    notify(
      `"${BLOCK_TYPE_LABELS[type] || type}" bölümü sayfaya eklendi. Sağ panelden içeriğini düzenleyebilirsiniz.`
    );
  }

  function duplicateBlock(b: PageBlock) {
    if (!draftPage) return;
    const sorted = [...draftPage.blocks].sort((x, y) => x.order - y.order);
    const idx = sorted.findIndex((x) => x.id === b.id);
    const copy: PageBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: b.type,
      visible: b.visible,
      order: b.order + 1,
      data: JSON.parse(JSON.stringify(b.data)) as Record<string, unknown>,
    };
    sorted.splice(idx + 1, 0, copy);
    const reordered = sorted.map((item, i) => ({ ...item, order: i + 1 }));
    setHasUnsavedChanges(true);
    setDraftPage({ ...draftPage, blocks: reordered });
    setSelectedBlockId(copy.id);
    notify("Bölüm kopyalandı.");
  }

  function deleteBlock(id: string) {
    if (!draftPage) return;
    if (
      !confirm("Bu bölümü sayfadan kaldırmak istediğinize emin misiniz?")
    ) {
      return;
    }
    const remaining = draftPage.blocks
      .filter((b) => b.id !== id)
      .sort((a, b) => a.order - b.order)
      .map((b, i) => ({ ...b, order: i + 1 }));
    setHasUnsavedChanges(true);
    setDraftPage({ ...draftPage, blocks: remaining });
    if (selectedBlockId === id) {
      setSelectedBlockId(remaining[0]?.id || null);
    }
    notify("Bölüm kaldırıldı.");
  }

  function toggleBlockVisible(id: string) {
    if (!draftPage) return;
    setHasUnsavedChanges(true);
    setDraftPage({
      ...draftPage,
      blocks: draftPage.blocks.map((b) =>
        b.id === id ? { ...b, visible: !b.visible } : b
      ),
    });
  }

  async function savePageConfigToServer(pageToSave: PageConfig) {
    setSaving(true);
    try {
      const sortedBlocks = [...pageToSave.blocks]
        .sort((a, b) => a.order - b.order)
        .map((b, idx) => ({ ...b, order: idx + 1 }));

      const res = await fetch("/api/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: pageToSave.slug,
          title: pageToSave.title,
          seo_title: pageToSave.seo_title || "",
          seo_description: pageToSave.seo_description || "",
          og_image: pageToSave.og_image || "",
          status: pageToSave.status,
          show_in_menu: pageToSave.show_in_menu,
          menu_order: pageToSave.menu_order,
          menu_label: pageToSave.menu_label || pageToSave.title,
          blocks: sortedBlocks,
          expected_version: storeVersion,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as {
        page?: PageConfig;
        version?: number;
        error?: string;
      };
      if (!res.ok) {
        notify(
          res.status === 409
            ? j.error ||
                "Başka bir oturumda değişiklik yapılmış. Veriler yenileniyor..."
            : j.error || "Sayfa kaydedilemedi.",
          true
        );
        if (res.status === 409 && onRefreshAll) {
          await onRefreshAll();
        }
        return false;
      }
      if (j.page) {
        const exists = pages.some((p) => p.slug === j.page!.slug);
        const nextPages = exists
          ? pages.map((p) => (p.slug === j.page!.slug ? j.page! : p))
          : [...pages, j.page!];
        onPagesUpdated(nextPages, j.version);
        setDraftPage(j.page);
      }
      setHasUnsavedChanges(false);
      notify(`"${pageToSave.title}" sayfası kaydedildi ve sitede yayınlandı!`);
      return true;
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!draftPage) return;
    await savePageConfigToServer(draftPage);
  }

  async function handleCreateNewPage(e: React.FormEvent) {
    e.preventDefault();
    if (!newPageTitle.trim()) {
      notify("Lütfen yeni sayfa veya sekme adını yazın.", true);
      return;
    }
    const autoSlug = autoGenerateTurkishSlug(
      newPageTitle,
      allPages.map((p) => p.slug)
    );
    const created: PageConfig = {
      slug: autoSlug,
      title: newPageTitle.trim(),
      seo_title: `${newPageTitle.trim()} | Büyük Akören Köyü Derneği`,
      seo_description: "",
      status: "published",
      show_in_menu: newPageShowInMenu,
      menu_order: allPages.length + 10,
      menu_label: newPageTitle.trim(),
      updated_at: new Date().toISOString(),
      revisions: [],
      blocks: [
        cloneTemplate("hero", 1),
        cloneTemplate("rich_text", 2),
      ],
    };
    setCreatingNewPage(false);
    setNewPageTitle("");
    setSelectedSlug(created.slug);
    setDraftPage(created);
    setSelectedBlockId(created.blocks[0].id);
    setHasUnsavedChanges(true);
    await savePageConfigToServer(created);
  }

  async function handleRollback(revisionId: string) {
    if (!draftPage) return;
    if (!confirm("Bu eski sürüme geri dönmek istediğinize emin misiniz?"))
      return;
    setSaving(true);
    try {
      const res = await fetch("/api/pages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rollback",
          slug: draftPage.slug,
          revision_id: revisionId,
          expected_version: storeVersion,
        }),
      });
      const j = (await res.json()) as {
        page?: PageConfig;
        version?: number;
        error?: string;
      };
      if (!res.ok) {
        notify(j.error || "Revizyona dönülemedi.", true);
        return;
      }
      if (j.page) {
        const nextPages = pages.map((p) =>
          p.slug === j.page!.slug ? j.page! : p
        );
        onPagesUpdated(nextPages, j.version);
        setDraftPage(j.page);
        setHasUnsavedChanges(false);
      }
      notify("Seçilen sürüm başarıyla geri yüklendi.");
    } finally {
      setSaving(false);
    }
  }

  function handleImageSelectedFromModal(photo: GalleryPhoto) {
    if (!imagePickerTarget || !draftPage) return;
    const { blockId, fieldKey, itemIndex } = imagePickerTarget;
    const targetBlock = draftPage.blocks.find((b) => b.id === blockId);
    if (!targetBlock) return;

    if (fieldKey === "card_image" && typeof itemIndex === "number") {
      const cards = Array.isArray(targetBlock.data.cards)
        ? [...(targetBlock.data.cards as Record<string, unknown>[])]
        : [];
      if (cards[itemIndex]) {
        cards[itemIndex] = {
          ...cards[itemIndex],
          image_url: photo.image_url,
        };
        updateBlockData(blockId, "cards", cards);
      }
    } else if (fieldKey === "tab_image" && typeof itemIndex === "number") {
      const tabs = Array.isArray(targetBlock.data.tabs)
        ? [...(targetBlock.data.tabs as Record<string, unknown>[])]
        : [];
      if (tabs[itemIndex]) {
        tabs[itemIndex] = {
          ...tabs[itemIndex],
          image_url: photo.image_url,
        };
        updateBlockData(blockId, "tabs", tabs);
      }
    } else {
      updateBlockData(blockId, fieldKey, photo.image_url);
      const altKey = targetBlock.type === "image" ? "alt" : "image_alt";
      if (!targetBlock.data[altKey] && (photo.image_alt || photo.title)) {
        updateBlockData(blockId, altKey, photo.image_alt || photo.title);
      }
    }

    notify(
      `"${photo.title}" fotoğrafı bölüme yerleştirildi. Yayınlamak için 'Değişiklikleri Kaydet & Yayınla' butonuna basabilirsiniz.`
    );
    setImagePickerTarget(null);
  }

  const orderedBlocks = draftPage
    ? [...draftPage.blocks].sort((a, b) => a.order - b.order)
    : [];

  const selectedBlock =
    orderedBlocks.find((b) => b.id === selectedBlockId) ||
    orderedBlocks[0] ||
    null;

  const previewStoreData: StoreData = storeData || {
    posts: [],
    condolences: [],
    gallery_photos: galleryPhotos,
    board_members: [],
    general_assemblies: [],
    contact_messages: [],
    pages: allPages,
    site_settings: {
      association_name: "Büyük Akören Köyü Derneği",
      hero_title: "",
      hero_subtitle: "",
      show_association_phone: true,
    },
  };

  return (
    <div className="mt-5 space-y-4">
      {/* TOP LIVE STUDIO BAR */}
      <div className="sticky top-2 z-40 rounded-2xl border border-[#e6e5e0] bg-white/95 p-3.5 shadow-lg backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Title + Page Selector Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-[#191919] px-3 py-2 text-xs font-bold text-white">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>Canlı Görsel Sayfa Düzenleyici</span>
            </div>

            <select
              aria-label="Düzenlenecek Sayfayı Seçin"
              value={selectedSlug}
              onChange={(e) => selectPage(e.target.value)}
              className="rounded-xl border-2 border-[#191919] bg-white px-3 py-1.5 text-xs font-bold text-[#191919] shadow-2xs focus:outline-none sm:text-sm"
            >
              {allPages.map((p) => (
                <option key={p.slug} value={p.slug}>
                  📄 {p.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setCreatingNewPage((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-2 text-xs font-semibold text-[#191919] hover:border-[#191919] hover:bg-[#f4f3ef]"
            >
              <Plus className="h-3.5 w-3.5" />
              Yeni Sayfa / Sekme Aç
            </button>
          </div>

          {/* Right: Viewport Switcher + Add Section + Save Button */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Viewport Mode Toggle */}
            <div className="hidden items-center rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => setViewportMode("desktop")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewportMode === "desktop"
                    ? "bg-[#191919] text-white"
                    : "text-[#666560] hover:text-[#191919]"
                }`}
                title="Masaüstü Görünümü"
              >
                <Monitor className="h-3.5 w-3.5" />
                Masaüstü
              </button>
              <button
                type="button"
                onClick={() => setViewportMode("mobile")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewportMode === "mobile"
                    ? "bg-[#191919] text-white"
                    : "text-[#666560] hover:text-[#191919]"
                }`}
                title="Cep Telefonu Görünümü"
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobil
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setInsertModalOrder((orderedBlocks.length || 0) + 1)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#b5091a] bg-red-50/70 px-3.5 py-2 text-xs font-bold text-[#b5091a] transition hover:bg-[#b5091a] hover:text-white"
            >
              <Plus className="h-4 w-4" />
              + Yeni Bölüm / Sekme Ekle
            </button>

            {draftPage && (
              <a
                href={draftPage.slug}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-[#e6e5e0] bg-white px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Canlı Sayfayı Gör
              </a>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSavePage()}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition sm:text-sm ${
                hasUnsavedChanges
                  ? "bg-emerald-700 hover:bg-emerald-800 ring-2 ring-emerald-400"
                  : "bg-[#191919] hover:bg-[#333333]"
              } disabled:opacity-60`}
            >
              <Save className="h-4 w-4" />
              {saving
                ? "Kaydediliyor..."
                : hasUnsavedChanges
                ? "Değişiklikleri Kaydet & Yayınla *"
                : "Sayfayı Kaydet & Yayınla"}
            </button>
          </div>
        </div>

        {/* Quick Page Switcher Strip */}
        <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-[#e6e5e0] pt-2.5">
          <span className="shrink-0 text-[11px] font-semibold text-[#666560]">
            Hızlı Sayfa Seçimi:
          </span>
          {allPages.map((p) => {
            const active = p.slug === selectedSlug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => selectPage(p.slug)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-[#b5091a] text-white shadow-2xs"
                    : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#44433f] hover:border-[#191919] hover:text-[#191919]"
                }`}
              >
                {p.title}
              </button>
            );
          })}
        </div>

        {/* Create New Page Form Drawer (100% Automatic Addressing) */}
        {creatingNewPage && (
          <form
            onSubmit={handleCreateNewPage}
            className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3"
          >
            <input
              type="text"
              required
              placeholder="Yeni Sayfa veya Sekme Adı (Örn. Köy Konağı & Misafirhane)"
              value={newPageTitle}
              onChange={(e) => setNewPageTitle(e.target.value)}
              className="min-w-[240px] flex-1 rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
            />
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#191919]">
              <input
                type="checkbox"
                checked={newPageShowInMenu}
                onChange={(e) => setNewPageShowInMenu(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#e6e5e0]"
              />
              Üst Menüde Göster
            </label>
            <button
              type="submit"
              className="rounded-lg bg-[#191919] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#333333]"
            >
              Sayfayı Otomatik Oluştur ve Aç
            </button>
            <button
              type="button"
              onClick={() => setCreatingNewPage(false)}
              className="rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
            >
              İptal
            </button>
          </form>
        )}
      </div>

      {/* Helper Guide Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Nasıl Düzenlenir?</strong> Sol taraftaki{" "}
            <strong>Canlı Sayfa Görünümü</strong> üzerinde değiştirmek istediğiniz{" "}
            <strong>resme, başlığa veya kutuya doğrudan tıklayın</strong>. Sağdaki
            panelden yazısını, fotoğrafını, rengini ve yazı tipini anında değiştirebilirsiniz.
          </span>
        </div>
        <span className="font-mono text-[11px] font-semibold text-amber-800">
          Toplam {orderedBlocks.length} Bölüm
        </span>
      </div>

      {/* MAIN SPLIT WORKSPACE: LIVE CANVAS (LEFT 7 COLS) + INSPECTOR (RIGHT 5 COLS) */}
      {draftPage && (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT: LIVE INTERACTIVE CANVAS */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border-2 border-[#e6e5e0] bg-[#f4f3ef] p-3 sm:p-5">
              {/* Browser Frame Header */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e5e0] bg-white px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="ml-1 font-mono text-[11px] font-semibold text-[#666560]">
                    buyukakoren.vercel.app{draftPage.slug}
                  </span>
                </div>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  Canlı Düzenleme Modu (Tıklayarak Seçin)
                </span>
              </div>

              {/* Actual Rendered Page Canvas */}
              <div
                className={`mx-auto rounded-2xl bg-white p-4 shadow-sm transition-all sm:p-6 ${
                  viewportMode === "mobile" ? "max-w-[410px]" : "w-full"
                }`}
              >
                <PageBlocksRenderer
                  page={draftPage}
                  storeData={previewStoreData}
                  isDonatePage={draftPage.slug === "/bagis"}
                  editable={true}
                  editorCallbacks={{
                    selectedBlockId,
                    onSelectBlock: (blockId, tab) => {
                      setSelectedBlockId(blockId);
                      if (tab) setInspectorTab(tab);
                    },
                    onMoveBlock: moveBlock,
                    onDuplicateBlock: duplicateBlock,
                    onDeleteBlock: deleteBlock,
                    onToggleVisible: toggleBlockVisible,
                    onInsertBlockAt: (orderIdx) =>
                      setInsertModalOrder(orderIdx),
                    onOpenImagePicker: (blockId, fieldKey, cardIndex) => {
                      setSelectedBlockId(blockId);
                      setImagePickerTarget({
                        blockId,
                        fieldKey,
                        itemIndex: cardIndex,
                      });
                    },
                    onInlineTextChange: (blockId, fieldKey, nextVal) => {
                      updateBlockData(blockId, fieldKey, nextVal);
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: CONTEXTUAL INSPECTOR */}
          <div className="sticky top-28 space-y-4 lg:col-span-5 xl:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-[#e6e5e0] bg-white shadow-md">
              {/* Inspector Header & Tabs */}
              <div className="border-b border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-wider text-[#b5091a] uppercase">
                      Seçili Bölüm Düzenleyici
                    </p>
                    <h3 className="truncate text-sm font-bold text-[#191919]">
                      {selectedBlock
                        ? BLOCK_TYPE_LABELS[selectedBlock.type as string] ||
                          selectedBlock.type
                        : "Bölüm Seçilmedi"}
                    </h3>
                  </div>
                  {selectedBlock && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateBlock(selectedBlock)}
                        className="rounded-lg border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
                        title="Bölümü Kopyala"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(selectedBlock.id)}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                        title="Bölümü Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* 3 Inspector Mode Tabs */}
                <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-[#e6e5e0] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setInspectorTab("content")}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      inspectorTab === "content"
                        ? "bg-[#191919] text-white"
                        : "text-[#666560] hover:text-[#191919]"
                    }`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    İçerik & Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab("style")}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      inspectorTab === "style"
                        ? "bg-[#191919] text-white"
                        : "text-[#666560] hover:text-[#191919]"
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Yazı & Renk
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab("settings")}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      inspectorTab === "settings"
                        ? "bg-[#191919] text-white"
                        : "text-[#666560] hover:text-[#191919]"
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Sayfa Ayarı
                  </button>
                </div>
              </div>

              {/* Inspector Body */}
              <div className="max-h-[72vh] overflow-y-auto p-4">
                {inspectorTab === "content" && selectedBlock && (
                  <BlockContentInspector
                    block={selectedBlock}
                    allPages={allPages}
                    galleryPhotos={galleryPhotos}
                    isActivityPage={draftPage.slug === "/faaliyetler"}
                    onUpdate={(k, v) => updateBlockData(selectedBlock.id, k, v)}
                    onOpenPicker={(fieldKey, itemIndex) =>
                      setImagePickerTarget({
                        blockId: selectedBlock.id,
                        fieldKey,
                        itemIndex,
                      })
                    }
                    uploadFile={uploadFile}
                  />
                )}

                {inspectorTab === "style" && selectedBlock && (
                  <BlockStyleInspector
                    block={selectedBlock}
                    onUpdateStyle={(patch) =>
                      updateBlockStyle(selectedBlock.id, patch)
                    }
                  />
                )}

                {inspectorTab === "settings" && (
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-[#191919]">
                        Sayfa Başlığı *
                      </label>
                      <input
                        type="text"
                        value={draftPage.title}
                        onChange={(e) => {
                          setHasUnsavedChanges(true);
                          setDraftPage({ ...draftPage, title: e.target.value });
                        }}
                        className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-bold text-[#191919]">
                          Yayın Durumu
                        </label>
                        <select
                          value={draftPage.status}
                          onChange={(e) => {
                            setHasUnsavedChanges(true);
                            setDraftPage({
                              ...draftPage,
                              status: e.target.value as PublishStatus,
                            });
                          }}
                          className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="published">Yayında (Herkese Açık)</option>
                          <option value="draft">Taslak (Gizli)</option>
                          <option value="archived">Arşiv</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-[#191919]">
                          Menü Sırası
                        </label>
                        <input
                          type="number"
                          value={draftPage.menu_order}
                          onChange={(e) => {
                            setHasUnsavedChanges(true);
                            setDraftPage({
                              ...draftPage,
                              menu_order: Number(e.target.value) || 1,
                            });
                          }}
                          className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3">
                      <label className="flex items-center gap-2 font-semibold text-[#191919]">
                        <input
                          type="checkbox"
                          checked={draftPage.show_in_menu}
                          onChange={(e) => {
                            setHasUnsavedChanges(true);
                            setDraftPage({
                              ...draftPage,
                              show_in_menu: e.target.checked,
                            });
                          }}
                          className="h-4 w-4 rounded border-[#e6e5e0]"
                        />
                        Üst Menüde Göster
                      </label>
                      <input
                        type="text"
                        placeholder="Menüde Görünecek Kısa Ad"
                        value={draftPage.menu_label || ""}
                        onChange={(e) => {
                          setHasUnsavedChanges(true);
                          setDraftPage({
                            ...draftPage,
                            menu_label: e.target.value,
                          });
                        }}
                        className="mt-2 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    {/* Quick Section Outline List */}
                    <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3">
                      <p className="font-bold text-[#191919]">
                        Sayfadaki Bölümlerin Sıralaması ({orderedBlocks.length})
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {orderedBlocks.map((b, i) => (
                          <div
                            key={b.id}
                            onClick={() => {
                              setSelectedBlockId(b.id);
                              setInspectorTab("content");
                            }}
                            className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                              b.id === selectedBlockId
                                ? "border-[#b5091a] bg-red-50/60 font-bold text-[#191919]"
                                : "border-[#e6e5e0] bg-white text-[#44433f]"
                            }`}
                          >
                            <span className="truncate">
                              #{i + 1}{" "}
                              {BLOCK_TYPE_LABELS[b.type as string] || b.type}
                            </span>
                            <div
                              className="flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveBlock(i, -1)}
                                className="rounded p-1 hover:bg-stone-100 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={i === orderedBlocks.length - 1}
                                onClick={() => moveBlock(i, 1)}
                                className="rounded p-1 hover:bg-stone-100 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Revision History */}
                    {draftPage.revisions && draftPage.revisions.length > 0 && (
                      <div className="rounded-xl border border-[#e6e5e0] bg-white p-3">
                        <h4 className="flex items-center gap-1.5 font-bold text-[#191919]">
                          <History className="h-3.5 w-3.5" />
                          Önceki Kayıtlar (Geri Alma)
                        </h4>
                        <div className="mt-2 space-y-1.5">
                          {draftPage.revisions.map((rev) => (
                            <div
                              key={rev.id}
                              className="flex items-center justify-between rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-2.5 py-1.5"
                            >
                              <div>
                                <p className="font-semibold text-[#191919]">
                                  {new Date(rev.saved_at).toLocaleString(
                                    "tr-TR"
                                  )}
                                </p>
                                <p className="text-[10px] text-[#666560]">
                                  {rev.blocks.length} bölüm
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleRollback(rev.id)}
                                className="inline-flex items-center gap-1 rounded border border-[#e6e5e0] bg-white px-2 py-1 text-[11px] font-semibold hover:bg-[#f4f3ef]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Geri Yükle
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Inspector Bottom Sticky Save */}
              <div className="border-t border-[#e6e5e0] bg-[#fbfbfa] p-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSavePage()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#191919] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#333333] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving
                    ? "Kaydediliyor..."
                    : "Değişiklikleri Kaydet & Sitede Yayınla"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* "+ YENİ BÖLÜM / SEKME EKLE" VISUAL BLOCK PICKER MODAL */}
      {insertModalOrder !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setInsertModalOrder(null)}
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#e6e5e0] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e6e5e0] bg-[#fbfbfa] px-5 py-4">
              <div>
                <span className="rounded-full bg-[#b5091a] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                  Yeni Bölüm veya Sekme Ekle
                </span>
                <h2 className="mt-1 text-base font-bold text-[#191919] sm:text-lg">
                  Sayfaya Eklemek İstediğiniz Bölümü Seçin
                </h2>
                <p className="text-xs text-[#666560]">
                  Tıkladığınız bölüm anında sayfanın #{insertModalOrder}. sırasına eklenecektir.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInsertModalOrder(null)}
                className="rounded-lg border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Category 1: Metin & Özel Sekmeler */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-[#b5091a] uppercase">
                  <Layers className="h-4 w-4" />
                  1. Metin, Özel Sekmeler & Bilgi Kartları
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {BLOCK_TEMPLATES.filter((t) => t.category === "content").map(
                    (tpl) => (
                      <button
                        key={tpl.type}
                        type="button"
                        onClick={() =>
                          insertBlockAtOrder(tpl.type, insertModalOrder)
                        }
                        className="flex flex-col justify-between rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition hover:border-[#b5091a] hover:bg-red-50/30 hover:shadow-sm"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#191919]">
                            + {tpl.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#666560]">
                            {tpl.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#b5091a]">
                          Sayfaya Ekle →
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Category 2: Görsel & Fotoğraf */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-emerald-800 uppercase">
                  <ImageIcon className="h-4 w-4" />
                  2. Fotoğraf, Manşet & Galeri Bölümleri
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {BLOCK_TEMPLATES.filter((t) => t.category === "visual").map(
                    (tpl) => (
                      <button
                        key={tpl.type}
                        type="button"
                        onClick={() =>
                          insertBlockAtOrder(tpl.type, insertModalOrder)
                        }
                        className="flex flex-col justify-between rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition hover:border-emerald-700 hover:bg-emerald-50/30 hover:shadow-sm"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#191919]">
                            + {tpl.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#666560]">
                            {tpl.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                          Sayfaya Ekle →
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Category 3: Köy, Taziye, Duyuru & Dernek Özel Bölümleri */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-[#191919] uppercase">
                  <HeartHandshake className="h-4 w-4" />
                  3. Cenaze/Taziye, Duyurular, Yönetim & Köy Özel Bölümleri
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {BLOCK_TEMPLATES.filter((t) => t.category === "village").map(
                    (tpl) => (
                      <button
                        key={tpl.type}
                        type="button"
                        onClick={() =>
                          insertBlockAtOrder(tpl.type, insertModalOrder)
                        }
                        className="flex flex-col justify-between rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition hover:border-[#191919] hover:bg-stone-100/70 hover:shadow-sm"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#191919]">
                            + {tpl.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#666560]">
                            {tpl.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#191919]">
                          Sayfaya Ekle →
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHARED 1-CLICK UPLOAD + GALLERY PICKER MODAL */}
      <GalleryImagePickerModal
        isOpen={imagePickerTarget !== null}
        onClose={() => setImagePickerTarget(null)}
        onSelect={handleImageSelectedFromModal}
        photos={galleryPhotos}
        onPhotoUploaded={onRefreshAll}
      />
    </div>
  );
}

/* ============================================================================
 * RIGHT INSPECTOR: CONTENT & PHOTO EDITOR (HUMAN-FRIENDLY TURKISH CONTROLS)
 * ========================================================================== */
function BlockContentInspector({
  block,
  allPages,
  isActivityPage,
  onUpdate,
  onOpenPicker,
  uploadFile,
}: {
  block: PageBlock;
  allPages: PageConfig[];
  galleryPhotos: GalleryPhoto[];
  isActivityPage: boolean;
  onUpdate: (key: string, val: unknown) => void;
  onOpenPicker: (fieldKey: string, itemIndex?: number) => void;
  uploadFile: (
    file: File,
    opts?: {
      addToGallery?: boolean;
      title?: string;
      album?: string;
      category?: string;
    }
  ) => Promise<string | null>;
}) {
  const d = block.data || {};
  const bType = block.type as string;
  const str = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");

  return (
    <div className="space-y-4 text-xs">
      {/* Eyebrow / Badge & Title */}
      {bType !== "image" && (
        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          {bType !== "map" && bType !== "contact_card" && (
            <div>
              <label className="block font-bold text-[#191919]">
                Üst Küçük Başlık (Etiket)
              </label>
              <input
                type="text"
                placeholder="Örn. Sivas • Yıldızeli • Büyükakören"
                value={bType === "hero" ? str("badge") : str("eyebrow")}
                onChange={(e) =>
                  onUpdate(
                    bType === "hero" ? "badge" : "eyebrow",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-[#191919]">
              Ana Başlık
            </label>
            <input
              type="text"
              placeholder="Bölüm başlığını yazın..."
              value={str("title")}
              onChange={(e) => onUpdate("title", e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm font-semibold"
            />
          </div>

          {(bType === "hero" ||
            bType === "cta" ||
            bType === "stats" ||
            bType === "timeline" ||
            bType === "iban_card" ||
            bType === "board_members" ||
            bType === "contact_card" ||
            bType === "map" ||
            bType === "card_grid" ||
            bType === "custom_tabs" ||
            bType === "condolence_list") && (
            <div>
              <label className="block font-bold text-[#191919]">
                Alt Açıklama Yazısı
              </label>
              <textarea
                rows={3}
                placeholder="Başlığın altında görünecek açıklama..."
                value={str("subtitle") || str("description")}
                onChange={(e) =>
                  onUpdate(
                    bType === "hero" ||
                      bType === "stats" ||
                      bType === "card_grid" ||
                      bType === "custom_tabs"
                      ? "subtitle"
                      : "description",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          )}
        </div>
      )}

      {/* Primary Image Slot (Hero, Image, Image+Text) */}
      {(bType === "hero" || bType === "image" || bType === "image_text") && (
        <div className="space-y-2.5 rounded-xl border border-[#e6e5e0] bg-white p-3.5">
          <div className="flex items-center justify-between">
            <label className="font-bold text-[#191919]">Bölüm Fotoğrafı</label>
            {str("image_url") && (
              <button
                type="button"
                onClick={() => onUpdate("image_url", "")}
                className="text-[11px] font-semibold text-red-600 hover:underline"
              >
                Fotoğrafı Kaldır
              </button>
            )}
          </div>

          {str("image_url") ? (
            <div className="relative overflow-hidden rounded-xl border border-[#e6e5e0] bg-stone-100">
              <img
                src={str("image_url")}
                alt="Önizleme"
                className="h-36 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onOpenPicker("image_url")}
                className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-black/80 py-2 text-xs font-bold text-white shadow-md hover:bg-[#b5091a]"
              >
                <Camera className="h-3.5 w-3.5" />
                Fotoğrafı Değiştir (Yükle veya Seç)
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenPicker("image_url")}
              className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#b5091a]/50 bg-red-50/40 p-5 text-center transition hover:bg-red-50"
            >
              <Camera className="h-6 w-6 text-[#b5091a]" />
              <span className="mt-1.5 text-xs font-bold text-[#191919]">
                + Fotoğraf Yükle veya Galeriden Seç
              </span>
              <span className="mt-0.5 text-[11px] text-[#666560]">
                Tek tıkla bilgisayarınızdan veya galeriden fotoğraf ekleyin
              </span>
            </button>
          )}

          {bType === "image_text" && (
            <div>
              <label className="block font-semibold text-[#191919]">
                Fotoğraf Yönü
              </label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdate("image_position", "left")}
                  className={`rounded-lg border py-1.5 text-xs font-semibold ${
                    str("image_position") !== "right"
                      ? "border-[#191919] bg-[#191919] text-white"
                      : "border-[#e6e5e0] bg-white text-[#191919]"
                  }`}
                >
                  Fotoğraf Solda
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate("image_position", "right")}
                  className={`rounded-lg border py-1.5 text-xs font-semibold ${
                    str("image_position") === "right"
                      ? "border-[#191919] bg-[#191919] text-white"
                      : "border-[#e6e5e0] bg-white text-[#191919]"
                  }`}
                >
                  Fotoğraf Sağda
                </button>
              </div>
            </div>
          )}

          {bType === "image" && (
            <div>
              <label className="block font-semibold text-[#191919]">
                Fotoğraf Alt Yazısı
              </label>
              <input
                type="text"
                placeholder="Fotoğrafın altında görünecek açıklama..."
                value={str("caption")}
                onChange={(e) => onUpdate("caption", e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              />
            </div>
          )}
        </div>
      )}

      {isActivityPage && bType === "hero" && (
        <ActivityImagesEditor
          title={str("title")}
          coverUrl={str("image_url")}
          images={
            Array.isArray(d.extra_images)
              ? (d.extra_images as PostExtraImage[])
              : []
          }
          onImagesChange={(next) => onUpdate("extra_images", next)}
          onCoverChange={(url, alt, nextImages) => {
            onUpdate("image_url", url);
            onUpdate("image_alt", alt);
            onUpdate("extra_images", nextImages);
          }}
          uploadFile={uploadFile}
        />
      )}

      {/* Rich Text / Image+Text Content Body */}
      {(bType === "rich_text" || bType === "image_text") && (
        <div className="space-y-2 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          <label className="block font-bold text-[#191919]">
            Detaylı Yazı / Metin İçeriği
          </label>
          <textarea
            rows={7}
            placeholder="Metninizi buraya yazın..."
            value={bType === "rich_text" ? str("content") : str("text")}
            onChange={(e) =>
              onUpdate(
                bType === "rich_text" ? "content" : "text",
                e.target.value
              )
            }
            className="w-full rounded-lg border border-[#e6e5e0] bg-white p-3 text-xs leading-relaxed"
          />
          {bType === "rich_text" && (
            <div>
              <label className="block font-semibold text-[#666560]">
                Dipnot / Kaynak Notu (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={str("source_note")}
                onChange={(e) => onUpdate("source_note", e.target.value)}
                placeholder="Örn. Kaynak: Dernek Arşivi"
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              />
            </div>
          )}
        </div>
      )}

      {/* Condolence List Special Options */}
      {bType === "condolence_list" && (
        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          <div>
            <label className="block font-bold text-[#191919]">
              Cenaze / Taziye Sayfası Özel Duyuru Notu (İsteğe Bağlı)
            </label>
            <textarea
              rows={3}
              placeholder="Örn. Köy mezarlığımızda bayram arifesinde toplu Kur'an-ı Kerim okunacaktır..."
              value={str("custom_note")}
              onChange={(e) => onUpdate("custom_note", e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white p-2.5 text-xs"
            />
          </div>
          <label className="flex items-center gap-2 font-semibold text-[#191919]">
            <input
              type="checkbox"
              checked={d.show_prompt !== false}
              onChange={(e) => onUpdate("show_prompt", e.target.checked)}
              className="h-4 w-4 rounded border-[#e6e5e0]"
            />
            Alt Kısımda &quot;Taziye Bildirimi İlet&quot; Kutusunu Göster
          </label>
        </div>
      )}

      {/* Latest Posts Filter Options */}
      {bType === "latest_posts" && (
        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          <div>
            <label className="block font-bold text-[#191919]">
              Gösterilecek Duyuru Kategorisi
            </label>
            <select
              value={str("category") || "all"}
              onChange={(e) => onUpdate("category", e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs"
            >
              <option value="all">Tümü (Duyuru + Haber + Faaliyet)</option>
              <option value="duyuru">Yalnızca Duyurular</option>
              <option value="haber">Yalnızca Haberler</option>
              <option value="faaliyet">Yalnızca Faaliyet Raporları</option>
              <option value="aciklama">Yalnızca Resmî Açıklamalar</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#191919]">
              Gösterilecek Kart Sayısı
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={typeof d.limit === "number" ? d.limit : 6}
              onChange={(e) => onUpdate("limit", Number(e.target.value) || 6)}
              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      )}

      {/* Buttons (Hero & CTA) with Automatic Page Target Selector */}
      {(bType === "hero" || bType === "cta") && (
        <div className="space-y-2.5 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          <p className="font-bold text-[#191919]">Yönlendirme Butonları</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] text-[#666560]">
                1. Buton Yazısı
              </label>
              <input
                type="text"
                placeholder="Örn. Köyümüzü Tanıyın"
                value={str("primary_label")}
                onChange={(e) => onUpdate("primary_label", e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#666560]">
                1. Butonun Açacağı Sayfa
              </label>
              <select
                value={str("primary_href") || "/koyumuz"}
                onChange={(e) => onUpdate("primary_href", e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              >
                {allPages.map((pg) => (
                  <option key={pg.slug} value={pg.slug}>
                    {pg.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#666560]">
                2. Buton Yazısı
              </label>
              <input
                type="text"
                placeholder="Örn. İletişim"
                value={str("secondary_label")}
                onChange={(e) => onUpdate("secondary_label", e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#666560]">
                2. Butonun Açacağı Sayfa
              </label>
              <select
                value={str("secondary_href") || "/iletisim"}
                onChange={(e) => onUpdate("secondary_href", e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5"
              >
                {allPages.map((pg) => (
                  <option key={pg.slug} value={pg.slug}>
                    {pg.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* CARD GRID VISUAL EDITOR (WITH PHOTO UPLOAD PER CARD!) */}
      {bType === "card_grid" && (
        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
          <div className="flex items-center justify-between">
            <label className="font-bold text-[#191919]">
              Yan Yana Sütun Sayısı
            </label>
            <div className="flex gap-1">
              {[2, 3, 4].map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => onUpdate("columns", col)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                    (d.columns || 3) === col
                      ? "border-[#191919] bg-[#191919] text-white"
                      : "border-[#e6e5e0] bg-white text-[#191919]"
                  }`}
                >
                  {col}&apos;lü
                </button>
              ))}
            </div>
          </div>

          <CardItemsEditor
            cards={
              Array.isArray(d.cards)
                ? (d.cards as Record<string, unknown>[])
                : []
            }
            allPages={allPages}
            onChange={(next) => onUpdate("cards", next)}
            onPickCardPhoto={(cardIdx) => onOpenPicker("card_image", cardIdx)}
            uploadFile={uploadFile}
          />
        </div>
      )}

      {/* CUSTOM TABS EDITOR (WITH PHOTO UPLOAD PER TAB!) */}
      {bType === "custom_tabs" && (
        <CustomTabsItemsEditor
          tabs={
            Array.isArray(d.tabs) ? (d.tabs as Record<string, unknown>[]) : []
          }
          onChange={(next) => onUpdate("tabs", next)}
          onPickTabPhoto={(tabIdx) => onOpenPicker("tab_image", tabIdx)}
        />
      )}

      {/* STATS / TIMELINE / FAQ STRUCTURED TURKISH EDITORS */}
      {bType === "stats" && (
        <StructuredListEditor
          title="İstatistik / Rakam Kutuları"
          items={
            Array.isArray(d.items) ? (d.items as Record<string, unknown>[]) : []
          }
          fields={[
            { key: "label", label: "Kutu Başlığı (Örn. 2025 Nüfusu)" },
            { key: "value", label: "Büyük Rakam / Değer (Örn. 449 Kişi)" },
            { key: "subtext", label: "Alt Bilgi (Örn. TÜİK Verisi)" },
          ]}
          onChange={(next) => onUpdate("items", next)}
        />
      )}

      {bType === "timeline" && (
        <StructuredListEditor
          title="Tarihçe / Yıl Kutuları"
          items={
            Array.isArray(d.items) ? (d.items as Record<string, unknown>[]) : []
          }
          fields={[
            { key: "year", label: "Yıl / Dönem (Örn. 2025)" },
            { key: "value", label: "Değer (Örn. 449 Kişi)" },
            { key: "note", label: "Açıklama Notu" },
          ]}
          onChange={(next) => onUpdate("items", next)}
        />
      )}

      {bType === "faq" && (
        <StructuredListEditor
          title="Soru ve Cevaplar"
          items={
            Array.isArray(d.items) ? (d.items as Record<string, unknown>[]) : []
          }
          fields={[
            { key: "question", label: "Soru Başlığı" },
            { key: "answer", label: "Cevap Açıklaması", multiline: true },
          ]}
          onChange={(next) => onUpdate("items", next)}
        />
      )}
    </div>
  );
}

function ActivityImagesEditor({
  title,
  coverUrl,
  images,
  onImagesChange,
  onCoverChange,
  uploadFile,
}: {
  title: string;
  coverUrl: string;
  images: PostExtraImage[];
  onImagesChange: (images: PostExtraImage[]) => void;
  onCoverChange: (url: string, alt: string, images: PostExtraImage[]) => void;
  uploadFile: (
    file: File,
    opts?: {
      addToGallery?: boolean;
      title?: string;
      album?: string;
      category?: string;
    }
  ) => Promise<string | null>;
}) {
  async function addFiles(files: FileList | null) {
    if (!files) return;
    const nextImages = [...images];
    for (const file of Array.from(files)) {
      const photoTitle = title || file.name.replace(/\.[^/.]+$/, "");
      const url = await uploadFile(file, {
        addToGallery: true,
        title: photoTitle,
        album: title || "Faaliyet Resimleri",
        category: GALLERY_CATEGORY_ACTIVITY,
      });
      if (!url) continue;
      nextImages.push({
        id: `activity-photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        image_url: url,
        title: photoTitle,
        sort_order: nextImages.length + 1,
      });
    }
    onImagesChange(nextImages);
  }

  function makeCover(index: number) {
    const selected = images[index];
    if (!selected) return;
    const oldCover = coverUrl
      ? {
          id: `activity-cover-${Date.now()}`,
          image_url: coverUrl,
          title: title || "Faaliyet kapağı",
        }
      : null;
    const nextImages = images.filter((_, itemIndex) => itemIndex !== index);
    onCoverChange(selected.image_url, selected.title || title, oldCover ? [oldCover, ...nextImages] : nextImages);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onImagesChange(next.map((image, itemIndex) => ({ ...image, sort_order: itemIndex + 1 })));
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold text-[#191919]">Faaliyet fotoğrafları</p>
          <p className="mt-1 text-[11px] text-[#666560]">Çoklu yükleme, kapak seçimi, sıralama ve silme.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191919] px-3 py-2 text-[11px] font-semibold text-white">
          <Upload className="h-3.5 w-3.5" />Toplu fotoğraf yükle
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void addFiles(event.target.files);
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {images.map((image, index) => (
            <div key={image.id || `${image.image_url}-${index}`} className="overflow-hidden rounded-lg border border-[#e6e5e0] bg-white">
              <img src={image.image_url} alt={image.title || title} className="aspect-[16/10] w-full object-cover" />
              <div className="flex flex-wrap gap-1 p-2">
                <button type="button" onClick={() => makeCover(index)} className="rounded border border-[#e6e5e0] px-1.5 py-1 text-[10px] font-semibold">Kapak yap</button>
                <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} className="rounded border border-[#e6e5e0] px-1.5 py-1 text-[10px] disabled:opacity-30">↑</button>
                <button type="button" onClick={() => moveImage(index, 1)} disabled={index === images.length - 1} className="rounded border border-[#e6e5e0] px-1.5 py-1 text-[10px] disabled:opacity-30">↓</button>
                <button type="button" onClick={() => onImagesChange(images.filter((_, itemIndex) => itemIndex !== index))} className="rounded border border-red-200 px-1.5 py-1 text-[10px] text-red-700">Sil</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * CARD GRID ITEMS EDITOR (TURKISH LABELS + 1-CLICK PHOTO UPLOAD PER CARD)
 * ========================================================================== */
function CardItemsEditor({
  cards,
  allPages,
  onChange,
  onPickCardPhoto,
}: {
  cards: Record<string, unknown>[];
  allPages: PageConfig[];
  onChange: (next: Record<string, unknown>[]) => void;
  onPickCardPhoto: (cardIdx: number) => void;
  uploadFile: (file: File) => Promise<string | null>;
}) {
  function addCard() {
    onChange([
      ...cards,
      {
        id: `c-${Date.now()}`,
        badge: `0${cards.length + 1}`,
        title: "Yeni Kart Başlığı",
        description: "Kart açıklamasını buraya yazın.",
        image_url: "",
        link_label: "",
        link_href: "",
      },
    ]);
  }

  function updateCard(idx: number, key: string, val: unknown) {
    const next = [...cards];
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#191919]">
          Kartlar ({cards.length} Adet)
        </span>
        <button
          type="button"
          onClick={addCard}
          className="inline-flex items-center gap-1 rounded-lg bg-[#191919] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#333333]"
        >
          <Plus className="h-3 w-3" />
          + Yeni Kart Ekle
        </button>
      </div>

      {cards.map((card, idx) => {
        const imgUrl =
          typeof card.image_url === "string" ? card.image_url : "";
        return (
          <div
            key={(card.id as string) || idx}
            className="space-y-2.5 rounded-xl border border-[#e6e5e0] bg-white p-3 shadow-2xs"
          >
            <div className="flex items-center justify-between border-b border-[#e6e5e0] pb-2">
              <span className="font-bold text-[#191919]">
                #{idx + 1}. Kart:{" "}
                {(card.title as string) || "Başlıksız Kart"}
              </span>
              <button
                type="button"
                onClick={() => onChange(cards.filter((_, i) => i !== idx))}
                className="rounded p-1 text-red-600 hover:bg-red-50"
                title="Kartı Sil"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Card Photo Slot */}
            <div>
              {imgUrl ? (
                <div className="relative overflow-hidden rounded-lg border border-[#e6e5e0]">
                  <img
                    src={imgUrl}
                    alt="Kart"
                    className="h-24 w-full object-cover"
                  />
                  <div className="flex gap-1 bg-black/75 p-1.5">
                    <button
                      type="button"
                      onClick={() => onPickCardPhoto(idx)}
                      className="flex-1 rounded bg-white py-1 text-[11px] font-bold text-[#191919]"
                    >
                      Fotoğrafı Değiştir
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCard(idx, "image_url", "")}
                      className="rounded bg-red-600 px-2 py-1 text-[11px] font-bold text-white"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onPickCardPhoto(idx)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cfcec8] bg-[#fbfbfa] py-2 text-xs font-semibold text-[#191919] hover:border-[#b5091a] hover:text-[#b5091a]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  + Karta Fotoğraf Yükle / Seç
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#666560]">
                  Üst Etiket
                </label>
                <input
                  type="text"
                  placeholder="01 / Etiket"
                  value={(card.badge as string) || ""}
                  onChange={(e) => updateCard(idx, "badge", e.target.value)}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1.5 text-xs"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold text-[#666560]">
                  Kart Başlığı *
                </label>
                <input
                  type="text"
                  placeholder="Kart Başlığı"
                  value={(card.title as string) || ""}
                  onChange={(e) => updateCard(idx, "title", e.target.value)}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1.5 text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-[#666560]">
                Kart Açıklaması
              </label>
              <textarea
                rows={2}
                placeholder="Kartın içindeki açıklama metni..."
                value={(card.description as string) || ""}
                onChange={(e) => updateCard(idx, "description", e.target.value)}
                className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#666560]">
                  Buton Yazısı (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  placeholder="Örn. İncele"
                  value={(card.link_label as string) || ""}
                  onChange={(e) => updateCard(idx, "link_label", e.target.value)}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-[#666560]">
                  Açılacak Sayfa
                </label>
                <select
                  value={(card.link_href as string) || ""}
                  onChange={(e) => updateCard(idx, "link_href", e.target.value)}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] bg-white px-2 py-1 text-xs"
                >
                  <option value="">Yönlendirme Yok</option>
                  {allPages.map((pg) => (
                    <option key={pg.slug} value={pg.slug}>
                      {pg.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * CUSTOM TABS ITEMS EDITOR (ADD / EDIT / REMOVE TABS)
 * ========================================================================== */
function CustomTabsItemsEditor({
  tabs,
  onChange,
  onPickTabPhoto,
}: {
  tabs: Record<string, unknown>[];
  onChange: (next: Record<string, unknown>[]) => void;
  onPickTabPhoto: (tabIdx: number) => void;
}) {
  function addTab() {
    onChange([
      ...tabs,
      {
        id: `tab-${Date.now()}`,
        label: `${tabs.length + 1}. Sekme`,
        badge: "Bilgi",
        title: "Yeni Sekme Başlığı",
        content: "Bu sekmenin içeriğini buraya yazabilirsiniz.",
        image_url: "",
      },
    ]);
  }

  function updateTab(idx: number, key: string, val: unknown) {
    const next = [...tabs];
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#191919]">
          Sekmeler ({tabs.length} Adet)
        </span>
        <button
          type="button"
          onClick={addTab}
          className="inline-flex items-center gap-1 rounded-lg bg-[#b5091a] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#991b1b]"
        >
          <Plus className="h-3 w-3" />
          + Yeni Sekme Ekle
        </button>
      </div>

      {tabs.map((tab, idx) => {
        const imgUrl = typeof tab.image_url === "string" ? tab.image_url : "";
        return (
          <div
            key={(tab.id as string) || idx}
            className="space-y-2 rounded-xl border border-[#e6e5e0] bg-white p-3"
          >
            <div className="flex items-center justify-between border-b border-[#e6e5e0] pb-1.5">
              <span className="font-bold text-[#191919]">
                #{idx + 1}. Sekme: {(tab.label as string) || "Sekme"}
              </span>
              <button
                type="button"
                onClick={() => onChange(tabs.filter((_, i) => i !== idx))}
                className="rounded p-1 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-[#666560]">
                Sekme Buton Adı *
              </label>
              <input
                type="text"
                value={(tab.label as string) || ""}
                onChange={(e) => updateTab(idx, "label", e.target.value)}
                className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2.5 py-1.5 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-[#666560]">
                İç Başlık
              </label>
              <input
                type="text"
                value={(tab.title as string) || ""}
                onChange={(e) => updateTab(idx, "title", e.target.value)}
                className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-[#666560]">
                Sekme Açıklama Metni
              </label>
              <textarea
                rows={3}
                value={(tab.content as string) || ""}
                onChange={(e) => updateTab(idx, "content", e.target.value)}
                className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              {imgUrl ? (
                <div className="flex items-center justify-between rounded-lg border border-[#e6e5e0] p-1.5">
                  <img
                    src={imgUrl}
                    alt="Sekme"
                    className="h-12 w-16 rounded object-cover"
                  />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onPickTabPhoto(idx)}
                      className="rounded border border-[#e6e5e0] px-2 py-1 text-[11px] font-semibold"
                    >
                      Değiştir
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTab(idx, "image_url", "")}
                      className="rounded bg-red-50 px-2 py-1 text-[11px] text-red-600"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onPickTabPhoto(idx)}
                  className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[#cfcec8] py-1.5 text-[11px] font-semibold text-[#666560] hover:border-[#b5091a] hover:text-[#b5091a]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  + Sekmeye Fotoğraf Ekle
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * STRUCTURED LIST EDITOR WITH TURKISH LABELS
 * ========================================================================== */
function StructuredListEditor({
  title,
  items,
  fields,
  onChange,
}: {
  title: string;
  items: Record<string, unknown>[];
  fields: { key: string; label: string; multiline?: boolean }[];
  onChange: (next: Record<string, unknown>[]) => void;
}) {
  function addItem() {
    const empty: Record<string, unknown> = { id: `itm-${Date.now()}` };
    for (const f of fields) empty[f.key] = "";
    onChange([...items, empty]);
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#191919]">
          {title} ({items.length})
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 rounded-lg bg-[#191919] px-2.5 py-1 text-[11px] font-bold text-white"
        >
          <Plus className="h-3 w-3" />
          + Yeni Ekle
        </button>
      </div>

      {items.map((item, idx) => (
        <div
          key={(item.id as string) || idx}
          className="space-y-2 rounded-xl border border-[#e6e5e0] bg-white p-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#666560]">
              #{idx + 1}. Öğe
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="rounded p-1 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          {fields.map((f) => (
            <div key={f.key}>
              <label className="block text-[10px] font-semibold text-[#666560]">
                {f.label}
              </label>
              {f.multiline ? (
                <textarea
                  rows={2}
                  value={typeof item[f.key] === "string" ? (item[f.key] as string) : ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, [f.key]: e.target.value };
                    onChange(next);
                  }}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1.5 text-xs"
                />
              ) : (
                <input
                  type="text"
                  value={typeof item[f.key] === "string" ? (item[f.key] as string) : ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, [f.key]: e.target.value };
                    onChange(next);
                  }}
                  className="mt-0.5 w-full rounded border border-[#e6e5e0] px-2 py-1.5 text-xs"
                />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * RIGHT INSPECTOR: TYPOGRAPHY, FONT SIZE, ALIGNMENT & COLOR PALETTE
 * ========================================================================== */
function BlockStyleInspector({
  block,
  onUpdateStyle,
}: {
  block: PageBlock;
  onUpdateStyle: (patch: Partial<PageBlockVisualStyle>) => void;
}) {
  const style = extractBlockStyle(block);

  return (
    <div className="space-y-5 text-xs">
      {/* Font Family */}
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 font-bold text-[#191919]">
          <Type className="h-3.5 w-3.5 text-[#b5091a]" />
          Yazı Tipi Görünümü
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { k: "sans", l: "Düz & Modern", sample: "font-sans" },
            { k: "serif", l: "Klasik Kitap", sample: "font-serif" },
            { k: "mono", l: "Daktilo / Resmî", sample: "font-mono" },
          ].map((f) => (
            <button
              key={f.k}
              type="button"
              onClick={() =>
                onUpdateStyle({
                  fontFamily: f.k as PageBlockVisualStyle["fontFamily"],
                })
              }
              className={`rounded-xl border p-2.5 text-center transition ${
                (style.fontFamily || "sans") === f.k
                  ? "border-[#b5091a] bg-red-50/60 font-bold text-[#191919] ring-1 ring-[#b5091a]"
                  : "border-[#e6e5e0] bg-white text-[#44433f] hover:border-[#191919]"
              } ${f.sample}`}
            >
              <span className="block text-sm">Aa</span>
              <span className="mt-0.5 block text-[10px]">{f.l}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Title Size */}
      <div>
        <label className="mb-1.5 block font-bold text-[#191919]">
          Başlık Boyutu
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { k: "sm", l: "Küçük" },
            { k: "md", l: "Normal" },
            { k: "lg", l: "Büyük" },
            { k: "xl", l: "Dev Manşet" },
          ].map((s) => (
            <button
              key={s.k}
              type="button"
              onClick={() =>
                onUpdateStyle({
                  titleSize: s.k as PageBlockVisualStyle["titleSize"],
                })
              }
              className={`rounded-lg border py-2 text-xs font-semibold ${
                (style.titleSize || "md") === s.k
                  ? "border-[#191919] bg-[#191919] text-white"
                  : "border-[#e6e5e0] bg-white text-[#44433f]"
              }`}
            >
              {s.l}
            </button>
          ))}
        </div>
      </div>

      {/* Body Text Size */}
      <div>
        <label className="mb-1.5 block font-bold text-[#191919]">
          Açıklama / Metin Boyutu
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { k: "sm", l: "Kompakt" },
            { k: "md", l: "Standart" },
            { k: "lg", l: "Geniş & Rahat Okuma" },
          ].map((s) => (
            <button
              key={s.k}
              type="button"
              onClick={() =>
                onUpdateStyle({
                  bodySize: s.k as PageBlockVisualStyle["bodySize"],
                })
              }
              className={`rounded-lg border py-2 text-xs font-semibold ${
                (style.bodySize || "md") === s.k
                  ? "border-[#191919] bg-[#191919] text-white"
                  : "border-[#e6e5e0] bg-white text-[#44433f]"
              }`}
            >
              {s.l}
            </button>
          ))}
        </div>
      </div>

      {/* Text Alignment */}
      <div>
        <label className="mb-1.5 block font-bold text-[#191919]">
          Yazı Hizalaması
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { k: "left", l: "Sola Yaslı", icon: AlignLeft },
            { k: "center", l: "Ortalanmış", icon: AlignCenter },
            { k: "right", l: "Sağa Yaslı", icon: AlignRight },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.k}
                type="button"
                onClick={() =>
                  onUpdateStyle({
                    textAlign: a.k as PageBlockVisualStyle["textAlign"],
                  })
                }
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                  (style.textAlign || "left") === a.k
                    ? "border-[#191919] bg-[#191919] text-white"
                    : "border-[#e6e5e0] bg-white text-[#44433f]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {a.l}
              </button>
            );
          })}
        </div>
      </div>

      {/* Background Color Palette */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="font-bold text-[#191919]">
            Bölüm Arka Plan Rengi
          </label>
          {style.backgroundColor && (
            <button
              type="button"
              onClick={() => onUpdateStyle({ backgroundColor: undefined })}
              className="text-[11px] text-[#666560] underline"
            >
              Varsayılana Dön
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {BG_COLOR_PRESETS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onUpdateStyle({ backgroundColor: c.value })}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs ${
                style.backgroundColor === c.value
                  ? "border-[#b5091a] ring-1 ring-[#b5091a] font-bold"
                  : "border-[#e6e5e0]"
              }`}
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: c.value }}
              />
              <span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Text Color Palette */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="font-bold text-[#191919]">Başlık & Yazı Rengi</label>
          {style.textColor && (
            <button
              type="button"
              onClick={() => onUpdateStyle({ textColor: undefined })}
              className="text-[11px] text-[#666560] underline"
            >
              Sıfırla
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TEXT_COLOR_PRESETS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onUpdateStyle({ textColor: c.value })}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                style.textColor === c.value
                  ? "border-[#b5091a] ring-1 ring-[#b5091a] font-bold"
                  : "border-[#e6e5e0]"
              }`}
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.value }}
              />
              <span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Accent / Button Color Palette */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="font-bold text-[#191919]">
            Vurgu & Buton Rengi
          </label>
          {style.accentColor && (
            <button
              type="button"
              onClick={() => onUpdateStyle({ accentColor: undefined })}
              className="text-[11px] text-[#666560] underline"
            >
              Sıfırla
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ACCENT_COLOR_PRESETS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onUpdateStyle({ accentColor: c.value })}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs ${
                style.accentColor === c.value
                  ? "border-[#b5091a] ring-1 ring-[#b5091a] font-bold"
                  : "border-[#e6e5e0]"
              }`}
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.value }}
              />
              <span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
