import type { SupabaseClient } from "@supabase/supabase-js";
import { lookup } from "node:dns/promises";
import { get } from "node:https";
import { get as httpGet } from "node:http";
import ipaddr from "ipaddr.js";

async function retrieve(url: URL, image = false, redirects = 4): Promise<string> {
  if (!["http:", "https:"].includes(url.protocol) || url.port || url.username || url.password)
    throw Error("blocked");
  const signal = AbortSignal.timeout(5000);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const { address, family } = await lookup(host, { family: 0 });
  if (
    ipaddr.process(address).range() !== "unicast" ||
    address.startsWith("::") ||
    address.toLowerCase().startsWith("::ffff:")
  )
    throw Error("blocked");
  const request = url.protocol === "https:" ? get : httpGet;
  const response = await new Promise<import("node:http").IncomingMessage>((resolve, reject) => {
    request(
      url,
      {
        agent: false,
        family,
        signal,
        lookup: (_host, _options, done) => done(null, address, family),
        headers: {
          "User-Agent": "LinkVault/1.0",
          Accept: image ? "image/*" : "text/html",
          ...(image ? { Range: "bytes=0-511" } : {}),
        },
      },
      resolve,
    ).on("error", reject);
  });
  const status = response.statusCode || 0;
  const type = response.headers["content-type"] || "";
  try {
    if (status >= 300 && status < 400 && response.headers.location && redirects)
      return retrieve(new URL(response.headers.location, url), image, redirects - 1);
    if (status === 429 || status >= 500) throw Error("temporary");
    if (status === 401 || status === 403) throw Error("blocked");
    if (status < 200 || status >= 300) throw Error("missing");
    if (type.startsWith("image/")) return url.href;
    if (image || !type.includes("html")) throw Error("missing");
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of response) {
      chunks.push(chunk);
      size += chunk.length;
      if (size >= 1500000) break;
    }
    return Buffer.concat(chunks).toString();
  } finally {
    response.destroy();
  }
}
export type Row = { id: string; url: string; preview_image_url: string | null };
type Extractor = (html: string, url: URL) => string | null | undefined;
export async function resolveCover(raw: string, extract: Extractor) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const url = new URL(raw);
      const html = await retrieve(url);
      if (/^https?:\/\/\S+$/i.test(html)) return { image: html };
      const image = extract(html, url);
      if (!image) return { reason: "missing" as const };
      await retrieve(new URL(image), true);
      return { image };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message === "blocked" || message === "missing") return { reason: message };
      if (attempt) return { reason: "failed" as const };
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  return { reason: "failed" as const };
}
export async function restore(
  db: SupabaseClient,
  rows: Row[],
  extract: Extractor,
  cache = new Map<string, ReturnType<typeof resolveCover>>(),
) {
  const stats = {
    restored: 0,
    blocked: 0,
    missing: 0,
    failed: 0,
    skipped: 0,
    changed: 0,
  };
  await Promise.all(
    rows.map(async (row) => {
      if (row.preview_image_url) {
        stats.skipped++;
        return;
      }
      let job = cache.get(row.url);
      if (!job) {
        job = resolveCover(row.url, extract);
        cache.set(row.url, job);
      }
      const result = await job;
      if (!result.image) {
        stats[result.reason as "blocked" | "missing" | "failed"]++;
        return;
      }
      let query = db
        .from("vault_links")
        .update({ preview_image_url: result.image })
        .eq("id", row.id)
        .eq("url", row.url);
      query =
        row.preview_image_url === null
          ? query.is("preview_image_url", null)
          : query.eq("preview_image_url", "");
      const { data, error } = await query.select("id");
      if (error) stats.failed++;
      else if (data?.length) stats.restored++;
      else stats.changed++;
    }),
  );
  return stats;
}
