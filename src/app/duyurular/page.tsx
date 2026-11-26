import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageBlocksRenderer } from "@/components/PageBlocksRenderer";
import { PostsExplorer } from "@/components/PostsExplorer";
import { buildPageMetadata } from "@/lib/seo";
import { getAllStoreData, getPageBySlug, getPublishedPosts } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug("/duyurular", false);
  return buildPageMetadata({
    title: page?.seo_title || "Duyuru ve Haberler | Büyük Akören Köyü Derneği",
    description:
      page?.seo_description ||
      "Büyükakören Köyü ve derneğimizden en güncel haberler, resmî açıklamalar, toplantı kararları ve çevre duyuruları.",
    path: "/duyurular",
    ogImage: page?.og_image,
  });
}

export default async function DuyurularPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori = "tumu" } = await searchParams;
  const [page, posts, storeData] = await Promise.all([
    getPageBySlug("/duyurular", false),
    getPublishedPosts(),
    getAllStoreData(false),
  ]);

  const orderedBlocks = [...(page?.blocks || [])]
    .filter((b) => b.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const topBlocks = orderedBlocks.filter((_, idx) => idx === 0);
  const bottomBlocks = orderedBlocks.filter((_, idx) => idx > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ name: "Duyuru & Haberler", href: "/duyurular" }]} />

      {page && topBlocks.length > 0 ? (
        <PageBlocksRenderer
          page={{ ...page, blocks: topBlocks }}
          storeData={{ ...storeData, posts }}
        />
      ) : (
        <div className="rounded-2xl border border-red-200/80 border-l-4 border-l-[#b5091a] bg-gradient-to-r from-[#fdf5f5] via-white to-[#faf8f5] p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#b5091a] px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
              Bölüm • Duyuru & Haberler
            </span>
            <span className="text-xs font-medium tracking-wider text-[#666560] uppercase">
              Dernek Bülteni
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
            Duyurular, Haberler ve Açıklamalar
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#44433f]">
            Büyükakören (Büyük Akören) Köyü ve derneğimizle ilgili tüm güncel
            gelişmeler, resmî açıklamalar ve duyurular.
          </p>
        </div>
      )}

      <PostsExplorer posts={posts} initialCategory={kategori} />

      {page && bottomBlocks.length > 0 && (
        <div className="mt-10">
          <PageBlocksRenderer
            page={{ ...page, blocks: bottomBlocks }}
            storeData={{ ...storeData, posts }}
          />
        </div>
      )}
    </div>
  );
}
