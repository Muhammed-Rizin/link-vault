export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/");
}

export function cleanContent(value: string | null): string | null {
  if (!value) return null;
  return decodeHtmlEntities(value).replace(/\s+/g, " ").trim() || null;
}

export function resolveAbsoluteUrl(value: string | null, baseUrl: URL): string | null {
  if (!value) return null;
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
}

export function extractTagContent(html: string, tagName: string): string | null {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = html.match(regex);
  return match?.[1] || null;
}

export function extractMetaContent(
  html: string,
  attribute: "name" | "property",
  value: string,
): string | null {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = new Map<string, string>();
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attrs.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4]);
    }
    if (attrs.get(attribute)?.toLowerCase() === value && attrs.get("content"))
      return attrs.get("content") ?? null;
  }
  return null;
}

function webImage(raw: string | null, base: URL) {
  const value = cleanContent(raw);
  if (!value || /^(?:null|undefined|data:|blob:|#)/i.test(value)) return null;
  try {
    const target = new URL(value, base);
    if (target.protocol === "https:" || target.protocol === "http:") return target.href;
  } catch {
    return null;
  }
  return null;
}

function structuredImage(value: unknown, depth = 0, isImage = false): string | null {
  if (depth > 5 || !value) return null;
  if (typeof value === "string") return isImage ? value : null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = structuredImage(item, depth + 1, isImage);
      if (found) return found;
    }
  } else if (typeof value === "object") {
    const data = value as Record<string, unknown>;
    if (isImage || data["@type"] === "ImageObject") {
      const url = data.contentUrl || data.url;
      if (typeof url === "string") return url;
    }
    for (const key of ["image", "primaryImageOfPage", "thumbnailUrl", "@graph"]) {
      if (key in data) {
        const found = structuredImage(data[key], depth + 1, key !== "@graph");
        if (found) return found;
      }
    }
  }
  return null;
}

export function previewImage(html: string, base: URL) {
  for (const key of [
    "og:image:secure_url",
    "og:image",
    "og:image:url",
    "twitter:image",
    "twitter:image:src",
    "thumbnail",
    "thumbnailurl",
  ]) {
    const candidate = webImage(
      extractMetaContent(html, "property", key) || extractMetaContent(html, "name", key),
      base,
    );
    if (candidate) return candidate;
  }
  const link = html.match(/<link\b(?=[^>]*\brel\s*=\s*["']image_src["'])[^>]*>/i)?.[0];
  const linked = webImage(link?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || null, base);
  if (linked) return linked;

  for (const [, raw] of html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      const data = JSON.parse(raw);
      const image = webImage(structuredImage(data), base);
      if (image) return image;
    } catch {
      continue;
    }
  }
  // Some publications lazy-load the featured image and leave src as a placeholder.
  const article = html.match(/<article\b[^>]*>([\s\S]*?)(?:<\/article>|$)/i)?.[1];
  if (article) {
    for (const [tag] of article.matchAll(/<img\b[^>]+>/gi)) {
      if (/avatar|emoji|author-photo|tracking-pixel|gravatar|profile-pic|logo/i.test(tag)) continue;
      const src =
        tag.match(/\s(?:data-src|data-lazy-src)\s*=\s*["']([^"']+)["']/i)?.[1] ||
        tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
      const candidate = webImage(src || null, base);
      if (candidate) return candidate;
    }
  }
  return null;
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 9000,
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(id);
  }
}

export function extractYouTubeId(url: string): string | null {
  const regex =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = url.match(regex);
  return match ? match[1] : null;
}

export function extractPlainText(html: string): string {
  // 1. Remove non-content blocks first to prevent them matching as "main"
  const cleanHtml = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "")
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "");

  // 2. Try to find the most significant content container
  const bodyMatch = cleanHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  let targetHtml = bodyMatch ? bodyMatch[1] : cleanHtml;

  // Refined selectors: Prioritize unique content containers
  const contentMatch =
    targetHtml.match(/<article[^>]*>([\s\S]*)<\/article>/i) ||
    targetHtml.match(/<main[^>]*>([\s\S]*)<\/main>/i) ||
    targetHtml.match(
      /<div[^>]*id=["'][^"']*(?:article|content|post|story)[^"']*["'][^>]*>([\s\S]*)<\/div>/i,
    ) ||
    targetHtml.match(
      /<div[^>]*class=["'][^"']*(?:article|content|post-body|story-body)[^"']*["'][^>]*>([\s\S]*)<\/div>/i,
    );

  if (contentMatch) targetHtml = contentMatch[1];

  // 3. Strip remaining tags and collapse whitespace
  const text = targetHtml.replace(/<[^>]+>/g, " ");
  return text.replace(/\s+/g, " ").trim().substring(0, 15000);
}
