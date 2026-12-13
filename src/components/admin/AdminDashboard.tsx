"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  Images,
  LayoutTemplate,
  LogOut,
  Mail,
  Navigation,
  Phone,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { formatDateTR, getCategoryLabel } from "@/lib/format";
import { pageBlocksToActivities, activityAlbumTitle } from "@/lib/activity";
import {
  getGalleryCategory,
  GALLERY_ALBUM_OTHER_ACTIVITY,
  GALLERY_CATEGORY_ACTIVITY,
} from "@/lib/gallery";
import {
  AdminRole,
  BoardGroup,
  BoardMember,
  Condolence,
  ContactMessage,
  GalleryPhoto,
  GeneralAssembly,
  PageConfig,
  Post,
  PostExtraImage,
  PostCategory,
  ProjectStatus,
  PublishStatus,
  SiteSettings,
  StoreData,
} from "@/lib/types";
import { BatchGalleryUploader } from "./BatchGalleryUploader";
import { GalleryImagePickerModal } from "./GalleryImagePickerModal";
import { MarkdownPostEditor } from "./MarkdownPostEditor";
import { MenuFooterTab } from "./MenuFooterTab";
import { PageDesignerTab } from "./PageDesignerTab";
import { UsersAuditTab } from "./UsersAuditTab";
import { GeneralAssembliesEditor } from "./GeneralAssembliesEditor";
import { AdminMediaUploader } from "./AdminMediaUploader";

type TabKey =
  | "posts"
  | "condolences"
  | "gallery"
  | "meetings"
  | "pages"
  | "menu"
  | "settings"
  | "messages"
  | "users";

type AdminMenuItem = {
  key: string;
  label: string;
  description: string;
  tab: TabKey;
  targetPageSlug?: string;
};

const ADMIN_MENU_GROUPS: Array<{ title: string; items: AdminMenuItem[] }> = [
  {
    title: "Site bölümleri",
    items: [
      { key: "home", label: "Ana Sayfa", description: "Ana sayfa bölümlerini ve manşeti düzenleyin.", tab: "pages", targetPageSlug: "/" },
      { key: "association", label: "Derneğimiz", description: "Yönetim kurulunu ve kurum bilgilerini yönetin.", tab: "settings" },
      { key: "assembly", label: "Genel Kurul", description: "Toplantı, kurul listesi ve belgeleri yönetin.", tab: "meetings" },
      { key: "activities", label: "Faaliyetler", description: "Faaliyet raporu ve fotoğraflarını yönetin.", tab: "posts" },
      { key: "announcements", label: "Duyurular", description: "Duyuru ve haberleri yayınlayın.", tab: "posts" },
      { key: "gallery", label: "Galeri", description: "Albüm ve fotoğrafları yönetin.", tab: "gallery" },
      { key: "condolences", label: "Taziye", description: "Taziye ilanlarını yayınlayın veya kaldırın.", tab: "condolences" },
      { key: "contact", label: "Bağış ve İletişim", description: "Bağış bilgileri ve ziyaretçi mesajlarını yönetin.", tab: "messages" },
      { key: "menu", label: "Menü", description: "Site menüsünü ve alt bilgiyi sıralayın.", tab: "menu" },
      { key: "settings", label: "Ayarlar", description: "Site bilgileri, SEO ve yönetim ayarlarını yönetin.", tab: "settings" },
    ],
  },
];

const ADMIN_ADVANCED_ITEMS: AdminMenuItem[] = [
  { key: "designer", label: "Sayfa tasarımcısı", description: "Gelişmiş blok ve sayfa düzenleme araçları.", tab: "pages", targetPageSlug: "/" },
  { key: "users", label: "Kullanıcılar ve kayıtlar", description: "Kullanıcı hesapları ve denetim kayıtları.", tab: "users" },
];

const DEFAULT_POST_CATEGORIES = ["duyuru", "haber", "aciklama", "faaliyet"];
const DEFAULT_GALLERY_CATEGORIES = [
  "Köyümüzden Kareler",
  "Dernek Resimleri",
  "Faaliyet Resimleri",
];

const BOARD_ROLE_PRESETS = [
  "Başkan",
  "Başkan Yardımcısı",
  "Sayman",
  "Genel Sekreter",
  "Asil Üye",
  "Yedek Üye",
  "Denetim Kurulu Başkanı",
  "Denetim Kurulu Üyesi",
];

const BOARD_GROUP_LABELS: Record<BoardGroup, string> = {
  yonetim_asil: "Yönetim Kurulu (Asil)",
  yonetim_yedek: "Yönetim Kurulu (Yedek)",
  denetim_asil: "Denetim Kurulu (Asil)",
  denetim_yedek: "Denetim Kurulu (Yedek)",
};

const PRAYER_TIME_PRESETS = [
  "Öğle Namazına Müteakip",
  "İkindi Namazına Müteakip",
  "Cuma Namazına Müteakip",
  "Sabah Namazına Müteakip",
  "Akşam Namazına Müteakip",
  "Yatsı Namazına Müteakip",
  "Saat Belirtilmeksizin",
];

const CONDOLENCE_MESSAGE_TEMPLATES = [
  {
    title: "Genel Taziye",
    text: "Köyümüz halkından merhuma/merhumeye Allah'tan rahmet, kederli ailesine ve tüm hemşehrilerimize başsağlığı dileriz. Mekânı cennet olsun.",
  },
  {
    title: "İnna Lillahi (Ayetli)",
    text: "İnna lillahi ve inna ileyhi raciun. Köyümüz sakinlerinden merhuma Cenab-ı Hak'tan rahmet, kederli ailesi ve sevenlerine sabr-ı cemil dileriz.",
  },
  {
    title: "Gurbet Taziyesi",
    text: "Gurbette yaşayan köylümüzün vefatını derin bir üzüntüyle öğrenmiş bulunmaktayız. Merhuma Allah'tan rahmet, ailesine ve köylülerimize başsağlığı dileriz.",
  },
  {
    title: "Köy Büyüğü",
    text: "Acı kaybımız. Köyümüzün değerli büyüğüne Allah'tan rahmet, tüm Büyük Akören halkına ve kederli akrabalarına başsağlığı dileriz.",
  },
];

