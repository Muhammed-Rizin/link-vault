"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import * as React from "react";
import { LinkMenu } from "./LinkMenu";
import { ExternalLink, GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/shared/components/ui/button";

import type { VaultLink } from "@/shared/services/supabase";
import { SiteIcon, siteDomain } from "@/shared/components/ui/SiteIcon";

interface SortableVaultRowProps {
  link: VaultLink;
  onOpenDetails: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function SortableVaultRow({ link, onOpenDetails, onEdit, onDelete }: SortableVaultRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
    data: { type: "link", link },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const domain = siteDomain(link.url);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative flex items-center gap-1 sm:gap-3 min-h-16  sm:px-2 py-2 transition-colors hover:bg-muted/50"
    >
      {/* Drag handle */}
      <ActionTooltip>
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="touch-none cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors py-2 px-1 shrink-0"
          aria-label="Drag handle"
        >
          <GripVertical className="size-4" />
        </button>
      </ActionTooltip>

      {/* Main info & Preview */}
      <div
        className="flex flex-1 min-w-0 items-center gap-3 cursor-pointer"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          onOpenDetails();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails();
          }
        }}
      >
        <span className="grid place-items-center size-8 sm:size-10 shrink-0 text-[24px]">
          <SiteIcon
            domain={domain}
            sheets={domain === "docs.google.com" && link.url.includes("/spreadsheets/")}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-semibold group-hover:text-primary">
            {link.title || domain}
          </h4>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {domain}
            <span className="sm:hidden"> &middot; {link.category}</span>
          </p>
        </div>
        <span className="hidden sm:block max-w-[24%] truncate text-xs text-muted-foreground">
          {link.category}
        </span>
      </div>
      {/* Actions */}
      <div className="flex items-center gap-0.5 shrink-0">
        <Button
          asChild
          size="icon-sm"
          variant="outline"
          className="size-9 lg:size-7 rounded-md border-transparent bg-transparent text-muted-foreground hover:bg-muted transition-colors"
        >
          <ActionTooltip>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open link"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="size-4" />
            </a>
          </ActionTooltip>
        </Button>

        <LinkMenu onEdit={onEdit} onDelete={onDelete} />
      </div>
    </div>
  );
}
