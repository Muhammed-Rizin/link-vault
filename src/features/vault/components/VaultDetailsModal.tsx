"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useRef, useState } from "react";
import {
  CalendarDays,
  Link2,
  Folder,
  ArrowUpRight,
  Copy,
  Check,
  Pencil,
  Trash2,
} from "lucide-react";
import { SiteIdentity, siteDomain } from "@/shared/components/ui/SiteIcon";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import type { VaultLink } from "@/shared/services/supabase";
import { useVault } from "../context/VaultContext";
import { VaultLinkCover } from "./VaultLinkCover";

export function VaultDetailsModal({
  link,
  onClose,
}: {
  link: VaultLink | null;
  onClose: () => void;
}) {
  const { openEditForm, setDeletingLink } = useVault();
  const opener = useRef<Element | null>(null);
  const [message, setMessage] = useState("");
  if (!link) return null;
  const target = siteDomain(link.url);
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
          setMessage("");
        }}
        onCloseAutoFocus={() => {
          if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
        }}
        aria-describedby={undefined}
        className="vault-drawer top-0 left-auto right-0 translate-x-0 translate-y-0 h-dvh w-full max-w-full sm:max-w-lg rounded-none overflow-y-auto block bg-card overscroll-contain p-0 [&>button:last-child]:top-3 [&>button:last-child]:right-3 [&>button:last-child]:rounded-full [&>button:last-child]:bg-background/95 [&>button:last-child]:shadow-sm [&>button:last-child]:opacity-100"
      >
        <VaultLinkCover link={link} layout="detail" className="w-full rounded-none" />
        <div className="space-y-6 px-5 pt-5 pb-10 sm:px-7 sm:pt-6">
          <header className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <SiteIdentity url={link.url} />
            </div>
            <DialogTitle className="font-serif text-[1.75rem] sm:text-[2rem] font-normal leading-[1.14] tracking-tight text-pretty [overflow-wrap:anywhere]">
              {link.title || target}
            </DialogTitle>
          </header>
          <div className="flex items-center gap-2 text-sm font-medium [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:size-10 [&_button]:shrink-0 [&_button]:rounded-lg [&_button]:border [&_button]:transition-colors [&_button]:hover:bg-muted">
            <a
              className="group flex flex-1 items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg h-10 hover:bg-primary/90 transition-colors"
              href={/^https?:\/\//i.test(link.url) ? link.url : undefined}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open link{" "}
              <ArrowUpRight
                size={17}
                className="motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
            <ActionTooltip>
              <button
                type="button"
                aria-label={message === "Copied" ? "Copied" : "Copy URL"}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(link.url);
                    setMessage("Copied");
                  } catch {
                    setMessage("Select the address to copy it");
                  }
                }}
              >
                {message === "Copied" ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </ActionTooltip>
            <ActionTooltip>
              <button
                aria-label="Edit link"
                onClick={() => {
                  onClose();
                  openEditForm(link);
                }}
              >
                <Pencil size={17} />
              </button>
            </ActionTooltip>
            <ActionTooltip>
              <button
                aria-label="Delete link"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => {
                  onClose();
                  setDeletingLink(link);
                }}
              >
                <Trash2 size={17} />
              </button>
            </ActionTooltip>
          </div>
          <div role="status" className="text-xs text-muted-foreground empty:hidden">
            {message}
          </div>
          {message && message !== "Copied" && (
            <input
              readOnly
              aria-label="Address to copy"
              value={link.url}
              onFocus={(e) => e.target.select()}
              className="w-full rounded border px-2 h-9 text-sm"
            />
          )}

          {link.summary && (
            <p className="leading-relaxed whitespace-pre-wrap break-words">{link.summary}</p>
          )}
          <dl className="divide-y border-y text-sm [&>div]:grid [&>div]:grid-cols-[6.5rem_minmax(0,1fr)] [&>div]:items-center [&>div]:py-3.5 [&_dt]:flex [&_dt]:items-center [&_dt]:gap-2 [&_dt]:text-muted-foreground [&_dd]:min-w-0 [&_dd]:font-medium">
            <div>
              <dt>
                <Link2 size={16} />
                Source
              </dt>
              <dd>
                <a
                  className="inline-flex max-w-full items-center gap-1 hover:underline underline-offset-4"
                  href={
                    /^https?:\/\//i.test(link.source_url || link.url)
                      ? link.source_url || link.url
                      : undefined
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <SiteIdentity url={link.source_url || link.url} />
                  <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                </a>
              </dd>
            </div>
            <div>
              <dt>
                <Folder size={16} />
                Category
              </dt>
              <dd>
                <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-primary/10 text-primary px-2.5 py-1 text-xs">
                  <span className="size-1.5 shrink-0 rounded-full bg-current" />
                  <span className="[overflow-wrap:anywhere]">
                    {link.category || "Uncategorized"}
                  </span>
                </span>
              </dd>
            </div>
            <div>
              <dt>
                <CalendarDays size={16} />
                Saved
              </dt>
              <dd>
                <time dateTime={link.created_at}>
                  {new Date(link.created_at).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </dd>
            </div>
          </dl>
        </div>
      </DialogContent>
    </Dialog>
  );
}
