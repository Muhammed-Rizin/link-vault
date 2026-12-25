"use client";
import { useState } from "react";
import Image from "next/image";
import { Globe } from "lucide-react";

const marks: Record<string, string> = {
  "google.com": "google-icon.svg",
  "github.com": "github-icon.svg",
  "figma.com": "figma.svg",
  "youtube.com": "youtube-icon.svg",
  "youtu.be": "youtube-icon.svg",
  "instagram.com": "instagram-icon.svg",
  "web.dev": "web-dev-icon.svg",
  "sheets.google.com": "sheets.png",
};

export function SiteIcon({ domain, sheets = false }: { domain: string; sheets?: boolean }) {
  const host = siteDomain(domain);
  const mark = sheets ? "sheets.png" : Object.hasOwn(marks, host) ? marks[host] : undefined;
  const [failed, setFailed] = useState("");
  const src = mark
    ? "/brands/" + mark
    : "https://www.google.com/s2/favicons?sz=64&domain=" + encodeURIComponent(host);
  if (
    !host ||
    failed === src ||
    (!mark && (!host.includes(".") || host.endsWith(".local") || /^[0-9.]+$/.test(host)))
  )
    return <Globe className="size-[1em] shrink-0" aria-hidden />;
  return (
    <Image
      src={src}
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      alt=""
      width={24}
      height={24}
      unoptimized
      className={`size-[1em] shrink-0 object-contain ${mark === "github-icon.svg" || mark === "instagram-icon.svg" ? "dark:invert" : ""}`}
    />
  );
}

export function siteDomain(value: string) {
  try {
    const url = new URL(value.includes("://") ? value : "https://" + value);
    return /^https?:$/.test(url.protocol) ? url.hostname.replace(/^www\./i, "") : "";
  } catch {
    return "";
  }
}

export function SiteIdentity({ url, className = "" }: { url: string; className?: string }) {
  const host = siteDomain(url);
  return (
    <span className={"inline-flex min-w-0 max-w-full items-center gap-2 " + className}>
      <span className="flex shrink-0 text-[1.25em]">
        <SiteIcon
          domain={host}
          sheets={host === "docs.google.com" && url.includes("/spreadsheets/")}
        />
      </span>
      <span className="truncate">{host || "Link"}</span>
    </span>
  );
}
