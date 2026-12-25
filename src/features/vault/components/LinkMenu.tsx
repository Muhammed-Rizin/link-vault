"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { DropdownMenu } from "radix-ui";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

export function LinkMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
      <DropdownMenu.Root modal={false}>
        <ActionTooltip>
          <DropdownMenu.Trigger
            aria-label="Link options"
            className="size-9 lg:size-7 grid place-items-center rounded-md text-muted-foreground hover:bg-accent data-[state=open]:bg-accent"
            onClick={(event) => event.stopPropagation()}
          >
            <Ellipsis size={17} />
          </DropdownMenu.Trigger>
        </ActionTooltip>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            collisionPadding={10}
            onClick={(event) => event.stopPropagation()}
            className="z-30 min-w-36 rounded-lg border bg-popover p-1 shadow-lg text-sm [&_[role=menuitem]]:flex [&_[role=menuitem]]:items-center [&_[role=menuitem]]:gap-2 [&_[role=menuitem]]:rounded-md [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:min-h-10 lg:[&_[role=menuitem]]:min-h-8 [&_[role=menuitem]]:outline-none"
          >
            <DropdownMenu.Item onSelect={onEdit} className="data-highlighted:bg-accent">
              <Pencil size={15} />
              Edit
            </DropdownMenu.Item>
            <DropdownMenu.Item
              onSelect={onDelete}
              className="data-highlighted:bg-destructive/10 text-destructive"
            >
              <Trash2 size={15} />
              Delete
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
