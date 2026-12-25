"use client";

import { Tooltip } from "radix-ui";
import type { ReactElement } from "react";

export function ActionTooltip({ children }: { children: ReactElement<{ "aria-label"?: string }> }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          collisionPadding={10}
          className="action-tip z-[120] max-w-[min(18rem,90vw)] rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-md break-words"
        >
          {children.props["aria-label"]}
          <Tooltip.Arrow className="fill-foreground" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
