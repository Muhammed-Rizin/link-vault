"use client";

import * as React from "react";
import { Play } from "lucide-react";
import type { VaultLink } from "@/shared/services/supabase";
import { extractYouTubeId } from "../services/enrichment/utils";
import { SiteIcon } from "@/shared/components/ui/SiteIcon";
import { SemanticCover } from "./SemanticCover";
import { cn } from "@/shared/utils/utils";

type VaultLinkCoverProps = {
  link: Pick<VaultLink, "url" | "title" | "youtube_id" | "preview_image_url">;
  layout: "grid" | "list" | "detail";
  className?: string;
};

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return "example.com";
  }
}

function getEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;

    // Google Sheets
    if (hostname === "docs.google.com" && pathname.includes("/spreadsheets/d/")) {
      const match = pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        return `https://docs.google.com/spreadsheets/d/${match[1]}/preview`;
      }
    }

    // Google Docs
    if (hostname === "docs.google.com" && pathname.includes("/document/d/")) {
      const match = pathname.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        return `https://docs.google.com/document/d/${match[1]}/preview`;
      }
    }

    // Google Slides
    if (hostname === "docs.google.com" && pathname.includes("/presentation/d/")) {
      const match = pathname.match(/\/presentation\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        return `https://docs.google.com/presentation/d/${match[1]}/preview`;
      }
    }

    // Google Drive PDF/Files
    if (hostname === "drive.google.com" && pathname.includes("/file/d/")) {
      const match = pathname.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
    }

    // Figma designs
    if (
      (hostname === "figma.com" || hostname === "www.figma.com") &&
      (pathname.includes("/design/") || pathname.includes("/file/"))
    ) {
      return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`;
    }
  } catch {
    // Ignore invalid URLs
  }
  return null;
}

export function VaultLinkCover({ link, layout, className }: VaultLinkCoverProps) {
  const [failedUrls, setFailedUrls] = React.useState<string[]>([]);
  const domain = getDomain(link.url);
  const youtubeId = link.youtube_id || extractYouTubeId(link.url);
  const hasYouTube = Boolean(youtubeId);
  const embedUrl = getEmbedUrl(link.url);
  const repo =
    domain === "github.com" &&
    link.url.match(/^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)(?:[/?#]|$)/i);
  const fallback = hasYouTube
    ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
    : repo
      ? `https://opengraph.githubassets.com/1/${repo[1]}/${repo[2]}`
      : null;
  const coverUrl =
    link.preview_image_url &&
    /^https?:\/\//i.test(link.preview_image_url) &&
    !failedUrls.includes(link.preview_image_url)
      ? link.preview_image_url
      : fallback;
  const imageFailed = !coverUrl || failedUrls.includes(coverUrl);

  // Layout 1: Main Dashboard Grid Cards
  if (layout === "grid") {
    if (coverUrl && !imageFailed) {
      return (
        <div
          className={cn(
            "relative aspect-[1.96] w-full overflow-hidden bg-muted/40 border-b border-border/80 shrink-0",
            className,
          )}
        >
          <img
            loading="lazy"
            src={coverUrl}
            alt=""
            className="h-full w-full object-cover opacity-95"
            onError={() => setFailedUrls((prev) => [...prev, coverUrl])}
            referrerPolicy="no-referrer"
          />
          {hasYouTube ? (
            <>
              <div className="absolute inset-0 grid place-items-center">
                <div className="grid size-10 place-items-center rounded-full bg-black/70 text-white shadow-sm">
                  <Play className="size-4 fill-white ml-0.5" />
                </div>
              </div>
            </>
          ) : null}
        </div>
      );
    }

    return <SemanticCover title={link.title} url={link.url} className={className} />;
  }

  // Layout 2: List View Row Thumbnail
  if (layout === "list") {
    if (coverUrl && !imageFailed) {
      return (
        <div
          className={cn(
            "shrink-0 overflow-hidden rounded-lg border border-border/80 bg-muted flex items-center justify-center size-10 shadow-xs",
            className,
          )}
        >
          <img
            loading="lazy"
            src={coverUrl}
            alt=""
            className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setFailedUrls((prev) => [...prev, coverUrl])}
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }

    return (
      <div
        className={cn(
          "shrink-0 overflow-hidden rounded-lg border border-border/80 bg-muted flex items-center justify-center size-10 shadow-xs",
          className,
        )}
      >
        <SiteIcon domain={domain} sheets={link.url.includes("/spreadsheets/")} />
      </div>
    );
  }

  // Layout 3: Details Modal Cover (interactive iframes or banners)
  if (layout === "detail") {
    if (hasYouTube) {
      return (
        <div
          className={cn(
            "relative aspect-video w-full overflow-hidden bg-black border-b border-border/80",
            className,
          )}
        >
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        </div>
      );
    }

    if (embedUrl && (!link.preview_image_url || imageFailed)) {
      return (
        <div
          className={cn(
            "relative aspect-video w-full overflow-hidden bg-black border-b border-border/80",
            className,
          )}
        >
          <iframe
            src={embedUrl}
            title="Interactive preview"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      );
    }

    if (coverUrl && !imageFailed) {
      return (
        <div
          className={cn(
            "relative aspect-video w-full overflow-hidden bg-muted/40 border-b border-border/80",
            className,
          )}
        >
          <img
            loading="lazy"
            src={coverUrl}
            alt=""
            className="h-full w-full object-cover opacity-95"
            onError={() => setFailedUrls((prev) => [...prev, coverUrl])}
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }

    return <SemanticCover title={link.title} url={link.url} className={cn("h-48", className)} />;
  }

  return null;
}
