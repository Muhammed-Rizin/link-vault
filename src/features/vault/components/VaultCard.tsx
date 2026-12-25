"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import * as React from "react";
import { LinkMenu } from "./LinkMenu";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { SiteIdentity } from "@/shared/components/ui/SiteIcon";
import { Card, CardContent } from "@/shared/components/ui/card";

import type { VaultLink } from "@/shared/services/supabase";
import { VaultLinkCover } from "./VaultLinkCover";

type VaultCardProps = {
  link: VaultLink;
  onOpenDetails: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function VaultCard({ link, onOpenDetails, onEdit, onDelete }: VaultCardProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(link.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card
      className="border border-border/80 bg-card text-card-foreground relative flex h-full cursor-pointer flex-col justify-end overflow-hidden rounded-xl shadow-xs"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button, a, [role=menu]")) return;
        event.currentTarget.focus({ preventScroll: true });
        onOpenDetails();
      }}
      role="button"
      aria-label={link.title}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpenDetails();
        }
      }}
    >
      <div className="relative shrink-0">
        <VaultLinkCover link={link} layout="grid" />
        <span className="absolute bottom-0 left-3 max-w-[80%] truncate bg-card text-primary text-xs font-medium rounded-t-md px-2.5 pt-1.5">
          {link.category}
        </span>
      </div>

      {/* Main Card Content */}
      <CardContent className="flex flex-1 flex-col justify-start px-3 pt-2 pb-1.5 gap-2 lg:px-4 lg:pt-3 lg:pb-2 lg:gap-3">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 break-words text-[15px] lg:text-base leading-5 lg:leading-6 font-semibold text-foreground flex-1 min-w-0">
              {link.title}
            </h3>

            <LinkMenu onEdit={onEdit} onDelete={onDelete} />
          </div>

          {link.summary && (
            <p className="line-clamp-2 lg:line-clamp-3 text-xs lg:text-sm leading-relaxed text-muted-foreground break-words">
              {link.summary}
            </p>
          )}
        </div>

        {/* Footer Actions Anchored at Bottom */}
        <div className="mt-auto pt-1 border-t border-border/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <SiteIdentity url={link.url} />
          </div>

          <div className="flex items-center gap-1">
            <ActionTooltip>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={handleCopy}
                aria-label={copied ? "Copied" : "Copy URL"}
                className="rounded-md text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                {copied ? (
                  <Check className="vault-confirm size-3 text-emerald-500" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
            </ActionTooltip>

            <Button
              asChild
              size="icon-sm"
              variant="outline"
              className="rounded-md border-transparent bg-transparent hover:bg-accent transition-colors"
            >
              <ActionTooltip>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open target link"
                  onClick={(event) => event.stopPropagation()}
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </ActionTooltip>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
