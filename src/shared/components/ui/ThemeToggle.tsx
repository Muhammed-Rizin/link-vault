"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { Popover } from "radix-ui";
import { cn } from "@/shared/utils/utils";

const modes = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];
const subscribe = () => () => {};

export function ThemeToggle({
  variant = "icon",
  className,
}: {
  variant?: "full" | "icon" | "dropdown" | "binary";
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const Current = mounted && resolvedTheme === "dark" ? Moon : Sun;
  if (variant === "binary") {
    const dark = mounted && resolvedTheme === "dark";
    return (
      <button
        type="button"
        role="switch"
        aria-label="Dark mode"
        aria-checked={dark}
        onClick={() => setTheme(dark ? "light" : "dark")}
        className={cn(
          "relative grid grid-cols-2 h-8 w-[60px] shrink-0 items-center justify-items-center rounded-full bg-muted text-muted-foreground",
          className,
        )}
      >
        <span
          aria-hidden
          className="absolute left-1 size-6 bg-card rounded-full shadow-xs motion-safe:transition-transform duration-200 aria-hidden:pointer-events-none"
          style={{ transform: dark ? "translateX(28px)" : "none" }}
        />
        <Sun size={15} className={cn("relative", !dark && "text-primary")} />
        <Moon size={15} className={cn("relative", dark && "text-primary")} />
      </button>
    );
  }
  const choices = (
    <div
      role="group"
      aria-label="Appearance"
      className="flex rounded-lg bg-background border p-1 gap-1 text-xs"
    >
      {modes.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          aria-pressed={mounted && theme === id}
          onClick={() => setTheme(id)}
          className="flex flex-1 min-h-9 gap-1.5 justify-center items-center rounded-md text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-primary aria-pressed:font-semibold"
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </div>
  );
  if (variant === "full") return <div className={className}>{choices}</div>;
  return (
    <Popover.Root>
      <ActionTooltip>
        <Popover.Trigger
          aria-label="Appearance"
          className={cn("size-9 grid place-items-center rounded-md hover:bg-muted", className)}
        >
          <Current
            size={17}
            className="motion-safe:transition-transform motion-safe:hover:rotate-12"
          />
        </Popover.Trigger>
      </ActionTooltip>
      <Popover.Portal>
        <Popover.Content
          align="end"
          collisionPadding={8}
          sideOffset={5}
          className="z-30 w-[min(272px,94vw)] rounded-xl border bg-card p-3 shadow-md"
        >
          <p className="text-sm font-medium mb-2">Appearance</p>
          {choices}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
