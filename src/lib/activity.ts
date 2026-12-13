import { PageBlock, Post, PostExtraImage } from "./types";

export function formatActivityTitle(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("tr-TR")
    .split(" ")
    .map((word) =>
      word ? word.charAt(0).toLocaleUpperCase("tr-TR") + word.slice(1) : word
    )
    .join(" ");
}

export function activityAlbumTitle(value: string): string {
  return formatActivityTitle(value) || "Faaliyet";
}

function textValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function extraImages(value: unknown): PostExtraImage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, index) => {
      const imageUrl = textValue(item.image_url);
      return {
        id: textValue(item.id) || `activity-photo-${index}-${imageUrl}`,
        image_url: imageUrl,
        title: textValue(item.title) || "Faaliyet fotoğrafı",
        description: textValue(item.description) || undefined,
        author: textValue(item.author) || undefined,
        license: textValue(item.license) || undefined,
        license_url: textValue(item.license_url) || undefined,
        source_url: textValue(item.source_url) || undefined,
        sort_order: typeof item.sort_order === "number" ? item.sort_order : index + 1,
      };
    })
    .filter((item) => item.image_url.length > 0);
}

/**
 * Eski canlı içerikte faaliyetler sayfa hero blokları olarak tutuluyor.
 * Bu görünümü galeri albümü ve ortak faaliyet fotoğrafı bileşenleriyle
 * aynı veri şekline taşır; blokların kendisi değişmeden kalır.
 */
export function pageBlocksToActivities(blocks: PageBlock[]): Post[] {
  return blocks
    .filter((block) => block.type === "hero")
    .map((block, index) => {
      const data = block.data || {};
      const title = textValue(data.title);
      const imageUrl = textValue(data.image_url);
      const images = extraImages(data.extra_images);
      if (!title || (!imageUrl && images.length === 0)) return null;
      const createdAt = textValue(data.created_at) || "2026-01-01T00:00:00.000Z";
      return {
        id: `page-activity-${block.id}`,
        slug: `page-activity-${block.id}`,
        category: "faaliyet",
        title,
        summary: textValue(data.subtitle) || textValue(data.description),
        content: textValue(data.content) || textValue(data.subtitle) || textValue(data.description),
        image_url: imageUrl || null,
        image_alt: textValue(data.image_alt) || title,
        extra_images: images,
        attachment_url: null,
        project_status: null,
        is_pinned: false,
        is_published: true,
        published_at: createdAt,
        created_at: createdAt,
        updated_at: createdAt,
        _block_order: index,
      } as Post;
    })
    .filter((activity): activity is Post => activity !== null);
}
