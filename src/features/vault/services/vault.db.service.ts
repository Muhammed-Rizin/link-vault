import { SupabaseClient } from "@supabase/supabase-js";
import { VaultLink } from "@/shared/services/supabase";

const columns =
  "id, title, url, source_url, category, status, summary, created_at, youtube_id, position";

// Support installations that have not applied the preview migration yet.
async function withPreview(
  image: VaultLink["preview_image_url"],
  query: (
    fields: string,
    includeImage: boolean,
  ) => PromiseLike<{
    data: unknown;
    error: { code: string; message: string } | null;
  }>,
) {
  // Leave the optional column out of inserts that have no image.
  let result =
    image === undefined
      ? await query(columns, false)
      : await query(columns + ", preview_image_url", true);
  if (
    result.error?.message.includes("preview_image_url") &&
    ["42703", "PGRST204"].includes(result.error.code)
  ) {
    result = await query(columns, false);
  }
  if (result.error) throw result.error;
  if (!result.data) throw new Error("Missing saved link");
  return result.data as VaultLink;
}

// The key contains only the row ID. Never use a cached preview after a URL change.
const cacheKey = (id: string) => "link-vault:preview:" + id;

export function restorePreview(link: VaultLink): VaultLink {
  if (link.preview_image_url) return link;
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey(link.id)) || "null");
    if (
      saved?.url === link.url &&
      typeof saved.image === "string" &&
      /^https?:\/\//i.test(saved.image)
    )
      return { ...link, preview_image_url: saved.image };
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return link;
}

function keepPreview(row: VaultLink, image: VaultLink["preview_image_url"]) {
  try {
    if (image && !row.preview_image_url)
      localStorage.setItem(cacheKey(row.id), JSON.stringify({ url: row.url, image }));
    else localStorage.removeItem(cacheKey(row.id));
  } catch {
    // Keep the preview in memory even when storage is full.
  }
  return { ...row, preview_image_url: row.preview_image_url ?? image ?? null };
}

export const vaultDbService = {
  async fetchLinks(supabase: SupabaseClient): Promise<VaultLink[]> {
    // Select the available columns once so pre-migration reads don't issue a failing request.
    const { data, error } = await supabase
      .from("vault_links")
      .select("*")
      .order("position")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((row) => {
      const {
        id,
        title,
        url,
        source_url,
        category,
        status,
        summary,
        created_at,
        youtube_id,
        position,
      } = row;
      const link: VaultLink = {
        id,
        title,
        url,
        source_url,
        category,
        status,
        summary,
        created_at,
        youtube_id,
        position,
      };
      if ("preview_image_url" in row) link.preview_image_url = row.preview_image_url;
      return link;
    });
  },

  async createLink(supabase: SupabaseClient, link: Partial<VaultLink>): Promise<VaultLink> {
    const { preview_image_url, ...base } = link;
    const row = await withPreview(preview_image_url || undefined, (fields, include) =>
      supabase
        .from("vault_links")
        .insert(include ? { ...base, preview_image_url } : base)
        .select(fields)
        .single(),
    );
    return keepPreview(row, preview_image_url);
  },

  async updateLink(
    supabase: SupabaseClient,
    id: string,
    updates: Partial<VaultLink>,
  ): Promise<VaultLink> {
    const { preview_image_url, ...base } = updates;
    const row = await withPreview(preview_image_url, (fields, include) =>
      supabase
        .from("vault_links")
        .update(include ? { ...base, preview_image_url } : base)
        .eq("id", id)
        .select(fields)
        .single(),
    );
    return keepPreview(row, preview_image_url);
  },

  async deleteLink(supabase: SupabaseClient, id: string): Promise<void> {
    const { error } = await supabase.from("vault_links").delete().eq("id", id);
    if (error) throw error;
    try {
      localStorage.removeItem(cacheKey(id));
    } catch {
      /* Storage unavailable */
    }
  },

  async updatePosition(supabase: SupabaseClient, id: string, position: number): Promise<void> {
    const { error } = await supabase.from("vault_links").update({ position }).eq("id", id);

    if (error) throw error;
  },
};
