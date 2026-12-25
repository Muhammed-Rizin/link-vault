"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useId, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { DropdownMenu } from "radix-ui";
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
  variant?: "full" | "icon" | "dropdown" | "binary" | "compact";
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const groupName = useId();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const current = modes.find((mode) => mounted && mode.id === theme);
  const Current = current?.icon ?? Monitor;
  if (variant === "compact") {
    return (
      <div
        role="radiogroup"
        aria-label="Appearance"
        className={cn(
          "inline-flex shrink-0 items-center rounded-full border bg-background p-0.5 text-muted-foreground",
          className,
        )}
      >
        {modes.map(({ id, label, icon: Icon }) => (
          <label key={id} title={label} className="relative cursor-pointer">
            <input
              type="radio"
              className="peer sr-only"
              name={groupName}
              value={id}
              aria-label={label + " theme"}
              checked={mounted && theme === id}
              onChange={() => setTheme(id)}
            />
            <span className="grid size-8 place-items-center rounded-full hover:text-foreground peer-checked:bg-muted peer-checked:text-foreground peer-checked:shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-primary motion-safe:transition-colors">
              <Icon size={16} aria-hidden="true" />
            </span>
          </label>
        ))}
      </div>
    );
  }
  if (variant === "binary") {
    const dark = mounted && resolvedTheme === "dark";
    return (
      <button
        type="button"
        role="switch"
        aria-label="Dark mode"
        aria-checked={dark}
        disabled={!mounted}
        onClick={() => setTheme(dark ? "light" : "dark")}
        className={cn(
          "relative isolate inline-flex shrink-0 items-center rounded-full border border-border/80 bg-muted/70 p-1 text-muted-foreground shadow-inner disabled:cursor-default",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1 size-7 rounded-full bg-card shadow-sm ring-1 ring-border/60 motion-safe:transition-transform motion-safe:duration-200 dark:translate-x-full"
        />
        <span className="relative grid size-7 place-items-center text-primary dark:text-muted-foreground">
          <Sun size={16} />
        </span>
        <span className="relative grid size-7 place-items-center dark:text-primary">
          <Moon size={15} />
        </span>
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
          className="flex flex-1 min-h-9 gap-1.5 justify-center items-center rounded-md text-muted-foreground hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-primary aria-pressed:font-semibold"
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </div>
  );
  if (variant === "full") return <div className={className}>{choices}</div>;
  return (
    <DropdownMenu.Root modal={false}>
      <ActionTooltip>
        <DropdownMenu.Trigger
          aria-label={current ? "Appearance: " + current.label : "Appearance"}
          className={cn(
            "size-9 grid place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground",
            className,
          )}
        >
          <Current key={current?.id} size={17} className="vault-confirm" />
        </DropdownMenu.Trigger>
      </ActionTooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          collisionPadding={10}
          sideOffset={8}
          className="z-[80] w-48 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
        >
          <DropdownMenu.Label className="px-2.5 py-2 text-xs font-medium text-muted-foreground">
            Appearance
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={theme} onValueChange={setTheme}>
            {modes.map(({ id, label, icon: Icon }) => (
              <DropdownMenu.RadioItem
                key={id}
                value={id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 h-10 text-sm outline-none data-highlighted:bg-muted aria-checked:text-primary"
              >
                <Icon size={16} />
                {label}
                <DropdownMenu.ItemIndicator className="ml-auto">
                  <Check size={16} />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