function InlineCategoryCreator({
  value,
  onChange,
  onAdd,
  onCancel,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  onAdd: () => void;
  onCancel: () => void;
  placeholder: string;
}) {
  return (
    <div className="mt-2 flex gap-1.5">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAdd();
          } else if (e.key === "Escape") {
            onCancel();
          }
        }}
        placeholder={placeholder}
        className="flex-1 rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#191919]"
      />
      <button
        type="button"
        onClick={onAdd}
        className="rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#333333]"
      >
        Ekle
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs text-[#666560] hover:bg-[#f4f3ef]"
      >
        İptal
      </button>
    </div>
  );
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AdminDashboard({
  initialData,
  currentUser = {
    username: "admin",
    display_name: "Yönetici",
    role: "yonetici" as AdminRole,
  },
}: {
  initialData: StoreData;
  currentUser?: { username: string; display_name: string; role: AdminRole };
}) {
  const router = useRouter();
  const isManager = currentUser.role === "yonetici";
  const [data, setData] = useState<StoreData>(initialData);
  const [storeVersion, setStoreVersion] = useState<number>(
    initialData.version ?? 1
  );
  const [tab, setTab] = useState<TabKey>("posts");
  const [targetPageSlug, setTargetPageSlug] = useState<string>("/");
  const [advancedMenuOpen, setAdvancedMenuOpen] = useState(false);
  const [activeMenuKey, setActiveMenuKey] = useState<string>("announcements");
  const [missingChecklistDismissed, setMissingChecklistDismissed] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [mobileFormOpen, setMobileFormOpen] = useState<{
    posts: boolean;
    condolences: boolean;
    gallery: boolean;
  }>({ posts: false, condolences: false, gallery: false });
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(
    null
  );
  const [refreshingMessages, setRefreshingMessages] = useState(false);

  useEffect(() => {
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = "Kaydedilmemiş değişiklikleriniz var.";
    }
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [hasUnsavedChanges]);

  function markUnsavedChange(event: React.FormEvent) {
    const target = event.target as HTMLElement;
    if (
      target.matches(
        "input[type='text'], input[type='email'], input[type='url'], input[type='datetime-local'], input[type='file'], textarea, select"
      )
    ) {
      setHasUnsavedChanges(true);
    }
  }

  function openVisualPageEditor(slug: string) {
    setTargetPageSlug(slug);
    setTab("pages");
    const pageMenuKey = slug === "/" ? "home" : slug === "/dernek" ? "association" : undefined;
    if (pageMenuKey) setActiveMenuKey(pageMenuKey);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectAdminMenuItem(item: AdminMenuItem) {
    setActiveMenuKey(item.key);
    setTab(item.tab);
    if (item.targetPageSlug) setTargetPageSlug(item.targetPageSlug);
    if (item.key === "activities") setPostFilter("faaliyet");
    if (item.key === "announcements") setPostFilter("tumu");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function notify(msg: string, err = false) {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3200);
  }

  const refreshMessages = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshingMessages(true);
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (!res.ok) return;
      const m = (await res.json()) as { messages?: ContactMessage[] };
      if (Array.isArray(m.messages)) {
        setData((prev) => ({
          ...prev,
          contact_messages: m.messages!,
        }));
      }
    } catch {
      // Sessiz arka plan yenileme hatasını yoksay
    } finally {
      if (showSpinner) setRefreshingMessages(false);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      void refreshMessages();
    }, 10000);
    const handleFocus = () => {
      void refreshMessages();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshMessages();
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refreshMessages]);

  async function refreshAll() {
    const [pRes, cRes, gRes, sRes, mRes, pgRes, aRes] = await Promise.all([
      fetch("/api/posts?all=1", { cache: "no-store" }),
      fetch("/api/condolences?all=1", { cache: "no-store" }),
      fetch("/api/gallery", { cache: "no-store" }),
      fetch("/api/settings", { cache: "no-store" }),
      fetch("/api/contact", { cache: "no-store" }),
      fetch("/api/pages", { cache: "no-store" }),
      fetch("/api/assemblies", { cache: "no-store" }),
    ]);
    const [p, c, g, s, m, pg, a] = await Promise.all([
      pRes.json(),
      cRes.json(),
      gRes.json(),
      sRes.json(),
      mRes.json(),
      pgRes.json(),
      aRes.json(),
    ]);
    const nextVersion =
      typeof pg.version === "number"
        ? pg.version
        : typeof p.version === "number"
        ? p.version
        : storeVersion;
    setStoreVersion(nextVersion);
    setData({
      version: nextVersion,
      posts: p.posts || [],
      condolences: c.condolences || [],
      gallery_photos: g.gallery_photos || [],
      board_members: s.board_members || [],
      general_assemblies: a.general_assemblies || [],
      site_settings: s.site_settings || initialData.site_settings,
      contact_messages: m.messages || [],
      pages: pg.pages || data.pages || [],
    });
    if (s.site_settings) setSettingsForm(s.site_settings);
    if (Array.isArray(s.board_members)) setBoardForm(s.board_members);
    setHasUnsavedChanges(false);
    router.refresh();
  }

  function handleConflictOrError(res: Response, fallbackMsg: string, errJson?: { error?: string }) {
    if (res.status === 409) {
      notify(
        "Veri başka bir oturumda güncellenmiş (sürüm çakışması). Son veriler yenileniyor...",
        true
      );
      void refreshAll();
      return;
    }
    notify(errJson?.error || fallbackMsg, true);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  async function uploadFile(
    file: File,
    opts?: { addToGallery?: boolean; title?: string; album?: string; year?: string; category?: string; type?: "image" | "doc" }
  ): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    if (opts?.type === "doc") fd.append("type", "doc");
    if (opts?.addToGallery) {
      fd.append("addToGallery", "1");
      if (opts.title) fd.append("title", opts.title);
      if (opts.album) fd.append("album", opts.album);
      if (opts.year) fd.append("year", opts.year);
      if (opts.category) fd.append("category", opts.category);
    }
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) {
      const errJ = (await res.json().catch(() => ({}))) as { error?: string };
      notify(errJ.error || "Dosya yüklenemedi.", true);
      return null;
    }
    const j = (await res.json()) as { url: string; photo?: GalleryPhoto };
    if (j.photo) {
      await refreshAll();
    }
    notify("Dosya başarıyla yüklendi.");
    return j.url;
  }

  // --- POSTS STATE ---
  const [postSearch, setPostSearch] = useState("");
  const [postFilter, setPostFilter] = useState<string>("tumu");
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);
  const [postCategory, setPostCategory] = useState<PostCategory>("duyuru");
  const [addingPostCat, setAddingPostCat] = useState(false);
  const [newPostCatInput, setNewPostCatInput] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postSummary, setPostSummary] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postImage, setPostImage] = useState("");
  const [postExtraImages, setPostExtraImages] = useState<PostExtraImage[]>([]);
  const [postImageAlt, setPostImageAlt] = useState("");
  const [postImgAuthor, setPostImgAuthor] = useState("");
  const [postImgLicense, setPostImgLicense] = useState("");
  const [postImgSource, setPostImgSource] = useState("");
  const [postAttachment, setPostAttachment] = useState("");
  const [postStatus, setPostStatus] = useState<ProjectStatus | "">("");
  const [postPinned, setPostPinned] = useState(false);
  const [postPublished, setPostPublished] = useState(true);
  const [postPublishStatus, setPostPublishStatus] = useState<PublishStatus>("published");
  const [postPublishedAt, setPostPublishedAt] = useState("");
  const [postSeoTitle, setPostSeoTitle] = useState("");
  const [postSeoDesc, setPostSeoDesc] = useState("");

  function appendPostMarkdown(snippet: string) {
    setPostContent((prev) =>
      prev.trim().length > 0 ? `${prev.replace(/\n+$/, "")}\n\n${snippet}` : snippet
    );
  }

  function loadPostForEdit(p: Post) {
    setEditingId(p.id);
    setPostCategory(p.category);
    setPostTitle(p.title);
    setPostSummary(p.summary);
    setPostContent(p.content);
    setPostImage(p.image_url || "");
    setPostExtraImages(Array.isArray(p.extra_images) ? p.extra_images : []);
    setPostImageAlt(p.image_alt || "");
    setPostImgAuthor(p.image_attribution?.author || "");
    setPostImgLicense(p.image_attribution?.license || "");
    setPostImgSource(p.image_attribution?.source_url || "");
    setPostAttachment(p.attachment_url || "");
    setPostStatus(p.project_status || "");
    setPostPinned(p.is_pinned);
    setPostPublished(p.is_published);
    setPostPublishStatus(p.status || (p.is_published ? "published" : "draft"));
    setPostPublishedAt(toDatetimeLocalValue(p.published_at));
    setPostSeoTitle(p.seo_title || "");
    setPostSeoDesc(p.seo_description || "");
    setMobileFormOpen((prev) => ({ ...prev, posts: true }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetPostForm() {
    setEditingId(undefined);
    const activeCat =
      postFilter !== "tumu" && postFilter !== "taslak" ? postFilter : "duyuru";
    setPostCategory(activeCat);
    setPostTitle("");
    setPostSummary("");
    setPostContent("");
    setPostImage("");
    setPostExtraImages([]);
    setPostImageAlt("");
    setPostImgAuthor("");
    setPostImgLicense("");
    setPostImgSource("");
    setPostAttachment("");
    setPostStatus("");
    setPostPinned(false);
    setPostPublished(true);
    setPostPublishStatus("published");
    setPostPublishedAt("");
    setPostSeoTitle("");
    setPostSeoDesc("");
  }

  async function addActivityPhotos(files: FileList | null) {
    if (!files) return;
    let coverSet = Boolean(postImage);
    for (const file of Array.from(files)) {
      const title = postTitle.trim() || file.name.replace(/\.[^/.]+$/, "");
      const url = await uploadFile(file, {
        addToGallery: true,
        title,
        album: postTitle.trim() || "Faaliyet Resimleri",
        category: GALLERY_CATEGORY_ACTIVITY,
      });
      if (!url) continue;
      const image: PostExtraImage = {
        id: `activity-photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        image_url: url,
        title,
        sort_order: postExtraImages.length + 1,
      };
      setPostExtraImages((current) => [...current, image]);
      if (!coverSet) {
        setPostImage(url);
        coverSet = true;
      }
    }
  }

  function makeActivityCover(index: number) {
    const selected = postExtraImages[index];
    if (!selected) return;
    const oldCover = postImage
      ? { id: `activity-cover-${Date.now()}`, image_url: postImage, title: postImageAlt || postTitle || "Faaliyet kapağı" }
      : null;
    const next = postExtraImages.filter((_, itemIndex) => itemIndex !== index);
    setPostImage(selected.image_url);
    setPostImageAlt(selected.title || postTitle);
    setPostExtraImages(oldCover ? [oldCover, ...next] : next);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    const effectivePublished =
      postPublishStatus === "published" && postPublished;
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingId,
        category: postCategory,
        title: postTitle,
        summary: postSummary,
        content: postContent,
        image_url: postImage || null,
        image_alt: postImageAlt || null,
        extra_images: postCategory === "faaliyet" ? postExtraImages : null,
        image_attribution:
          postImgAuthor || postImgLicense || postImgSource
            ? {
                author: postImgAuthor || undefined,
                license: postImgLicense || undefined,
                source_url: postImgSource || undefined,
              }
            : null,
        attachment_url: postAttachment || null,
        project_status:
          postCategory === "faaliyet" && postStatus ? postStatus : null,
        is_pinned: postPinned,
        is_published: effectivePublished,
        status: effectivePublished
          ? "published"
          : postPublishStatus === "archived"
          ? "archived"
          : "draft",
        published_at: postPublishedAt
          ? new Date(postPublishedAt).toISOString()
          : undefined,
        seo_title: postSeoTitle || null,
        seo_description: postSeoDesc || null,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      resetPostForm();
      await refreshAll();
      notify("İçerik kaydedildi.");
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Kayıt sırasında hata oluştu.", errJson);
    }
  }

  async function quickTogglePost(
    p: Post,
    field: "is_pinned" | "is_published"
  ) {
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...p,
        [field]: !p[field],
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      await refreshAll();
      notify(
        field === "is_pinned"
          ? !p.is_pinned
            ? "Duyuru ana sayfaya sabitlendi."
            : "Sabitleme kaldırıldı."
          : !p.is_published
          ? "İçerik yayına alındı."
          : "İçerik taslağa çekildi."
      );
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Güncelleme başarısız.", errJson);
    }
  }

  async function handleDeletePost(id: string) {
    if (!confirm("Bu içeriği silmek istediğinize emin misiniz?")) return;
    await fetch(`/api/posts?id=${id}`, { method: "DELETE" });
    await refreshAll();
    notify("İçerik silindi.");
  }

  const filteredPosts = data.posts.filter((p) => {
    const matchesSearch =
      !postSearch.trim() ||
      p.title.toLowerCase().includes(postSearch.toLowerCase()) ||
      p.summary.toLowerCase().includes(postSearch.toLowerCase());
    const matchesFilter =
      postFilter === "tumu"
        ? true
        : postFilter === "taslak"
        ? !p.is_published
        : p.category === postFilter;
    return matchesSearch && matchesFilter;
  });

  // --- CONDOLENCE STATE ---
  const [editingCondId, setEditingCondId] = useState<string | undefined>(
    undefined
  );
  const [deceasedName, setDeceasedName] = useState("");
  const [ageOrNote, setAgeOrNote] = useState("");
  const [funeralDate, setFuneralDate] = useState("");
  const [condDate, setCondDate] = useState("");
  const [condPrayerTime, setCondPrayerTime] = useState("Öğle Namazına Müteakip");
  const [condPhotoUrl, setCondPhotoUrl] = useState("");
  const [burialPlace, setBurialPlace] = useState("Büyük Akören Köyü Mezarlığı");
  const [condMessage, setCondMessage] = useState(
    "Merhuma/Merhumeye Allah'tan rahmet, kederli ailesine ve tüm hemşehrilerimize başsağlığı dileriz."
  );
  const [relatives, setRelatives] = useState("");
  const [condPublished, setCondPublished] = useState(true);
  const [familyConsentConfirmed, setFamilyConsentConfirmed] = useState(true);

  function applyStructuredFuneralDate(dateStr: string, prayerStr: string) {
    if (!dateStr) return;
    try {
      const [year, month, day] = dateStr.split("-").map(Number);
      const d = new Date(year, month - 1, day);
      const months = [
        "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
        "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
      ];
      const days = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
      const formatted = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} ${days[d.getDay()]}, ${prayerStr}`;
      setFuneralDate(formatted);
    } catch {
      setFuneralDate(`${dateStr}, ${prayerStr}`);
    }
  }

  function loadCondForEdit(c: Condolence) {
    setEditingCondId(c.id);
    setDeceasedName(c.deceased_name);
    setAgeOrNote(c.age_or_note || "");
    setFuneralDate(c.funeral_date);
    setBurialPlace(c.burial_place ?? "");
    setCondMessage(c.message);
    setRelatives(c.relatives || "");
    setCondPhotoUrl(c.image_url || "");
    setCondPublished(c.is_published);
    setFamilyConsentConfirmed(c.family_consent_confirmed !== false);
    setMobileFormOpen((prev) => ({ ...prev, condolences: true }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetCondForm() {
    setEditingCondId(undefined);
    setDeceasedName("");
    setAgeOrNote("");
    setFuneralDate("");
    setCondDate("");
    setCondPrayerTime("Öğle Namazına Müteakip");
    setCondPhotoUrl("");
    setBurialPlace("Büyük Akören Köyü Mezarlığı");
    setCondMessage(
      "Merhuma/Merhumeye Allah'tan rahmet, kederli ailesine ve tüm hemşehrilerimize başsağlığı dileriz."
    );
    setRelatives("");
    setCondPublished(true);
    setFamilyConsentConfirmed(true);
  }

  async function handleSaveCondolence(e: React.FormEvent) {
    e.preventDefault();
    if (condPublished && !familyConsentConfirmed) {
      notify("Taziye ilanı yayınlamak için yakınların rızası onaylanmalıdır.", true);
      return;
    }
    const res = await fetch("/api/condolences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingCondId,
        deceased_name: deceasedName,
        age_or_note: ageOrNote,
        funeral_date: funeralDate,
        burial_place: burialPlace,
        message: condMessage,
        relatives,
        image_url: condPhotoUrl || null,
        is_published: condPublished,
        family_consent_confirmed: familyConsentConfirmed,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      resetCondForm();
      await refreshAll();
      notify("Taziye ilanı kaydedildi.");
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Taziye ilanı kaydedilemedi.", errJson);
    }
  }

  async function toggleCondPublished(c: Condolence) {
    const res = await fetch("/api/condolences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...c,
        is_published: !c.is_published,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      await refreshAll();
      notify(c.is_published ? "Taziye gizlendi." : "Taziye yayınlandı.");
    }
  }

  async function handleDeleteCondolence(id: string) {
    if (!confirm("Bu taziye ilanını silmek istediğinize emin misiniz?")) return;
    await fetch(`/api/condolences?id=${id}`, { method: "DELETE" });
    await refreshAll();
    notify("Taziye ilanı silindi.");
  }

  // --- GALLERY STATE ---
  const [galFilter, setGalFilter] = useState("Tümü");
  const [editingGalId, setEditingGalId] = useState<string | undefined>(
    undefined
  );
  const [galTitle, setGalTitle] = useState("");
  const [galCategory, setGalCategory] = useState("Köyümüzden Kareler");
  const [galAlbum, setGalAlbum] = useState("Köyümüzden Kareler");
  const [addingGalAlbum, setAddingGalAlbum] = useState(false);
  const [newGalAlbumInput, setNewGalAlbumInput] = useState("");
  const [galUrl, setGalUrl] = useState("");
  const [galAlt, setGalAlt] = useState("");
  const [galYear, setGalYear] = useState("2026");
  const [galAuthor, setGalAuthor] = useState("");
  const [galLicense, setGalLicense] = useState("");
  const [galSourceUrl, setGalSourceUrl] = useState("");
  const [newAlbumTitle, setNewAlbumTitle] = useState("");
  const [newAlbumCategory, setNewAlbumCategory] = useState("Dernek Resimleri");
  const [newAlbumCover, setNewAlbumCover] = useState("");

  const postCategories = Array.from(
    new Set([
      ...DEFAULT_POST_CATEGORIES,
      ...(data.site_settings.custom_post_categories || []),
      ...data.posts.map((p) => p.category).filter(Boolean),
    ])
  );

  const galleryCategories = Array.from(
    new Set([
      ...DEFAULT_GALLERY_CATEGORIES,
      ...(data.site_settings.custom_gallery_categories || []),
      ...data.gallery_photos.map((g) => getGalleryCategory(g)).filter(Boolean),
    ])
  );
  const activityAlbumOptions = Array.from(
    new Set([
      GALLERY_ALBUM_OTHER_ACTIVITY,
      ...data.posts
        .filter((post) => post.category === "faaliyet" || post.project_status)
        .map((post) => activityAlbumTitle(post.title)),
      ...pageBlocksToActivities(
        data.pages?.find((page) => page.slug === "/faaliyetler")?.blocks || []
      ).map((activity) => activityAlbumTitle(activity.title)),
      ...(data.site_settings.gallery_albums || [])
        .filter((album) => album.category === GALLERY_CATEGORY_ACTIVITY)
        .map((album) => activityAlbumTitle(album.title)),
      ...data.gallery_photos
        .filter((photo) => getGalleryCategory(photo) === GALLERY_CATEGORY_ACTIVITY)
        .map((photo) => activityAlbumTitle(photo.album)),
    ])
  );

  function galleryAlbumOptions(category: string, currentAlbum?: string): string[] {
    const values = [
      category,
      ...(category === GALLERY_CATEGORY_ACTIVITY ? activityAlbumOptions : []),
      ...(data.site_settings.gallery_albums || [])
        .filter((album) => album.category === category)
        .map((album) => album.title),
      ...data.gallery_photos
        .filter((photo) => getGalleryCategory(photo) === category)
        .map((photo) => photo.album),
      currentAlbum || "",
    ];
    return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
  }

  async function handleAddCustomCategory(kind: "post" | "gallery") {
    const raw = kind === "post" ? newPostCatInput : newGalAlbumInput;
    const trimmed = raw.trim();
    if (!trimmed) return;

    const field =
      kind === "post" ? "custom_post_categories" : "custom_gallery_categories";
    const existingList = kind === "post" ? postCategories : galleryCategories;

    const matched = existingList.find(
      (c) =>
        c.toLocaleLowerCase("tr-TR") === trimmed.toLocaleLowerCase("tr-TR") ||
        getCategoryLabel(c).toLocaleLowerCase("tr-TR") ===
          trimmed.toLocaleLowerCase("tr-TR")
    );
    const targetValue = matched || trimmed;

    if (!matched) {
      const currentCustom = data.site_settings[field] || [];
      const nextSettings: SiteSettings = {
        ...data.site_settings,
        [field]: [...currentCustom, targetValue],
      };
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site_settings: nextSettings }),
      });
      if (!res.ok) {
        notify("Kategori eklenemedi.", true);
        return;
      }
      setSettingsForm((prev) => ({
        ...prev,
        [field]: nextSettings[field],
      }));
      await refreshAll();
      notify(
        kind === "post"
          ? `"${targetValue}" kategorisi eklendi.`
          : `"${targetValue}" albüm kategorisi eklendi.`
      );
    }

    if (kind === "post") {
      setPostCategory(targetValue);
      setPostFilter(targetValue);
      setNewPostCatInput("");
      setAddingPostCat(false);
    } else {
      setGalCategory(targetValue);
      setGalAlbum(targetValue);
      setGalFilter(targetValue);
      setNewGalAlbumInput("");
      setAddingGalAlbum(false);
    }
  }

  async function saveGalleryAlbumDefinition() {
    const title = newAlbumTitle.trim();
    if (!title) return;
    const nextSettings: SiteSettings = {
      ...data.site_settings,
      gallery_albums: [
        ...(data.site_settings.gallery_albums || []),
        {
          id: `album-${Date.now()}`,
          title,
          category: newAlbumCategory,
          cover_url: newAlbumCover || null,
          display_order: (data.site_settings.gallery_albums || []).length + 1,
        },
      ],
    };
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site_settings: nextSettings, expected_version: storeVersion }),
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Albüm tanımı kaydedilemedi.", errJson);
      return;
    }
    setNewAlbumTitle("");
    setNewAlbumCover("");
    await refreshAll();
    notify("Albüm tanımı kaydedildi.");
  }

  function loadGalForEdit(g: GalleryPhoto) {
    setEditingGalId(g.id);
    setGalTitle(g.title);
    setGalCategory(getGalleryCategory(g));
    setGalAlbum(g.album);
    setGalUrl(g.image_url);
    setGalAlt(g.image_alt || "");
    setGalYear(g.taken_year || "");
    setGalAuthor(g.attribution_author || "");
    setGalLicense(g.attribution_license || "");
    setGalSourceUrl(g.source_url || "");
    setMobileFormOpen((prev) => ({ ...prev, gallery: true }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetGalForm() {
    setEditingGalId(undefined);
    setGalTitle("");
    setGalCategory(galFilter !== "Tümü" ? galFilter : "Köyümüzden Kareler");
    setGalAlbum(galFilter !== "Tümü" ? galFilter : "Köyümüzden Kareler");
    setGalUrl("");
    setGalAlt("");
    setGalYear("2026");
    setGalAuthor("");
    setGalLicense("");
    setGalSourceUrl("");
  }

  async function handleSaveGallery(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingGalId,
        title: galTitle,
        album: galCategory === GALLERY_CATEGORY_ACTIVITY ? galAlbum : galAlbum || galCategory,
        category: galCategory,
        image_url: galUrl,
        image_alt: galAlt,
        taken_year: galYear,
        attribution_author: galAuthor,
        attribution_license: galLicense,
        source_url: galSourceUrl,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      resetGalForm();
      await refreshAll();
      notify("Galeri fotoğrafı kaydedildi.");
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Galeri fotoğrafı kaydedilemedi.", errJson);
    }
  }

  async function handleQuickGalleryUpdate(
    photo: GalleryPhoto,
    changes: Partial<Pick<GalleryPhoto, "category" | "album">>
  ) {
    const nextCategory = changes.category || getGalleryCategory(photo);
    const nextAlbum = changes.album || photo.album || nextCategory;
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...photo,
        category: nextCategory,
        album: nextAlbum,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      await refreshAll();
      notify("Fotoğrafın kategori/albüm bilgisi güncellendi.");
      return;
    }
    const errJson = (await res.json().catch(() => ({}))) as { error?: string };
    handleConflictOrError(res, "Fotoğrafın kategori/albüm bilgisi güncellenemedi.", errJson);
  }

  async function handleDeleteGallery(id: string) {
    if (!confirm("Bu fotoğrafı galeriden kaldırmak istediğinize emin misiniz?"))
      return;
    await fetch(`/api/gallery?id=${id}`, { method: "DELETE" });
    await refreshAll();
    notify("Fotoğraf kaldırıldı.");
  }

  const albums = ["Tümü", ...galleryCategories];
  const filteredGallery =
    galFilter === "Tümü"
      ? data.gallery_photos
      : data.gallery_photos.filter((g) => getGalleryCategory(g) === galFilter);

  // --- SETTINGS & BOARD STATE ---
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(
    data.site_settings
  );
  const [boardForm, setBoardForm] = useState<BoardMember[]>(
    data.board_members
  );

  async function handleSaveSettings(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const orderedBoard = boardForm.map((m, i) => ({
      ...m,
      display_order: i + 1,
    }));
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site_settings: settingsForm,
        board_members: orderedBoard,
        expected_version: storeVersion,
      }),
    });
    if (res.ok) {
      await refreshAll();
      notify("Site ayarları ve yönetim kurulu güncellendi.");
    } else {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      handleConflictOrError(res, "Ayarlar kaydedilemedi.", errJson);
    }
  }

  function addBoardMember() {
    setBoardForm((prev) => [
      ...prev,
      {
        id: `bm-${Date.now()}`,
        full_name: "",
        role: "Asil Üye",
        group: "yonetim_asil",
        bio: "",
        photo_url: "",
        display_order: prev.length + 1,
      },
    ]);
  }

  function moveBoardMember(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= boardForm.length) return;
    const copy = [...boardForm];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setBoardForm(copy);
  }

  // --- MESSAGES ---
  const [msgFilter, setMsgFilter] = useState<"all" | "unread" | "read">("all");
  const [msgSearch, setMsgSearch] = useState("");

  async function handleMarkRead(id: string) {
    await fetch(`/api/contact?id=${encodeURIComponent(id)}&is_read=true`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_read: true }),
    });
    await refreshMessages();
    notify("Mesaj okundu olarak işaretlendi.");
  }

  async function handleToggleRead(m: ContactMessage) {
    if (!m.is_read) {
      await handleMarkRead(m.id);
      return;
    }
    const nextRead = !m.is_read;
    await fetch(
      `/api/contact?id=${encodeURIComponent(m.id)}&is_read=${nextRead}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: m.id, is_read: nextRead }),
      }
    );
    await refreshMessages();
    notify("Mesaj okunmadı olarak işaretlendi.");
  }

  async function handleDeleteMessage(id: string) {
    if (!confirm("Bu mesajı silmek istediğinize emin misiniz?")) return;
    await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshMessages();
    notify("Mesaj silindi.");
  }

  const unreadCount = data.contact_messages.filter((m) => !m.is_read).length;
  const readCount = data.contact_messages.length - unreadCount;
  const publishedPostsCount = data.posts.filter((p) => p.is_published).length;
  const filteredMessages = data.contact_messages.filter((m) => {
    if (msgFilter === "unread" && m.is_read) return false;
    if (msgFilter === "read" && !m.is_read) return false;
    if (!msgSearch.trim()) return true;
    const q = msgSearch.toLowerCase();
    return (
      m.sender_name.toLowerCase().includes(q) ||
      (m.sender_phone || "").toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const missingChecklist: string[] = [];
  if (
    !data.site_settings.iban_number?.trim() ||
    /^TR00/i.test(data.site_settings.iban_number.replace(/\s+/g, ""))
  ) {
    missingChecklist.push("Resmî IBAN numarası");
  }
  if (
    !data.site_settings.iban_bank?.trim() ||
    data.site_settings.iban_bank.toLowerCase().includes("panelden")
  ) {
    missingChecklist.push("Banka adı");
  }
  if (
    !data.site_settings.association_email?.trim() ||
    data.site_settings.association_email.includes("buyukakoren.org")
  ) {
    missingChecklist.push("Resmî dernek e-postası");
  }
  const hasRealBoard = (data.board_members || []).some(
    (m) => m.full_name?.trim() && !m.full_name.toLowerCase().includes("panelden")
  );
  if (!hasRealBoard) {
    missingChecklist.push("Yönetim kurulu üyeleri");
  }

  const allAdminMenuItems = [
    ...ADMIN_MENU_GROUPS.flatMap((group) => group.items),
    ...ADMIN_ADVANCED_ITEMS,
  ];
  const activeSection =
    allAdminMenuItems.find((item) => item.key === activeMenuKey) || allAdminMenuItems[0];

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6e5e0] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#666560]">
            B.Akören Yönetim • {currentUser.display_name} ({isManager ? "Tam Yönetici" : "Editör"})
          </p>
          <h1 className="mt-0.5 text-xl font-semibold text-[#191919] sm:text-2xl">
            Yönetici Kontrol Paneli
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            onClick={(event) => {
              if (hasUnsavedChanges && !confirm("Kaydedilmemiş değişiklikleriniz var. Siteyi yine de açmak istiyor musunuz?")) {
                event.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs font-medium text-[#191919] hover:bg-[#fbfbfa]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#666560]" />
            Siteyi Görüntüle
          </Link>
          <button
            type="button"
            onClick={() => {
              if (hasUnsavedChanges && !confirm("Kaydedilmemiş değişiklikleriniz var. Çıkış yapmak istiyor musunuz?")) return;
              void handleLogout();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-2 text-xs font-medium text-[#191919] hover:bg-[#f4f3ef]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış Yap
          </button>
          {hasUnsavedChanges && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
              Kaydedilmedi
            </span>
          )}
        </div>
      </div>

      {/* Quick Control Stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setTab("posts")}
          className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition-colors hover:border-[#cfcec8]"
        >
          <p className="text-xs text-[#666560]">Yayındaki İçerik</p>
          <p className="mt-1 text-2xl font-semibold text-[#191919]">
            {publishedPostsCount}
            <span className="ml-1.5 text-xs font-normal text-[#666560]">
              / {data.posts.length}
            </span>
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab("condolences")}
          className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition-colors hover:border-[#cfcec8]"
        >
          <p className="text-xs text-[#666560]">Taziye İlanı</p>
          <p className="mt-1 text-2xl font-semibold text-[#191919]">
            {data.condolences.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setTab("gallery")}
          className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 text-left transition-colors hover:border-[#cfcec8]"
        >
          <p className="text-xs text-[#666560]">Galeri Görseli</p>
          <p className="mt-1 text-2xl font-semibold text-[#191919]">
            {data.gallery_photos.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("messages");
            void refreshMessages(true);
          }}
          className={`rounded-xl border p-4 text-left transition-colors ${
            unreadCount > 0
              ? "border-[#b5091a] bg-red-50/70 ring-1 ring-[#b5091a]/30"
              : "border-[#e6e5e0] bg-[#fbfbfa] hover:border-[#cfcec8]"
          }`}
        >
          <p className="flex items-center justify-between text-xs font-medium text-[#666560]">
            <span>Gelen Mesajlar</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#b5091a] px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadCount} Yeni
              </span>
            )}
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#191919]">
            {unreadCount}
            <span className="ml-1.5 text-xs font-normal text-[#666560]">
              okunmamış / {data.contact_messages.length} toplam
            </span>
          </p>
        </button>
      </div>

      {toast && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            toast.err
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast.msg}
        </div>
      )}

      {isManager && missingChecklist.length > 0 && !missingChecklistDismissed && (
        <div className="mt-4 flex min-w-0 items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
          <p className="min-w-0 flex-1 truncate">
            <span className="font-semibold">Eksik kurumsal bilgiler ({missingChecklist.length}):</span>{" "}
            {missingChecklist.join(", ")}
          </p>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className="shrink-0 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
          >
            Ayarlara git
          </button>
          <button
            type="button"
            onClick={() => setMissingChecklistDismissed(true)}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-amber-800 hover:bg-amber-100"
            aria-label="Eksik bilgi uyarısını kapat"
            title="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
        <aside className="min-w-0 rounded-2xl border border-[#e6e5e0] bg-[#fbfaf7] p-2 lg:sticky lg:top-24 lg:w-[240px] lg:p-3">
          <div className="mb-3 border-b border-[#e6e5e0] px-2 pb-3">
            <p className="text-xs font-bold text-[#191919]">Site yönetimi</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#666560]">İşinizi seçin; düzenleme alanı sağda açılır.</p>
          </div>
          <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1 lg:block lg:overflow-visible">
            {ADMIN_MENU_GROUPS.map((group) => (
              <div key={group.title} className="min-w-max lg:min-w-0">
                <p className="hidden px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8a8882] lg:block">{group.title}</p>
                <div className="flex gap-2 lg:block lg:space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selectAdminMenuItem(item)}
                      title={item.description}
                      className={`flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors lg:min-h-11 lg:w-full ${
                        item.key === activeMenuKey
                          ? "bg-[#b5091a] text-white"
                          : "text-[#3f3d39] hover:bg-white hover:text-[#b5091a]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 border-t border-[#e6e5e0] pt-2 lg:mt-4 lg:pt-3">
            <button
              type="button"
              onClick={() => setAdvancedMenuOpen((open) => !open)}
              className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-[#3f3d39] hover:bg-white"
              aria-expanded={advancedMenuOpen}
            >
              <span>Gelişmiş</span>
              {advancedMenuOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            {advancedMenuOpen && (
              <div className="no-scrollbar mt-1 flex gap-2 overflow-x-auto border-l-2 border-[#e6e5e0] pl-2 lg:block lg:space-y-1 lg:overflow-visible">
                {ADMIN_ADVANCED_ITEMS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => selectAdminMenuItem(item)}
                    title={item.description}
                    className={`flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs font-semibold lg:w-full ${tab === item.tab ? "bg-[#f4e9e9] text-[#b5091a]" : "text-[#666560] hover:bg-white hover:text-[#191919]"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <div className="min-w-0" onInput={markUnsavedChange} onChange={markUnsavedChange}>
      <div className="hidden">
        {/* Mobile touch indicator and active tab hint */}
        <div className="mb-2 flex items-center justify-between px-1 text-[11px] text-[#666560] sm:hidden">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-[#191919]" />
            Yönetim Sekmeleri ({isManager ? 9 : 6})
          </span>
          <span className="flex items-center gap-0.5 text-[11px] font-medium text-[#8c8b85]">
            Yana kaydırın <ChevronRight className="inline h-3 w-3" />
          </span>
        </div>

        {/* Scrollable Tabs Container */}
        <div className="relative">
          <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto scroll-smooth overscroll-x-contain py-1 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => setTab("posts")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                tab === "posts"
                  ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Duyuru, Haber & Faaliyet ({data.posts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("condolences")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                tab === "condolences"
                  ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
              }`}
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              Taziye İlanları ({data.condolences.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("gallery")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                tab === "gallery"
                  ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
              }`}
            >
              <Images className="h-3.5 w-3.5" />
              Galeri ({data.gallery_photos.length})
            </button>
            {isManager && (
              <button
                type="button"
                onClick={() => setTab("meetings")}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                  tab === "meetings"
                    ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                    : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Genel Kurul ({data.general_assemblies.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab("pages")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all active:scale-95 ${
                tab === "pages"
                  ? "bg-[#b5091a] text-white shadow-sm ring-1 ring-[#b5091a]"
                  : "border border-[#b5091a]/40 bg-red-50/50 text-[#b5091a] hover:border-[#b5091a] hover:bg-red-50"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Canlı Sayfa Düzenleyici
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("messages");
                void refreshMessages(true);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                tab === "messages"
                  ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                  : unreadCount > 0
                  ? "border border-[#b5091a] bg-red-50 text-[#b5091a] font-bold"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Gelen Mesajlar ({data.contact_messages.length})
              {unreadCount > 0 && (
                <span className="ml-0.5 rounded-full bg-[#b5091a] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount} yeni
                </span>
              )}
            </button>
            {isManager && (
              <button
                type="button"
                onClick={() => setTab("menu")}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                  tab === "menu"
                    ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                    : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
                }`}
              >
                <Navigation className="h-3.5 w-3.5" />
                Menü & Alt Bilgi
              </button>
            )}
            {isManager && (
              <button
                type="button"
                onClick={() => setTab("settings")}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                  tab === "settings"
                    ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                    : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                Ayarlar & Yönetim
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab("users")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all active:scale-95 ${
                tab === "users"
                  ? "bg-[#191919] text-white shadow-sm ring-1 ring-[#191919]"
                  : "border border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:border-[#d0cfc9] hover:text-[#191919]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              {isManager ? "Kullanıcılar & Kayıtlar" : "Hesabım"}
            </button>
          </div>
          {/* Subtle right-edge fade indicator on mobile to cue scrollable overflow */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white via-white/80 to-transparent sm:hidden" />
        </div>
      </div>


      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e5e0] bg-white p-4 shadow-sm sm:p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#b5091a]">{activeSection.label}</p>
          <p className="mt-1 text-sm text-[#666560]">{activeSection.description}</p>
        </div>
        {tab === "posts" && (
          <button type="button" onClick={() => { resetPostForm(); setMobileFormOpen((current) => ({ ...current, posts: true })); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b5091a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8f1423]"><Plus className="h-4 w-4" />Ekle</button>
        )}
        {tab === "condolences" && (
          <button type="button" onClick={() => { resetCondForm(); setMobileFormOpen((current) => ({ ...current, condolences: true })); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b5091a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8f1423]"><Plus className="h-4 w-4" />Ekle</button>
        )}
        {tab === "gallery" && (
          <button type="button" onClick={() => { resetGalForm(); setMobileFormOpen((current) => ({ ...current, gallery: true })); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b5091a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8f1423]"><Plus className="h-4 w-4" />Ekle</button>
        )}
        {tab === "pages" && <button type="button" onClick={() => openVisualPageEditor(targetPageSlug)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b5091a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8f1423]"><Plus className="h-4 w-4" />Bölüm ekle</button>}
        {tab === "messages" && <button type="button" onClick={() => void refreshMessages(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#e6e5e0] bg-[#fbfaf7] px-4 py-2.5 text-sm font-bold text-[#191919] hover:bg-white"><RefreshCw className="h-4 w-4" />Yenile</button>}
      </div>

      {/* TAB 1: POSTS */}
      {tab === "posts" && (
        <div className="mt-6 space-y-5 sm:mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#44433f]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#b5091a]" />
              <span>
                <strong>Duyurular & Faaliyetler Sayfa Tasarımı:</strong> Sayfanın üst başlığını değiştirmek veya sayfaya yeni özel sekme/bölüm eklemek için canlı düzenleyiciyi kullanabilirsiniz.
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openVisualPageEditor("/duyurular")}
                className="rounded-lg border border-[#b5091a] bg-white px-3 py-1.5 text-xs font-bold text-[#b5091a] hover:bg-[#b5091a] hover:text-white"
              >
                ✏️ Duyurular Sayfasını Canlı Düzenle & Bölüm Ekle →
              </button>
              <button
                type="button"
                onClick={() => openVisualPageEditor("/faaliyetler")}
                className="rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef]"
              >
                ✏️ Faaliyetler Sayfasını Düzenle →
              </button>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() =>
                setMobileFormOpen((prev) => ({ ...prev, posts: !prev.posts }))
              }
              className="flex w-full items-center justify-between rounded-xl border border-[#e6e5e0] bg-[#191919] px-4 py-3 text-sm font-medium text-white lg:hidden"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                {editingId ? "İçerik Düzenleme Formu" : "Yeni İçerik Formunu Aç / Kapat"}
              </span>
              {mobileFormOpen.posts ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            <form
              onSubmit={handleSavePost}
              className={`${
                mobileFormOpen.posts ? "mt-3 block" : "hidden"
              } space-y-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 sm:p-5 lg:mt-0 lg:block`}
            >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#191919]">
                {editingId ? "İçeriği Düzenle" : "Yeni İçerik Ekle"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetPostForm}
                  className="text-xs text-[#666560] underline"
                >
                  Yeni Kayda Geç
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-[#191919]">
                    Tür / Kategori
                  </label>
                  <button
                    type="button"
                    onClick={() => setAddingPostCat((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1f4d36] hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    Yeni Kategori
                  </button>
                </div>
                <select
                  value={postCategory}
                  onChange={(e) => {
                    if (e.target.value === "__new__") {
                      setAddingPostCat(true);
                    } else {
                      setPostCategory(e.target.value as PostCategory);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                >
                  {postCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryLabel(cat)}
                    </option>
                  ))}
                  <option value="__new__">+ Yeni Kategori Ekle...</option>
                </select>
                {addingPostCat && (
                  <InlineCategoryCreator
                    value={newPostCatInput}
                    onChange={setNewPostCatInput}
                    onAdd={() => handleAddCustomCategory("post")}
                    onCancel={() => {
                      setAddingPostCat(false);
                      setNewPostCatInput("");
                    }}
                    placeholder="Yeni kategori adı..."
                  />
                )}
              </div>

              {postCategory === "faaliyet" && (
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Proje Durumu
                  </label>
                  <select
                    value={postStatus}
                    onChange={(e) =>
                      setPostStatus(e.target.value as ProjectStatus | "")
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Seçiniz</option>
                    <option value="planlandi">Planlandı</option>
                    <option value="devam_ediyor">Devam Ediyor</option>
                    <option value="tamamlandi">Tamamlandı</option>
                  </select>
                </div>
              )}
            </div>

            {postCategory === "faaliyet" && (
              <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#191919]">Faaliyet fotoğrafları</h3>
                    <p className="mt-1 text-xs text-[#666560]">Birden çok fotoğraf seçin; ilk fotoğraf kapak olur. Sıralama ve kapak seçimi burada yapılır.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191919] px-3 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />Toplu fotoğraf yükle
                    <input type="file" multiple accept="image/*" className="hidden" onChange={(event) => { void addActivityPhotos(event.target.files); event.currentTarget.value = ""; }} />
                  </label>
                </div>
                {postExtraImages.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {postExtraImages.map((image, index) => (
                      <div key={image.id || `${image.image_url}-${index}`} className="overflow-hidden rounded-lg border border-[#e6e5e0] bg-white">
                        <img src={image.image_url} alt={image.title || postTitle} className="aspect-[16/10] w-full object-cover" />
                        <div className="space-y-2 p-2">
                          <p className="truncate text-xs font-semibold text-[#191919]">{image.title || "Faaliyet fotoğrafı"}</p>
                          <div className="flex flex-wrap gap-1">
                            <button type="button" onClick={() => makeActivityCover(index)} className="rounded border border-[#e6e5e0] px-2 py-1 text-[10px] font-semibold">Kapak yap</button>
                            <button type="button" disabled={index === 0} onClick={() => setPostExtraImages((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })} className="rounded border border-[#e6e5e0] px-2 py-1 text-[10px] disabled:opacity-30">↑</button>
                            <button type="button" disabled={index === postExtraImages.length - 1} onClick={() => setPostExtraImages((current) => { const next = [...current]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; })} className="rounded border border-[#e6e5e0] px-2 py-1 text-[10px] disabled:opacity-30">↓</button>
                            <button type="button" onClick={() => setPostExtraImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded border border-red-200 px-2 py-1 text-[10px] text-red-700">Sil</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Başlık *
              </label>
              <input
                type="text"
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Örn. Köy Yolu Çalışması Hakkında Duyuru"
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Kısa Özet *
              </label>
              <textarea
                required
                rows={2}
                value={postSummary}
                onChange={(e) => setPostSummary(e.target.value)}
                placeholder="Kartlarda görünecek 1-2 cümlelik özet..."
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#191919]">
                Detaylı İçerik *
              </label>
              <MarkdownPostEditor
                value={postContent}
                onChange={setPostContent}
                rows={8}
                required
                placeholder="Haberin veya açıklamanın tam metnini giriniz..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Duyuru Fotoğrafı (Bilgisayardan Yükle veya Galeriden Seç)
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#333333]">
                  <Upload className="h-3.5 w-3.5" />
                  Fotoğraf Yükle
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f, {
                          addToGallery: true,
                          title: postTitle || f.name,
                          album: postCategory === "faaliyet" ? (postTitle || "Faaliyet Resimleri") : "Dernek Resimleri",
                          category: postCategory === "faaliyet" ? GALLERY_CATEGORY_ACTIVITY : "Dernek Resimleri",
                        });
                        if (url) setPostImage(url);
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setIsGalleryPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-2 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef] hover:border-[#191919] transition"
                >
                  <Images className="h-4 w-4 text-[#191919]" />
                  Görsel Galerisinden Seç ({data.gallery_photos.length} Fotoğraf)
                </button>
                {postImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setPostImage("");
                      setPostImageAlt("");
                      setPostImgAuthor("");
                      setPostImgLicense("");
                      setPostImgSource("");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-100 transition"
                  >
                    Fotoğrafı Kaldır
                  </button>
                )}
              </div>
              <GalleryImagePickerModal
                isOpen={isGalleryPickerOpen}
                onClose={() => setIsGalleryPickerOpen(false)}
                onSelect={(photo) => {
                  setPostImage(photo.image_url);
                  if (!postImageAlt && (photo.image_alt || photo.title)) {
                    setPostImageAlt(photo.image_alt || photo.title);
                  }
                  if (photo.attribution_author) setPostImgAuthor(photo.attribution_author);
                  if (photo.attribution_license) setPostImgLicense(photo.attribution_license);
                  if (photo.source_url) setPostImgSource(photo.source_url);
                  notify(`"${photo.title}" görseli seçildi.`);
                }}
                photos={data.gallery_photos}
                selectedImageUrl={postImage}
                onPhotoUploaded={refreshAll}
              />
              {postImage && (
                <div className="mt-2 space-y-2">
                  <div className="overflow-hidden rounded-lg border border-[#e6e5e0] bg-white p-1">
                    <img
                      src={postImage}
                      alt={postImageAlt || "Önizleme"}
                      className="h-28 w-full rounded object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Görsel açıklaması (isteğe bağlı)"
                    value={postImageAlt}
                    onChange={(e) => setPostImageAlt(e.target.value)}
                    className="w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Ek Belge / Dosya (İsteğe Bağlı)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3.5 py-2 text-xs font-semibold hover:bg-[#f4f3ef]">
                  <Upload className="h-3.5 w-3.5" />
                  {postAttachment ? "Belgeyi Değiştir" : "+ Belge Seç ve Yükle"}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f);
                        if (url) setPostAttachment(url);
                      }
                    }}
                  />
                </label>
                {postAttachment && (
                  <button
                    type="button"
                    onClick={() => setPostAttachment("")}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700"
                  >
                    Belgeyi Kaldır
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  Yayın Durumu
                </label>
                <select
                  value={postPublishStatus}
                  onChange={(e) => {
                    const val = e.target.value as PublishStatus;
                    setPostPublishStatus(val);
                    setPostPublished(val === "published");
                  }}
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs"
                >
                  <option value="published">Yayında</option>
                  <option value="draft">Taslak</option>
                  <option value="archived">Arşiv</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  Yayın Tarihi (İleri tarihli planlama)
                </label>
                <input
                  type="datetime-local"
                  value={postPublishedAt}
                  onChange={(e) => setPostPublishedAt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-[#191919]">
                <input
                  type="checkbox"
                  checked={postPinned}
                  onChange={(e) => setPostPinned(e.target.checked)}
                  className="h-4 w-4 rounded border-[#e6e5e0]"
                />
                Ana sayfanın en üstüne sabitle (Acil / Önemli Duyuru)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#191919]">
                <input
                  type="checkbox"
                  checked={postPublished}
                  onChange={(e) => {
                    const chk = e.target.checked;
                    setPostPublished(chk);
                    setPostPublishStatus(chk ? "published" : "draft");
                  }}
                  className="h-4 w-4 rounded border-[#e6e5e0]"
                />
                Hemen yayınla (İşaret kaldırılırsa taslak olarak saklanır)
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#191919] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333333]"
            >
              <Plus className="h-4 w-4" />
              {editingId ? "Değişiklikleri Kaydet" : "Kaydet ve Yayınla"}
            </button>
          </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {/* Search & Filter Controls */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4">
              <div className="relative">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#666560]" />
                <input
                  type="text"
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  placeholder="Başlık veya özet içinde ara..."
                  className="w-full rounded-lg border border-[#e6e5e0] bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#191919]"
                />
              </div>
              <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {[
                  { k: "tumu", l: "Tümü" },
                  ...postCategories.map((c) => ({
                    k: c,
                    l: getCategoryLabel(c),
                  })),
                  { k: "taslak", l: "Taslaklar" },
                ].map((f) => (
                  <button
                    key={f.k}
                    type="button"
                    onClick={() => {
                      setPostFilter(f.k);
                      if (!editingId && f.k !== "tumu" && f.k !== "taslak") {
                        setPostCategory(f.k);
                      }
                    }}
                    className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                      postFilter === f.k
                        ? "bg-[#191919] text-white"
                        : "border border-[#e6e5e0] bg-white text-[#666560] hover:text-[#191919]"
                    }`}
                  >
                    {f.l}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAddingPostCat((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-[#cfcec8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1f4d36] hover:border-[#1f4d36] hover:bg-[#f4f7f5]"
                >
                  <Plus className="h-3 w-3" />
                  Yeni Kategori
                </button>
              </div>
              {addingPostCat && (
                <InlineCategoryCreator
                  value={newPostCatInput}
                  onChange={setNewPostCatInput}
                  onAdd={() => handleAddCustomCategory("post")}
                  onCancel={() => {
                    setAddingPostCat(false);
                    setNewPostCatInput("");
                  }}
                  placeholder="Yeni kategori adı yazın..."
                />
              )}
            </div>

            {filteredPosts.length === 0 ? (
              <div className="rounded-xl border border-[#e6e5e0] bg-white p-8 text-center text-sm text-[#666560]">
                Aramanızla eşleşen içerik bulunamadı.
              </div>
            ) : (
              filteredPosts.map((p) => (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:gap-4 ${
                    p.is_published
                      ? "border-[#e6e5e0] bg-white"
                      : "border-dashed border-[#cfcec8] bg-[#fbfbfa]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#666560]">
                      <span className="rounded bg-[#f4f3ef] px-2 py-0.5 font-medium text-[#191919]">
                        {getCategoryLabel(p.category)}
                      </span>
                      {p.is_pinned && (
                        <span className="rounded bg-[#191919] px-2 py-0.5 text-white">
                          Sabit
                        </span>
                      )}
                      {!p.is_published && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                          Taslak
                        </span>
                      )}
                      <span>{formatDateTR(p.published_at)}</span>
                    </div>
                    <p className="mt-1.5 font-semibold text-[#191919]">
                      {p.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#666560]">
                      {p.summary}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-[#e6e5e0] pt-2.5 sm:border-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => quickTogglePost(p, "is_pinned")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium ${
                        p.is_pinned
                          ? "border-[#191919] bg-[#191919] text-white"
                          : "border-[#e6e5e0] text-[#666560] hover:bg-[#fbfbfa]"
                      }`}
                      title={p.is_pinned ? "Sabitlemeyi Kaldır" : "Sabitle"}
                    >
                      <Pin className="h-3.5 w-3.5" />
                      <span className="sm:hidden">Sabitle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => quickTogglePost(p, "is_published")}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-[#666560] hover:bg-[#fbfbfa] hover:text-[#191919]"
                      title={p.is_published ? "Taslağa Çek" : "Yayınla"}
                    >
                      {p.is_published ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      <span className="sm:hidden">
                        {p.is_published ? "Yayında" : "Taslak"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPostForEdit(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-[#666560] hover:bg-[#fbfbfa] hover:text-[#191919]"
                      title="Düzenle"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span className="sm:hidden">Düzenle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                      title="Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="sm:hidden">Sil</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONDOLENCES */}
      {tab === "condolences" && (
        <div className="mt-6 space-y-5 sm:mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#44433f]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#b5091a]" />
              <span>
                <strong>Cenaze & Taziye Sayfası Tasarımı:</strong> Taziye sayfasına özel bilgilendirme kutusu, mezarlık haritası veya yeni sekme/bölüm eklemek için canlı düzenleyiciyi açın.
              </span>
            </div>
            <button
              type="button"
              onClick={() => openVisualPageEditor("/taziye")}
              className="rounded-lg border border-[#b5091a] bg-white px-3 py-1.5 text-xs font-bold text-[#b5091a] hover:bg-[#b5091a] hover:text-white"
            >
              ✏️ Cenaze / Taziye Sayfasını Canlı Düzenle & Bölüm Ekle →
            </button>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() =>
                setMobileFormOpen((prev) => ({
                  ...prev,
                  condolences: !prev.condolences,
                }))
              }
              className="flex w-full items-center justify-between rounded-xl border border-[#e6e5e0] bg-[#191919] px-4 py-3 text-sm font-medium text-white lg:hidden"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                {editingCondId
                  ? "Taziye Düzenleme Formu"
                  : "Yeni Taziye Formunu Aç / Kapat"}
              </span>
              {mobileFormOpen.condolences ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            <form
              onSubmit={handleSaveCondolence}
              className={`${
                mobileFormOpen.condolences ? "mt-3 block" : "hidden"
              } space-y-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 sm:p-5 lg:mt-0 lg:block`}
            >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#191919]">
                {editingCondId ? "Taziye İlanını Düzenle" : "Yeni Taziye İlanı Ekle"}
              </h2>
              {editingCondId && (
                <button
                  type="button"
                  onClick={resetCondForm}
                  className="text-xs text-[#666560] underline"
                >
                  Vazgeç
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Merhum / Merhume Adı Soyadı *
              </label>
              <input
                type="text"
                required
                value={deceasedName}
                onChange={(e) => setDeceasedName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Lakap / Kısa Bilgi
              </label>
              <input
                type="text"
                value={ageOrNote}
                onChange={(e) => setAgeOrNote(e.target.value)}
                placeholder="Örn. Büyükakören Köyü sakinlerinden"
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Merhum / Merhume Fotoğrafı (İsteğe Bağlı)
              </label>
              <div className="mt-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3.5 py-2 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef]">
                  <Upload className="h-3.5 w-3.5" />
                  {condPhotoUrl ? "Fotoğrafı Değiştir" : "+ Fotoğraf Seç ve Yükle"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f);
                        if (url) setCondPhotoUrl(url);
                      }
                    }}
                  />
                </label>
              </div>
              {condPhotoUrl && (
                <div className="mt-2 flex items-center justify-between rounded-lg border border-[#e6e5e0] bg-white p-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={condPhotoUrl}
                      alt={deceasedName || "Merhum Fotoğrafı"}
                      className="h-12 w-12 rounded-lg object-cover border border-[#e6e5e0]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#191919]">
                        {deceasedName || "Merhum / Merhume Fotoğrafı"}
                      </p>
                      <p className="text-[11px] text-[#666560]">Fotoğraf ilana eklendi</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCondPhotoUrl("")}
                    className="rounded p-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    Kaldır
                  </button>
                </div>
              )}
            </div>

            {/* Structured Funeral Date & Prayer Time Selector */}
            <div className="space-y-2.5 rounded-xl border border-[#e6e5e0] bg-white p-3.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#191919]">
                  <Clock className="h-3.5 w-3.5 text-[#191919]" />
                  Cenaze Tarihi ve Vakti (Yapılandırılmış) *
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date().toISOString().split("T")[0];
                      setCondDate(today);
                      applyStructuredFuneralDate(today, condPrayerTime);
                    }}
                    className="rounded border border-[#e6e5e0] bg-[#fbfbfa] px-2 py-0.5 text-[10px] font-medium text-[#191919] hover:bg-[#f4f3ef]"
                  >
                    Bugün
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const tomorrow = new Date(Date.now() + 86400000)
                        .toISOString()
                        .split("T")[0];
                      setCondDate(tomorrow);
                      applyStructuredFuneralDate(tomorrow, condPrayerTime);
                    }}
                    className="rounded border border-[#e6e5e0] bg-[#fbfbfa] px-2 py-0.5 text-[10px] font-medium text-[#191919] hover:bg-[#f4f3ef]"
                  >
                    Yarın
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-medium text-[#666560]">
                    Tarih Seçici
                  </span>
                  <input
                    type="date"
                    value={condDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCondDate(val);
                      applyStructuredFuneralDate(val, condPrayerTime);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs text-[#191919]"
                  />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#666560]">
                    Namaz Vakti Seçici
                  </span>
                  <select
                    value={condPrayerTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCondPrayerTime(val);
                      applyStructuredFuneralDate(condDate, val);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs text-[#191919]"
                  >
                    {PRAYER_TIME_PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-[#666560]">
                  İlanda Görünecek Metin (İsteğe bağlı serbest düzenleme)
                </span>
                <input
                  type="text"
                  required
                  value={funeralDate}
                  onChange={(e) => setFuneralDate(e.target.value)}
                  placeholder="Örn. 14 Kasım, Öğle namazına müteakip"
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Defin Yeri
              </label>
              <input
                type="text"
                value={burialPlace}
                onChange={(e) => setBurialPlace(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>

            {/* Condolence Message & Templates */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <label className="block text-xs font-medium text-[#191919]">
                  Taziye Mesajı
                </label>
                <span className="text-[11px] text-[#666560]">
                  Hazır Şablonlar:
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CONDOLENCE_MESSAGE_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.title}
                    type="button"
                    onClick={() => setCondMessage(tmpl.text)}
                    className="rounded-md border border-[#e6e5e0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#191919] hover:bg-[#f4f3ef] transition"
                    title={tmpl.text}
                  >
                    {tmpl.title}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={condMessage}
                onChange={(e) => setCondMessage(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Yakınları / İlanı Veren
              </label>
              <input
                type="text"
                value={relatives}
                onChange={(e) => setRelatives(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-start gap-2 text-xs font-medium text-[#191919]">
                <input
                  type="checkbox"
                  required={condPublished}
                  checked={familyConsentConfirmed}
                  onChange={(e) => setFamilyConsentConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#e6e5e0]"
                />
                <span>Merhum/merhume yakınlarının açık rızası alındı (Zorunlu)</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#191919]">
                <input
                  type="checkbox"
                  checked={condPublished}
                  onChange={(e) => setCondPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-[#e6e5e0]"
                />
                Sitede yayında göster
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#191919] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333333]"
            >
              {editingCondId ? "Güncelle" : "Taziye İlanını Yayınla"}
            </button>
          </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#191919]">
              Mevcut Taziye İlanları
            </h2>
            {data.condolences.map((c) => (
              <div
                key={c.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:gap-4 ${
                  c.is_published
                    ? "border-[#e6e5e0] bg-white"
                    : "border-dashed border-[#cfcec8] bg-[#fbfbfa]"
                }`}
              >
                <div className="flex items-start gap-3">
                  {c.image_url && (
                    <img
                      src={c.image_url}
                      alt={c.deceased_name}
                      className="h-11 w-11 shrink-0 rounded-lg object-cover border border-[#e6e5e0]"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#191919]">
                        {c.deceased_name}
                      </p>
                      {!c.is_published && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          Gizli
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#666560]">
                      {[c.funeral_date, c.burial_place].filter(Boolean).join(" • ")}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-[#e6e5e0] pt-2.5 sm:border-0 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => toggleCondPublished(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-[#666560] hover:bg-[#fbfbfa]"
                    title={c.is_published ? "Gizle" : "Yayınla"}
                  >
                    {c.is_published ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span className="sm:hidden">
                      {c.is_published ? "Yayında" : "Gizli"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadCondForEdit(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-[#666560] hover:bg-[#fbfbfa]"
                    title="Düzenle"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span className="sm:hidden">Düzenle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCondolence(c.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    title="Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="sm:hidden">Sil</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* TAB 3: GALLERY */}
      {tab === "gallery" && (
        <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-4">
            {/* Multi-file Batch Upload Component */}
            <BatchGalleryUploader
              category={galCategory}
              album={galAlbum}
              year={galYear}
              author={galAuthor}
              license={galLicense}
              expectedVersion={storeVersion}
              onUploadComplete={refreshAll}
              notify={notify}
            />

            <div className="rounded-xl border border-[#e6e5e0] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#191919]">Yeni albüm tanımla</h3>
              <p className="mt-1 text-xs text-[#666560]">Albüm adı ve kapak fotoğrafı belirleyin. Faaliyet albümleri ayrıca faaliyet kaydından otomatik oluşur.</p>
              <input value={newAlbumTitle} onChange={(e) => setNewAlbumTitle(e.target.value)} placeholder="Örn. İstanbul İftar" className="mt-3 w-full rounded-lg border border-[#e6e5e0] px-3 py-2 text-sm" />
              <select value={newAlbumCategory} onChange={(e) => setNewAlbumCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm">
                {DEFAULT_GALLERY_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e6e5e0] px-3 py-2 text-xs font-semibold"><Upload className="h-3.5 w-3.5" />Kapak seç<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { const url = await uploadFile(file); if (url) setNewAlbumCover(url); } }} /></label>
                {newAlbumCover && <img src={newAlbumCover} alt="Albüm kapağı" className="h-10 w-14 rounded object-cover" />}
                <button type="button" onClick={() => void saveGalleryAlbumDefinition()} className="rounded-lg bg-[#191919] px-3 py-2 text-xs font-semibold text-white">Albümü Kaydet</button>
              </div>
              {(data.site_settings.gallery_albums || []).length > 0 && <div className="mt-3 space-y-1">{(data.site_settings.gallery_albums || []).map((album) => <div key={album.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#fbfbfa] px-2.5 py-1.5 text-xs"><span className="truncate">{album.title} • {album.category}</span><button type="button" onClick={async () => { const nextSettings = { ...data.site_settings, gallery_albums: (data.site_settings.gallery_albums || []).filter((item) => item.id !== album.id) }; await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ site_settings: nextSettings, expected_version: storeVersion }) }); await refreshAll(); }} className="shrink-0 text-red-700 underline">Sil</button></div>)}</div>}
            </div>

            <button
              type="button"
              onClick={() =>
                setMobileFormOpen((prev) => ({
                  ...prev,
                  gallery: !prev.gallery,
                }))
              }
              className="flex w-full items-center justify-between rounded-xl border border-[#e6e5e0] bg-[#191919] px-4 py-3 text-sm font-medium text-white lg:hidden"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                {editingGalId
                  ? "Fotoğraf Düzenleme Formu"
                  : "Tekil Fotoğraf Ekle / Düzenle"}
              </span>
              {mobileFormOpen.gallery ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            <form
              onSubmit={handleSaveGallery}
              className={`${
                mobileFormOpen.gallery ? "mt-3 block" : "hidden"
              } space-y-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 sm:p-5 lg:mt-0 lg:block`}
            >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#191919]">
                {editingGalId ? "Fotoğrafı Düzenle" : "Tekil Fotoğraf Ekle / Düzenle"}
              </h2>
              {editingGalId && (
                <button
                  type="button"
                  onClick={resetGalForm}
                  className="text-xs text-[#666560] underline"
                >
                  Vazgeç
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Fotoğraf Başlığı *
              </label>
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[#191919]">
                  Galeri kategorisi
                </label>
                <button
                  type="button"
                  onClick={() => setAddingGalAlbum((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1f4d36] hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Yeni Kategori
                </button>
              </div>
              <select
                value={galCategory}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    setAddingGalAlbum(true);
                  } else {
                    setGalCategory(e.target.value);
                    setGalAlbum(e.target.value);
                  }
                }}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              >
                {galleryCategories.map((alb) => (
                  <option key={alb} value={alb}>
                    {alb}
                  </option>
                ))}
                <option value="__new__">+ Yeni Kategori / Albüm Ekle...</option>
              </select>
              {galCategory === GALLERY_CATEGORY_ACTIVITY && (
                <div className="mt-2">
                  <label className="block text-xs font-medium text-[#191919]">Faaliyet albümü</label>
                  <select
                    value={galAlbum}
                    onChange={(e) => setGalAlbum(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Faaliyet seçin</option>
                    {activityAlbumOptions.map((album) => <option key={album} value={album}>{album}</option>)}
                  </select>
                </div>
              )}
              {addingGalAlbum && (
                <InlineCategoryCreator
                  value={newGalAlbumInput}
                  onChange={setNewGalAlbumInput}
                  onAdd={() => handleAddCustomCategory("gallery")}
                  onCancel={() => {
                    setAddingGalAlbum(false);
                    setNewGalAlbumInput("");
                  }}
                  placeholder="Yeni albüm / kategori adı..."
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Yıl / Dönem
              </label>
              <input
                type="text"
                value={galYear}
                onChange={(e) => setGalYear(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#191919]">
                Fotoğraf Dosyası Seçin *
              </label>
              <div className="mt-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e6e5e0] bg-white px-3.5 py-2 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef]">
                  <Upload className="h-3.5 w-3.5" />
                  {galUrl ? "Başka Fotoğraf Seç" : "+ Bilgisayardan / Telefondan Fotoğraf Seç"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f);
                        if (url) setGalUrl(url);
                      }
                    }}
                  />
                </label>
              </div>
              {galUrl && (
                <div className="mt-2 overflow-hidden rounded-lg border border-[#e6e5e0] bg-white p-1">
                  <img
                    src={galUrl}
                    alt={galAlt || "Önizleme"}
                    className="h-32 w-full rounded object-cover"
                  />
                </div>
              )}
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#191919] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333333]"
            >
              {editingGalId ? "Fotoğrafı Güncelle" : "Galeriye Ekle"}
            </button>
          </form>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3">
              <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {albums.map((alb) => (
                  <button
                    key={alb}
                    type="button"
                    onClick={() => {
                      setGalFilter(alb);
                      if (!editingGalId && alb !== "Tümü") {
                        setGalAlbum(alb);
                      }
                    }}
                    className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
                      galFilter === alb
                        ? "bg-[#191919] text-white"
                        : "border border-[#e6e5e0] bg-white text-[#666560] hover:text-[#191919]"
                    }`}
                  >
                    {alb}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAddingGalAlbum((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-[#cfcec8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1f4d36] hover:border-[#1f4d36] hover:bg-[#f4f7f5]"
                >
                  <Plus className="h-3 w-3" />
                  Yeni Kategori
                </button>
              </div>
              {addingGalAlbum && (
                <InlineCategoryCreator
                  value={newGalAlbumInput}
                  onChange={setNewGalAlbumInput}
                  onAdd={() => handleAddCustomCategory("gallery")}
                  onCancel={() => {
                    setAddingGalAlbum(false);
                    setNewGalAlbumInput("");
                  }}
                  placeholder="Yeni albüm / kategori adı yazın..."
                />
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {filteredGallery.map((g) => (
                <div
                  key={g.id}
                  className="overflow-hidden rounded-xl border border-[#e6e5e0] bg-white"
                >
                  <img
                    src={g.image_url}
                    alt={g.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#191919]">
                        {g.title}
                      </p>
                      <p className="text-xs text-[#666560]">
                        {g.album} {g.taken_year ? `• ${g.taken_year}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => loadGalForEdit(g)}
                        className="rounded-md border border-[#e6e5e0] p-2 text-[#666560] hover:bg-[#fbfbfa]"
                        title="Düzenle"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        className="rounded-md border border-[#e6e5e0] p-2 text-red-600 hover:bg-red-50"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 border-t border-[#e6e5e0] bg-[#fbfbfa] p-3 sm:grid-cols-2">
                    <label className="text-[10px] font-semibold text-[#666560]">
                      Kategori
                      <select
                        aria-label={`${g.title} kategorisi`}
                        value={getGalleryCategory(g)}
                        onChange={(event) => {
                          const nextCategory = event.target.value;
                          const currentAlbum = g.album || "";
                          const nextAlbum =
                            nextCategory === GALLERY_CATEGORY_ACTIVITY
                              ? activityAlbumOptions.includes(currentAlbum)
                                ? currentAlbum
                                : GALLERY_ALBUM_OTHER_ACTIVITY
                              : nextCategory;
                          void handleQuickGalleryUpdate(g, {
                            category: nextCategory,
                            album: nextAlbum,
                          });
                        }}
                        className="mt-1 w-full rounded-md border border-[#e6e5e0] bg-white px-2 py-1.5 text-xs font-medium text-[#191919]"
                      >
                        {galleryCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[10px] font-semibold text-[#666560]">
                      Albüm
                      <select
                        aria-label={`${g.title} albümü`}
                        value={g.album || getGalleryCategory(g)}
                        onChange={(event) =>
                          void handleQuickGalleryUpdate(g, {
                            album: event.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-md border border-[#e6e5e0] bg-white px-2 py-1.5 text-xs font-medium text-[#191919]"
                      >
                        {galleryAlbumOptions(getGalleryCategory(g), g.album).map(
                          (album) => (
                            <option key={album} value={album}>
                              {album}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {isManager && tab === "meetings" && (
        <GeneralAssembliesEditor
          initialAssemblies={data.general_assemblies}
          storeVersion={storeVersion}
          uploadFile={uploadFile}
          notify={notify}
          onSaved={(assemblies, version) => {
            setData((prev) => ({ ...prev, general_assemblies: assemblies }));
            if (typeof version === "number") setStoreVersion(version);
            setHasUnsavedChanges(false);
          }}
          onDirty={() => setHasUnsavedChanges(true)}
        />
      )}

      {/* TAB: PAGE DESIGNER */}
      {tab === "pages" && (
        <PageDesignerTab
          pages={data.pages || []}
          galleryPhotos={data.gallery_photos}
          storeData={data}
          storeVersion={storeVersion}
          initialSlug={targetPageSlug}
          onPagesUpdated={(nextPages, nextVer) => {
            setData((prev) => ({ ...prev, pages: nextPages }));
            if (typeof nextVer === "number") setStoreVersion(nextVer);
            router.refresh();
          }}
          onRefreshAll={refreshAll}
          notify={notify}
          uploadFile={uploadFile}
        />
      )}

      {/* TAB: MENU & FOOTER */}
      {isManager && tab === "menu" && (
        <MenuFooterTab
          settings={settingsForm}
          setSettings={setSettingsForm}
          pages={data.pages || []}
          onSave={handleSaveSettings}
        />
      )}

      {/* TAB 4: SETTINGS & BOARD */}
      {isManager && tab === "settings" && (
        <form onSubmit={handleSaveSettings} className="mt-8 space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* General & Phone Settings */}
            <div className="space-y-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-6">
              <h2 className="text-base font-semibold text-[#191919]">
                Genel & İletişim Ayarları
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  Dernek Tam Adı
                </label>
                <input
                  type="text"
                  value={settingsForm.association_name}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      association_name: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-xl border border-[#b5091a]/30 bg-red-50/40 p-4">
                <p className="text-xs font-bold text-[#191919]">
                  Ana Sayfa Manşeti & Tasarımı
                </p>
                <p className="mt-1 text-xs text-[#666560]">
                  Ana sayfanın başlığını, açıklamasını, fotoğrafını veya bölümlerini doğrudan canlı görsel düzenleyici üzerinden değiştirebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => openVisualPageEditor("/")}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#b5091a] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#991b1b]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ana Sayfayı Canlı Görsel Editörde Düzenle →
                </button>
              </div>

              {/* Optional Association Phone */}
              <div className="rounded-lg border border-[#e6e5e0] bg-white p-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#191919]">
                  <input
                    type="checkbox"
                    checked={settingsForm.show_association_phone}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        show_association_phone: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-[#e6e5e0]"
                  />
                  Sitede Dernek Telefon Numarasını Göster (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  value={settingsForm.association_phone || ""}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      association_phone: e.target.value,
                    })
                  }
                  placeholder="05XX XXX XX XX (Boş bırakılabilir)"
                  className="mt-2.5 w-full rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Kuruluş Yılı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.founded_year || ""}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        founded_year: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Dernek Kütük No
                  </label>
                  <input
                    type="text"
                    value={settingsForm.association_registry_no || ""}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        association_registry_no: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Vergi Dairesi
                  </label>
                  <input
                    type="text"
                    value={settingsForm.tax_office || ""}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        tax_office: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* IBAN & Address */}
            <div className="space-y-4 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-6">
              <h2 className="text-base font-semibold text-[#191919]">
                IBAN & Adres Bilgileri
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  IBAN Numarası
                </label>
                <input
                  type="text"
                  value={settingsForm.iban_number || ""}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      iban_number: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Banka Adı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.iban_bank || ""}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        iban_bank: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191919]">
                    Hesap Sahibi
                  </label>
                  <input
                    type="text"
                    value={settingsForm.iban_account_name || ""}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        iban_account_name: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  Bağış / Aidat Açıklama Notu
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.donation_note || ""}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      donation_note: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  Dernek Adresi
                </label>
                <input
                  type="text"
                  value={settingsForm.association_address || ""}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      association_address: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191919]">
                  E-posta
                </label>
                <input
                  type="email"
                  value={settingsForm.association_email || ""}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      association_email: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Board Members */}
          <div className="rounded-xl border border-[#e6e5e0] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#191919]">
                Yönetim Kurulu Üyeleri
              </h2>
              <button
                type="button"
                onClick={addBoardMember}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-1.5 text-xs font-medium hover:bg-[#f4f3ef]"
              >
                <Plus className="h-3.5 w-3.5" />
                Üye Ekle
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {boardForm.map((m, idx) => {
                const boardGroup = m.group ?? "yonetim_asil";
                const isCustomRole =
                  m.role &&
                  !BOARD_ROLE_PRESETS.includes(m.role ?? "") &&
                  m.role !== "__custom__";

                return (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 transition-all hover:border-[#cfcec8]"
                  >
                    {/* Header Row: Position badge & Order / Delete Controls */}
                    <div className="flex items-center justify-between border-b border-[#e6e5e0]/60 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#191919] font-mono text-xs font-bold text-white">
                          #{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-[#191919]">
                          {m.full_name || "İsimsiz Üye"}{" "}
                          <span className="text-[11px] font-normal text-[#666560]">
                            ({m.role || "Görev Belirtilmedi"})
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveBoardMember(idx, -1)}
                          className="rounded border border-[#e6e5e0] bg-white p-1 text-[#666560] hover:text-[#191919] disabled:opacity-30"
                          title="Yukarı Taşı"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === boardForm.length - 1}
                          onClick={() => moveBoardMember(idx, 1)}
                          className="rounded border border-[#e6e5e0] bg-white p-1 text-[#666560] hover:text-[#191919] disabled:opacity-30"
                          title="Aşağı Taşı"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!confirm("Bu kurul üyesini silmek istediğinize emin misiniz?")) return;
                            setBoardForm(boardForm.filter((x) => x.id !== m.id));
                          }}
                          className="rounded border border-[#e6e5e0] bg-white p-1 text-red-600 hover:bg-red-50"
                          title="Üyeyi Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Member Details: Avatar + Inputs Grid */}
                    <div className="mt-3.5 grid gap-4 sm:grid-cols-12 sm:items-start">
                      {/* Avatar Photo Section */}
                      <div className="sm:col-span-3">
                        <AdminMediaUploader
                          value={
                            m.photo_url
                              ? [
                                  {
                                    id: `board-photo-${m.id}`,
                                    name: `${m.full_name || "Üye"} fotoğrafı`,
                                    url: m.photo_url,
                                    mime_type: "image/*",
                                  },
                                ]
                              : []
                          }
                          onChange={(items) => {
                            const next = [...boardForm];
                            next[idx] = { ...m, photo_url: items[0]?.url || "" };
                            setBoardForm(next);
                          }}
                          uploadFile={(file) => uploadFile(file)}
                          accept="image/*"
                          label="Üye fotoğrafı"
                          hint="İsteğe bağlı. Fotoğraf yoksa sitede baş harf görünür."
                          emptyLabel="Bu üye için fotoğraf eklenmedi."
                        />
                      </div>

                      {/* Member Form Inputs */}
                      <div className="space-y-3 sm:col-span-9">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-medium text-[#666560]">
                              Adı Soyadı *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Örn. Mustafa Tanju Çetiner"
                              value={m.full_name}
                              onChange={(e) => {
                                const next = [...boardForm];
                                next[idx] = { ...m, full_name: e.target.value };
                                setBoardForm(next);
                              }}
                              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs text-[#191919] focus:border-[#191919] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#666560]">
                              Kurul Grubu
                            </label>
                            <select
                              value={boardGroup}
                              onChange={(e) => {
                                const next = [...boardForm];
                                next[idx] = {
                                  ...m,
                                  group: e.target.value as BoardGroup,
                                };
                                setBoardForm(next);
                              }}
                              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs text-[#191919] focus:border-[#191919] focus:outline-none"
                            >
                              {Object.entries(BOARD_GROUP_LABELS).map(
                                ([value, label]) => (
                                  <option key={value} value={value}>
                                    {label}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#666560]">
                              Görevi / Ünvanı (isteğe bağlı)
                            </label>
                            <select
                              value={
                                BOARD_ROLE_PRESETS.includes(m.role ?? "")
                                  ? m.role ?? ""
                                  : "__custom__"
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                const next = [...boardForm];
                                if (val === "__custom__") {
                                  next[idx] = {
                                    ...m,
                                    role: isCustomRole ? m.role ?? "" : "",
                                  };
                                } else {
                                  next[idx] = { ...m, role: val };
                                }
                                setBoardForm(next);
                              }}
                              className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs text-[#191919] focus:border-[#191919] focus:outline-none"
                            >
                              {BOARD_ROLE_PRESETS.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                              <option value="__custom__">
                                Diğer / Özel Görev...
                              </option>
                            </select>
                            {(!BOARD_ROLE_PRESETS.includes(m.role ?? "") ||
                              (m.role ?? "") === "") && (
                              <input
                                type="text"
                                placeholder="Özel Görev Adı (örn. Köy Temsilcisi)"
                                value={m.role ?? ""}
                                onChange={(e) => {
                                  const next = [...boardForm];
                                  next[idx] = { ...m, role: e.target.value };
                                  setBoardForm(next);
                                }}
                                className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs"
                              />
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[#666560]">
                            Kısa Biyografi / Meslek / Sorumluluk Alanı
                          </label>
                          <input
                            type="text"
                            placeholder="Örn. Emekli Eğitimci, Dernek Kurucu Başkanı"
                            value={m.bio || ""}
                            onChange={(e) => {
                              const next = [...boardForm];
                              next[idx] = { ...m, bio: e.target.value };
                              setBoardForm(next);
                            }}
                            className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs text-[#191919] focus:border-[#191919] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#191919] px-6 py-3 text-sm font-medium text-white hover:bg-[#333333]"
          >
            Tüm Ayarları Kaydet
          </button>
        </form>
      )}

      {/* TAB 5: MESSAGES */}
      {tab === "messages" && (
        <div className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#e6e5e0] bg-[#fbfbfa] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#b5091a] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                İletişim Kutusu
              </span>
              <h2 className="mt-1 text-base font-bold text-[#191919] sm:text-lg">
                Ziyaretçilerden Gelen Mesajlar ({data.contact_messages.length})
              </h2>
              <p className="text-xs text-[#666560]">
                İletişim sayfasından gönderilen tüm mesajlar anında buraya düşer. Tek tıkla telefonla arayabilir veya WhatsApp üzerinden yanıtlayabilirsiniz.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMsgFilter("all")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  msgFilter === "all"
                    ? "bg-[#191919] text-white"
                    : "border border-[#e6e5e0] bg-white text-[#666560] hover:text-[#191919]"
                }`}
              >
                Tümü ({data.contact_messages.length})
              </button>
              <button
                type="button"
                onClick={() => setMsgFilter("unread")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  msgFilter === "unread"
                    ? "bg-[#b5091a] text-white"
                    : "border border-[#e6e5e0] bg-white text-[#666560] hover:text-[#191919]"
                }`}
              >
                Okunmamış ({unreadCount})
              </button>
              <button
                type="button"
                onClick={() => setMsgFilter("read")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  msgFilter === "read"
                    ? "bg-[#191919] text-white"
                    : "border border-[#e6e5e0] bg-white text-[#666560] hover:text-[#191919]"
                }`}
              >
                Okunmuş ({readCount})
              </button>
              <button
                type="button"
                onClick={() => void refreshMessages(true)}
                disabled={refreshingMessages}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs font-bold text-[#191919] transition-colors hover:bg-[#f4f3ef] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshingMessages ? "animate-spin" : ""}`}
                />
                {refreshingMessages ? "Kontrol Ediliyor..." : "Şimdi Yenile"}
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#666560]" />
            <input
              type="text"
              value={msgSearch}
              onChange={(e) => setMsgSearch(e.target.value)}
              placeholder="Gönderen adı, telefon, konu veya mesaj içinde ara..."
              className="w-full rounded-xl border border-[#e6e5e0] bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-[#191919] sm:text-sm"
            />
          </div>

          {filteredMessages.length === 0 ? (
            <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-10 text-center text-sm text-[#666560]">
              Bu görünümde mesaj bulunmamaktadır.
            </div>
          ) : (
            filteredMessages.map((m) => {
              const cleanPhone = (m.sender_phone || "").replace(/[^+\d]/g, "");
              const waPhone = cleanPhone.startsWith("0")
                ? `90${cleanPhone.slice(1)}`
                : cleanPhone.replace(/^\+/, "");
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-5 transition ${
                    m.is_read
                      ? "border-[#e6e5e0] bg-white"
                      : "border-l-4 border-[#b5091a] bg-[#fffaf9] shadow-xs"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {!m.is_read && (
                          <span className="rounded-full bg-[#b5091a] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                            Yeni Mesaj
                          </span>
                        )}
                        <span className="text-base font-bold text-[#191919]">
                          {m.sender_name}
                        </span>
                        {m.sender_phone && (
                          <>
                            <a
                              href={`tel:${cleanPhone}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e5e0] bg-white px-2.5 py-1 text-xs font-semibold text-[#191919] hover:bg-[#f4f3ef]"
                            >
                              <Phone className="h-3 w-3 text-[#b5091a]" />
                              {m.sender_phone} (Ara)
                            </a>
                            {waPhone.length >= 10 && (
                              <a
                                href={`https://wa.me/${waPhone}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                              >
                                WhatsApp ile Yanıtla ↗
                              </a>
                            )}
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#666560]">
                        Konu: <strong className="text-[#191919]">{m.subject}</strong> •{" "}
                        {formatDateTR(m.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleRead(m)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          m.is_read
                            ? "border-[#e6e5e0] bg-[#fbfbfa] text-[#666560] hover:text-[#191919]"
                            : "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800"
                        }`}
                      >
                        {m.is_read ? "Okunmadı İşaretle" : "✓ Okundu İşaretle"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMessage(m.id)}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                        title="Mesajı Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-[#191919]">
                    {m.message}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: USERS & AUDIT LOGS */}
      {tab === "users" && (
        <UsersAuditTab currentUser={currentUser} notify={notify} />
      )}
        </div>
      </div>
    </div>
  );
}
