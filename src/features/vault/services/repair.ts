"use server";
import { createClient } from "@/shared/services/supabase/server";
import { restore } from "./backfill";
import { previewImage } from "./enrichment/utils";

export async function missingCovers() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw Error("Sign in again");
  const ids: string[] = [];
  for (;;) {
    let query = db
      .from("vault_links")
      .select("id")
      .eq("user_id", user.id)
      .or("preview_image_url.is.null,preview_image_url.eq.")
      .order("id")
      .limit(100);
    if (ids.length) query = query.gt("id", ids[ids.length - 1]);
    const { data, error } = await query;
    if (error) throw Error("Unable to check covers");
    if (!data.length) return ids;
    ids.push(...data.map((row) => row.id));
  }
}

export async function repair(ids: string[]) {
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 3 ||
    ids.some((id) => typeof id !== "string")
  )
    throw Error("Invalid batch");
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw Error("Sign in again");
  const { data, error } = await db
    .from("vault_links")
    .select("id,url,preview_image_url")
    .eq("user_id", user.id)
    .in("id", ids);
  if (error) throw Error("Cannot load links");
  const stats = await restore(db, data, previewImage);
  stats.changed += ids.length - data.length;
  return stats;
}
