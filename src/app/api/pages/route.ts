import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated, requireAdminAuth } from "@/lib/auth";
import { slugifyTR } from "@/lib/format";
import { appendAuditLog } from "@/lib/security-store";
import {
  deletePageConfig,
  getPageBySlug,
  getPages,
  getStoreVersion,
  rollbackPageRevision,
  savePageConfig,
  VersionConflictError,
} from "@/lib/store";
import { PageBlock, PublishStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const isAdmin = await isAdminAuthenticated();

  if (slug) {
    const page = await getPageBySlug(slug, isAdmin);
    if (!page) {
      return NextResponse.json({ error: "Sayfa bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ page }, { headers: NO_STORE });
  }

  const [pages, version] = await Promise.all([
    getPages(!isAdmin),
    getStoreVersion(),
  ]);
  return NextResponse.json(
    { pages, version },
    {
      headers: {
        ...NO_STORE,
        "X-Store-Version": String(version),
      },
    }
  );
}

export async function PUT(req: Request) {
  const auth = await requireAdminAuth();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await req.json()) as {
      slug?: string;
      title: string;
      seo_title?: string;
      seo_description?: string;
      og_image?: string;
      status?: PublishStatus;
      show_in_menu?: boolean;
      menu_order?: number;
      menu_label?: string;
      blocks: PageBlock[];
      expected_version?: number;
    };

    if (!body.title?.trim() || !Array.isArray(body.blocks)) {
      return NextResponse.json(
        { error: "Sayfa başlığı ve içerik bölümleri zorunludur." },
        { status: 400 }
      );
    }

    const reservedPrefixes = ["/admin", "/yonetmenbgc", "/api"];
    let cleanSlug = "";
    const rawSlugInput = typeof body.slug === "string" ? body.slug.trim() : "";

    if (rawSlugInput === "/") {
      cleanSlug = "/";
    } else if (rawSlugInput.length > 0) {
      const segments = rawSlugInput
        .replace(/^\/+|\/+$/g, "")
        .split("/")
        .map((seg) => slugifyTR(seg))
        .filter(Boolean);
      cleanSlug = segments.length > 0 ? `/${segments.join("/")}` : `/${slugifyTR(body.title) || `sayfa-${Date.now()}`}`;
    } else {
      // Otomatik sayfa adresleme: yalnızca başlık girildiğinde benzersiz bağlantı adresi üret
      const baseSegment = slugifyTR(body.title) || `sayfa-${Date.now()}`;
      const existingPages = await getPages(false);
      const usedSlugs = new Set(existingPages.map((p) => p.slug));
      let candidate = `/${baseSegment}`;
      let counter = 2;
      while (
        usedSlugs.has(candidate) ||
        reservedPrefixes.some((p) => candidate === p || candidate.startsWith(`${p}/`))
      ) {
        candidate = `/${baseSegment}-${counter}`;
        counter++;
      }
      cleanSlug = candidate;
    }

    if (
      cleanSlug !== "/" &&
      reservedPrefixes.some((p) => cleanSlug === p || cleanSlug.startsWith(`${p}/`))
    ) {
      return NextResponse.json(
        { error: "Bu sayfa adresi sistem tarafından ayrılmıştır." },
        { status: 400 }
      );
    }

    const { page, version } = await savePageConfig(
      {
        slug: cleanSlug,
        title: body.title.trim(),
        seo_title: body.seo_title?.trim() || undefined,
        seo_description: body.seo_description?.trim() || undefined,
        og_image: body.og_image?.trim() || undefined,
        status: body.status || "published",
        show_in_menu: Boolean(body.show_in_menu),
        menu_order:
          typeof body.menu_order === "number" ? body.menu_order : 20,
        menu_label: body.menu_label?.trim() || body.title.trim(),
        blocks: body.blocks,
      },
      auth.session.sub,
      typeof body.expected_version === "number"
        ? body.expected_version
        : undefined
    );

    await appendAuditLog({
      username: auth.session.sub,
      role: auth.session.role,
      action: "page.update",
      target: page.slug,
      detail: `${page.title} (${page.status}, ${page.blocks.length} blok)`,
    });

    revalidatePath("/", "layout");
    revalidatePath(page.slug);
    revalidatePath("/admin");
    revalidatePath("/yonetmenbgc");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ page, version }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof VersionConflictError) {
      return NextResponse.json(
        { error: err.message, current_version: err.currentVersion },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: (err as Error).message || "Sayfa kaydedilemedi." },
      { status: 500 }
    );
  }
}

export const POST = PUT;

export async function PATCH(req: Request) {
  const auth = await requireAdminAuth();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await req.json()) as {
      action?: string;
      slug: string;
      revision_id: string;
      expected_version?: number;
    };

    if (body.action !== "rollback" || !body.slug || !body.revision_id) {
      return NextResponse.json(
        { error: "Geçersiz geri alma isteği." },
        { status: 400 }
      );
    }

    const { page, version } = await rollbackPageRevision(
      body.slug,
      body.revision_id,
      auth.session.sub,
      typeof body.expected_version === "number"
        ? body.expected_version
        : undefined
    );

    if (!page) {
      return NextResponse.json(
        { error: "Sürüm veya sayfa bulunamadı." },
        { status: 404 }
      );
    }

    await appendAuditLog({
      username: auth.session.sub,
      role: auth.session.role,
      action: "page.rollback",
      target: page.slug,
      detail: `Sürüm ID: ${body.revision_id}`,
    });

    revalidatePath("/", "layout");
    revalidatePath(page.slug);
    revalidatePath("/admin");
    revalidatePath("/yonetmenbgc");

    return NextResponse.json({ page, version }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof VersionConflictError) {
      return NextResponse.json(
        { error: err.message, current_version: err.currentVersion },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Sürüm geri yüklenemedi." },
      { status: 500 }
    );
  }
}

const PROTECTED_CORE_SLUGS = new Set([
  "/",
  "/koyumuz",
  "/dernek",
  "/soyumuz",
  "/duyurular",
  "/faaliyetler",
  "/taziye",
  "/galeri",
  "/bagis",
  "/iletisim",
  "/kvkk",
  "/gizlilik",
  "/kullanim-kosullari",
  "/kunye",
]);

export async function DELETE(req: Request) {
  const auth = await requireAdminAuth(["yonetici"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const rawSlug = searchParams.get("slug");
  const verParam = searchParams.get("version");
  if (!rawSlug) {
    return NextResponse.json({ error: "Silinecek sayfa belirtilmedi." }, { status: 400 });
  }

  const normalized =
    rawSlug.trim() === "/"
      ? "/"
      : `/${rawSlug.trim().replace(/^\/+|\/+$/g, "").toLowerCase()}`;

  if (PROTECTED_CORE_SLUGS.has(normalized)) {
    return NextResponse.json(
      { error: "Ana sistem sayfaları silinemez; içeriğini düzenleyebilirsiniz." },
      { status: 400 }
    );
  }

  try {
    const { version } = await deletePageConfig(
      normalized,
      verParam ? Number(verParam) : undefined
    );

    await appendAuditLog({
      username: auth.session.sub,
      role: auth.session.role,
      action: "page.delete",
      target: normalized,
    });

    revalidatePath("/", "layout");
    revalidatePath(normalized);
    revalidatePath("/admin");
    revalidatePath("/yonetmenbgc");

    return NextResponse.json({ ok: true, version }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Sayfa silinemedi." }, { status: 500 });
  }
}
