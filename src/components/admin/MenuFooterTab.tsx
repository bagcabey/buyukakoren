"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { NavItem, PageConfig, SiteSettings } from "@/lib/types";

const BUILTIN_PAGE_TARGETS = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Köyümüz & Tarihçe", href: "/koyumuz" },
  { label: "Derneğimiz & Yönetim", href: "/dernek" },
  { label: "Duyurular & Haberler", href: "/duyurular" },
  { label: "Taziye & Vefat İlanları", href: "/taziye" },
  { label: "Faaliyet Raporları", href: "/faaliyetler" },
  { label: "Fotoğraf Galerisi", href: "/galeri" },
  { label: "Bağış & Aidat", href: "/bagis" },
  { label: "İletişim", href: "/iletisim" },
  { label: "KVKK Aydınlatma Metni", href: "/kvkk" },
  { label: "Gizlilik İlkeleri", href: "/gizlilik" },
  { label: "Kullanım Koşulları", href: "/kullanim-kosullari" },
  { label: "Kurumsal Künye", href: "/kunye" },
];

function autoSlugifyTurkish(input: string): string {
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
  const cleaned = input
    .trim()
    .split("")
    .map((ch) => trMap[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return "/" + (cleaned || `sayfa-${Date.now().toString(36)}`);
}

export function MenuFooterTab({
  settings,
  setSettings,
  pages = [],
  onSave,
}: {
  settings: SiteSettings;
  setSettings: (s: SiteSettings) => void;
  pages?: PageConfig[];
  onSave: (e?: React.FormEvent) => Promise<void>;
}) {
  const navItems: NavItem[] = [...(settings.nav_items || [])].sort(
    (a, b) => (a.order ?? 99) - (b.order ?? 99)
  );
  const footerLinks: NavItem[] = settings.footer_links || [];
  const social = settings.social_links || {};
  const [newMenuLabel, setNewMenuLabel] = useState("");
  const [newFooterLabel, setNewFooterLabel] = useState("");

  // Combine built-in targets with any custom pages created by admin
  const pageOptions = (() => {
    const map = new Map<string, string>();
    BUILTIN_PAGE_TARGETS.forEach((t) => map.set(t.href, t.label));
    pages.forEach((p) => {
      if (!map.has(p.slug)) {
        map.set(p.slug, p.title);
      }
    });
    return Array.from(map.entries()).map(([href, label]) => ({ href, label }));
  })();

  function updateNavItems(next: NavItem[]) {
    setSettings({
      ...settings,
      nav_items: next.map((item, idx) => ({ ...item, order: idx + 1 })),
    });
  }

  function moveNav(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= navItems.length) return;
    const copy = [...navItems];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    updateNavItems(copy);
  }

  function addNavItem() {
    const label = newMenuLabel.trim() || "Yeni Menü Sekmesi";
    const matchedPage = pageOptions.find(
      (p) => p.label.toLocaleLowerCase("tr-TR") === label.toLocaleLowerCase("tr-TR")
    );
    const autoHref = matchedPage ? matchedPage.href : autoSlugifyTurkish(label);
    updateNavItems([
      ...navItems,
      {
        id: `nav-${Date.now()}`,
        label,
        href: autoHref,
        visible: true,
        order: navItems.length + 1,
        is_external: false,
      },
    ]);
    setNewMenuLabel("");
  }

  function addFooterLink() {
    const label = newFooterLabel.trim() || "Yeni Alt Bağlantı";
    const matchedPage = pageOptions.find(
      (p) => p.label.toLocaleLowerCase("tr-TR") === label.toLocaleLowerCase("tr-TR")
    );
    const autoHref = matchedPage ? matchedPage.href : autoSlugifyTurkish(label);
    setSettings({
      ...settings,
      footer_links: [
        ...footerLinks,
        {
          id: `fl-${Date.now()}`,
          label,
          href: autoHref,
          visible: true,
          order: footerLinks.length + 1,
          is_external: false,
        },
      ],
    });
    setNewFooterLabel("");
  }

  return (
    <form onSubmit={onSave} className="mt-6 space-y-6">
      {/* Atatürk Kuşağı */}
      <div className="rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-5">
        <h2 className="text-base font-semibold text-[#191919]">
          Üst Kırmızı Atatürk Kuşağı
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-medium text-[#991b1b]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>
              Zorunlu Kurumsal Kuşak (Kapatılamaz): Gazi Mustafa Kemal Atatürk ★ Sonsuza Dek
            </span>
          </div>
          <div>
            <input
              type="text"
              placeholder="Sonsuza Dek"
              value={settings.ataturk_ribbon_text ?? "Sonsuza Dek"}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  ataturk_ribbon_visible: true,
                  ataturk_ribbon_text: e.target.value,
                })
              }
              className="w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Üst Menü Öğeleri */}
      <div className="rounded-xl border border-[#e6e5e0] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#191919]">
              Üst Gezinme Menüsü ({navItems.length})
            </h2>
            <p className="text-xs text-[#666560]">
              Menü isimlerini, yönlendirilecek sayfayı, görünürlüğü ve sıralamayı buradan yönetebilirsiniz. Sayfa adresleri sistem tarafından otomatik bağlanır.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Yeni sekme adı yazın..."
              value={newMenuLabel}
              onChange={(e) => setNewMenuLabel(e.target.value)}
              className="rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={addNavItem}
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#333333]"
            >
              <Plus className="h-3.5 w-3.5" />
              Menüye Ekle
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {navItems.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-lg border border-[#e6e5e0] bg-[#fbfbfa] p-2.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center justify-between gap-1 sm:justify-start">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveNav(idx, -1)}
                    className="rounded border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
                    title="Yukarı Taşı"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveNav(idx, 1)}
                    className="rounded border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
                    title="Aşağı Taşı"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Mobile action controls */}
                <div className="flex items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...navItems];
                      next[idx] = { ...item, visible: !item.visible };
                      updateNavItems(next);
                    }}
                    className="rounded border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
                    title={item.visible ? "Gizle" : "Göster"}
                  >
                    {item.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateNavItems(navItems.filter((n) => n.id !== item.id))
                    }
                    className="rounded border border-[#e6e5e0] bg-white p-1.5 text-red-600 hover:bg-red-50"
                    title="Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Text input + Automatic Page Target Dropdown */}
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  placeholder="Menüde Görünecek Ad"
                  value={item.label}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    const next = [...navItems];
                    const isExistingPage = pageOptions.some(
                      (p) => p.href === item.href
                    );
                    next[idx] = {
                      ...item,
                      label: nextLabel,
                      href: isExistingPage
                        ? item.href
                        : autoSlugifyTurkish(nextLabel),
                    };
                    updateNavItems(next);
                  }}
                  className="w-full rounded border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs font-medium sm:min-w-[140px] sm:flex-1"
                />
                <select
                  aria-label="Açılacak Sayfa"
                  value={
                    pageOptions.some((p) => p.href === item.href)
                      ? item.href
                      : "__auto__"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = [...navItems];
                    if (val === "__auto__") {
                      next[idx] = {
                        ...item,
                        href: autoSlugifyTurkish(item.label),
                      };
                    } else {
                      next[idx] = { ...item, href: val };
                    }
                    updateNavItems(next);
                  }}
                  className="w-full rounded border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs sm:min-w-[180px] sm:flex-1"
                >
                  {pageOptions.map((opt) => (
                    <option key={opt.href} value={opt.href}>
                      Sayfa: {opt.label}
                    </option>
                  ))}
                  <option value="__auto__">
                    Otomatik Sayfa ({item.label || "Yeni Sekme"})
                  </option>
                </select>
              </div>

              {/* Desktop action controls */}
              <div className="hidden sm:flex sm:items-center sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...navItems];
                    next[idx] = { ...item, visible: !item.visible };
                    updateNavItems(next);
                  }}
                  className="rounded border border-[#e6e5e0] bg-white p-1.5 text-[#666560] hover:text-[#191919]"
                  title={item.visible ? "Gizle" : "Göster"}
                >
                  {item.visible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateNavItems(navItems.filter((n) => n.id !== item.id))
                  }
                  className="rounded border border-[#e6e5e0] bg-white p-1.5 text-red-600 hover:bg-red-50"
                  title="Sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alt Bilgi Metni ve Sosyal Medya */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-5">
          <h2 className="text-base font-semibold text-[#191919]">
            Sayfa Altı (Alt Bilgi) Açıklaması & Ek Bağlantılar
          </h2>
          <textarea
            rows={3}
            value={settings.footer_description || ""}
            onChange={(e) =>
              setSettings({ ...settings, footer_description: e.target.value })
            }
            className="w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-2 text-xs"
            placeholder="Dernek alt bilgi açıklaması..."
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs font-medium text-[#191919]">
              Alt Bilgi Hızlı Sayfa Bağlantıları
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="Bağlantı adı..."
                value={newFooterLabel}
                onChange={(e) => setNewFooterLabel(e.target.value)}
                className="rounded border border-[#e6e5e0] bg-white px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                onClick={addFooterLink}
                className="inline-flex items-center gap-1 rounded border border-[#e6e5e0] bg-white px-2.5 py-1 text-[11px] font-semibold hover:bg-[#f4f3ef]"
              >
                <Plus className="h-3 w-3" />
                Ekle
              </button>
            </div>
          </div>
          {footerLinks.map((fl, idx) => (
            <div
              key={fl.id}
              className="flex flex-col gap-2 rounded-lg border border-[#e6e5e0] bg-white p-2.5 sm:flex-row sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
            >
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  placeholder="Bağlantı Başlığı"
                  value={fl.label}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    const next = [...footerLinks];
                    const isExisting = pageOptions.some(
                      (p) => p.href === fl.href
                    );
                    next[idx] = {
                      ...fl,
                      label: nextLabel,
                      href: isExisting
                        ? fl.href
                        : autoSlugifyTurkish(nextLabel),
                    };
                    setSettings({ ...settings, footer_links: next });
                  }}
                  className="w-full rounded border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs sm:flex-1"
                />
                <select
                  aria-label="Hedef Sayfa"
                  value={
                    pageOptions.some((p) => p.href === fl.href)
                      ? fl.href
                      : "__auto__"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = [...footerLinks];
                    next[idx] = {
                      ...fl,
                      href:
                        val === "__auto__"
                          ? autoSlugifyTurkish(fl.label)
                          : val,
                    };
                    setSettings({ ...settings, footer_links: next });
                  }}
                  className="w-full rounded border border-[#e6e5e0] bg-white px-2.5 py-1.5 text-xs sm:flex-1"
                >
                  {pageOptions.map((opt) => (
                    <option key={opt.href} value={opt.href}>
                      Sayfa: {opt.label}
                    </option>
                  ))}
                  <option value="__auto__">
                    Otomatik ({fl.label || "Bağlantı"})
                  </option>
                </select>
              </div>
              <div className="flex justify-end sm:justify-start">
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      footer_links: footerLinks.filter((x) => x.id !== fl.id),
                    })
                  }
                  className="rounded border border-[#e6e5e0] bg-white p-1.5 text-red-600 hover:bg-red-50"
                  title="Sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-xl border border-[#e6e5e0] bg-[#fbfbfa] p-5">
          <h2 className="text-base font-semibold text-[#191919]">
            Resmî Sosyal Medya Hesapları (Boş bırakılanlar gizlenir)
          </h2>
          {(
            [
              ["facebook", "Facebook Sayfası"],
              ["instagram", "Instagram Hesabı"],
              ["youtube", "YouTube Kanalı"],
              ["twitter", "X (Twitter) Hesabı"],
              ["whatsapp", "WhatsApp İletişim Hattı"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-[#191919]">
                {label}
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={social[key] || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    social_links: { ...social, [key]: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#e6e5e0] bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg bg-[#191919] px-6 py-3 text-sm font-medium text-white hover:bg-[#333333]"
      >
        <Save className="h-4 w-4" />
        Menü ve Alt Bilgi Ayarlarını Kaydet
      </button>
    </form>
  );
}
