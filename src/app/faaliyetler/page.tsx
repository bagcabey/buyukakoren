import type { Metadata } from "next";
import { ActivitiesExplorer } from "@/components/ActivitiesExplorer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageBlocksRenderer } from "@/components/PageBlocksRenderer";
import { buildPageMetadata } from "@/lib/seo";
import { getAllStoreData, getPageBySlug, getPublishedPosts } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug("/faaliyetler", false);
  return buildPageMetadata({
    title:
      page?.seo_title || "Faaliyet Raporları ve Projeler | Büyük Akören Köyü",
    description:
      page?.seo_description ||
      "900 çam fidanı dikimi, köy mezarlığı imece temizliği, Sivas tarih-kültür gezisi ve köyümüz yararına tamamlanan faaliyet raporları.",
    path: "/faaliyetler",
    ogImage: page?.og_image,
  });
}

export default async function FaaliyetlerPage() {
  const [page, posts, storeData] = await Promise.all([
    getPageBySlug("/faaliyetler", false),
    getPublishedPosts(),
    getAllStoreData(false),
  ]);
  const activities = posts.filter(
    (p) => p.category === "faaliyet" || p.project_status
  );

  const orderedBlocks = [...(page?.blocks || [])]
    .filter((b) => b.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const topBlocks = orderedBlocks.filter((_, idx) => idx === 0);
  const bottomBlocks = orderedBlocks.filter((_, idx) => idx > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ name: "Faaliyet Raporları", href: "/faaliyetler" }]} />

      {page && topBlocks.length > 0 ? (
        <PageBlocksRenderer
          page={{ ...page, blocks: topBlocks }}
          storeData={{ ...storeData, posts }}
        />
      ) : (
        <div className="rounded-2xl border border-indigo-200/80 border-l-4 border-l-indigo-700 bg-gradient-to-r from-indigo-50/70 via-white to-[#f8f9fc] p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-indigo-700 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
              Bölüm • Faaliyet Raporları
            </span>
            <span className="text-xs font-medium tracking-wider text-[#666560] uppercase">
              Şeffaflık & Hesap Verebilirlik
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
            Faaliyet Raporları ve Köy Çalışmaları
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#44433f]">
            Derneğimizin Büyükakören köyümüzde hayata geçirdiği projeler, devam
            eden çalışmalar ve planlanan faaliyetlerin güncel raporları.
          </p>
        </div>
      )}

      <ActivitiesExplorer activities={activities} />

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
