import { EnrichResponse } from "./types";
import {
  fetchWithTimeout,
  extractYouTubeId,
  cleanContent,
  extractMetaContent,
  extractTagContent,
  previewImage,
} from "./utils";
import {
  handleYouTube,
  handleTwitter,
  handleTikTok,
  handleInstagram,
  handleReddit,
  handleLinkedIn,
} from "./scrapers";
import { summarizeWithAI, applyTechnicalSafetyNet } from "./ai.service";

export async function enrichUrl(
  rawUrl: string,
  existingCategories?: string[],
): Promise<EnrichResponse> {
  const parsedUrl = new URL(rawUrl);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Unsupported protocol");
  }

  const hostname = parsedUrl.hostname;
  const pathname = parsedUrl.pathname;
  // Repository metadata keeps the full project name separate from the description.
  const repo = /^\/([a-z0-9-]+)\/([a-z0-9_.-]+)\/?$/i.exec(pathname);
  if (
    (hostname === "github.com" || hostname === "www.github.com") &&
    repo &&
    !parsedUrl.username &&
    !parsedUrl.password
  ) {
    const name = repo[1] + "/" + repo[2].replace(/\.git$/i, "");
    try {
      const response = await fetchWithTimeout(
        "https://api.github.com/repos/" + name,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "LinkVault",
          },
        },
        3500,
      );
      if (response.ok) {
        const project = await response.json();
        if (project.full_name && project.description?.trim()) {
          const category =
            existingCategories?.find((item) =>
              /^(github|development|code|programming)$/i.test(item),
            ) || "GitHub";
          return {
            title: project.full_name,
            description: project.description.trim(),
            summary: project.description.trim(),
            category,
            suggestedCategories: [category],
            image: "https://opengraph.githubassets.com/1/" + project.full_name,
          };
        }
      }
    } catch {
      // Public HTML metadata can still work when the API is rate limited.
    }
  }
  const youtubeId = extractYouTubeId(rawUrl);

  let partial: EnrichResponse | null = null;
  // 1. Site-Specific Scrapers
  if (hostname.includes("youtube.com") || hostname.includes("youtu.be")) {
    const res = await handleYouTube(rawUrl, youtubeId);
    if (res?.image) return res;
    if (res) partial = res;
  }

  if (hostname.includes("twitter.com") || hostname.includes("x.com")) {
    const res = await handleTwitter(rawUrl);
    if (res?.image) return res;
    if (res) partial = res;
  }

  if (hostname.includes("tiktok.com")) {
    const res = await handleTikTok(rawUrl);
    if (res?.image) return res;
    if (res) partial = res;
  }

  if (
    hostname.includes("instagram.com") ||
    hostname.includes("instagr.am") ||
    hostname.includes("facebook.com") ||
    hostname.includes("fb.watch")
  ) {
    const res = await handleInstagram(rawUrl, hostname, pathname);
    if (res?.image) return res;
    if (res) partial = res;
  }

  if (hostname.includes("reddit.com")) {
    const res = await handleReddit(rawUrl, parsedUrl.origin, pathname);
    if (res?.image) return res;
    if (res) partial = res;
  }

  if (hostname.includes("linkedin.com")) {
    const res = await handleLinkedIn(pathname);
    if (res?.image) return res;
    if (res) partial = res;
  }

  // 2. Global Scraper Fallback
  let html = "";
  let title: string | null = null;
  let description: string | null = null;
  let image: string | null = null;
  let blocked = false;

  try {
    const response = await fetchWithTimeout(rawUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
    });

    blocked = [401, 403, 429].includes(response.status);
    if (response.ok && response.headers.get("content-type")?.startsWith("image/")) {
      image = response.url || rawUrl;
      title = pathname.split("/").pop() || hostname;
    } else if (response.ok) {
      html = (await response.text()).slice(0, 1_000_000);
      title =
        cleanContent(extractMetaContent(html, "property", "og:title")) ||
        cleanContent(extractMetaContent(html, "name", "twitter:title")) ||
        cleanContent(extractTagContent(html, "title"));

      description =
        cleanContent(extractMetaContent(html, "property", "og:description")) ||
        cleanContent(extractMetaContent(html, "name", "description")) ||
        cleanContent(extractMetaContent(html, "name", "twitter:description"));

      image = previewImage(html, new URL(response.url || rawUrl));
    }
  } catch (e) {
    console.error("General Scrape Error:", e);
  }

  if (
    repo &&
    (hostname === "github.com" || hostname === "www.github.com") &&
    title?.startsWith("GitHub - ")
  ) {
    title = title.slice("GitHub - ".length).split(": ")[0];
    description = description?.replace(/\s+-\s+[\w.-]+\/[\w.-]+$/, "") || "";
    if (description?.startsWith(title + ": ")) description = description.slice(title.length + 2);
    if (description)
      return {
        title,
        summary: description,
        description,
        image,
        category: "GitHub",
        suggestedCategories: ["GitHub"],
      };
  }
  if (partial) return { ...partial, image: image || partial.image };

  // 3. Final Fallback if everything failed completely
  if (!title && !description && !html) {
    const fallbackTitle = hostname.replace(/^www\./, "");
    return {
      title: fallbackTitle,
      description: `Link to ${fallbackTitle}`,
      summary: `Link to ${fallbackTitle}`,
      image: null,
      imageUnavailable: blocked ? "blocked" : "missing",
      category: "Web",
      suggestedCategories: ["Web"],
    };
  }

  // 4. AI Enrichment
  let finalTitle = title || "";
  let finalDescription = description || "";
  let finalSummary = description || ""; // Fallback summary to description if scraping found something
  let finalCategory = "Web";
  let finalSuggestions: string[] = ["Web"];

  // A slow summary provider must not discard a successful article preview.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const aiResult = await Promise.race([
    summarizeWithAI(html, title, description, existingCategories).catch(() => null),
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), 3500);
    }),
  ]);
  clearTimeout(timer);
  if (aiResult) {
    finalTitle = aiResult.title || finalTitle;
    finalSummary = aiResult.summary || finalSummary;
    finalDescription = aiResult.description || finalDescription;
    finalCategory = aiResult.category || finalCategory;
    finalSuggestions = aiResult.suggestedCategories || [finalCategory];
  }

  // 5. Technical Safety Net
  const { category, suggestions } = applyTechnicalSafetyNet(
    finalTitle,
    finalCategory,
    finalSuggestions,
  );

  // 6. Cleanup and normalization
  const resolvedTitle = finalTitle || hostname.replace(/^www\./, "") || "Link Vault Item";
  const resolvedSummary = finalSummary || "No summary available.";
  const resolvedDescription = finalDescription || "No description available.";

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    summary: resolvedSummary,
    image,
    category,
    suggestedCategories: Array.from(new Set(suggestions)),
    youtubeId,
  };
}
