"use client";

import { Select as Primitive } from "radix-ui";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode } from "react";
import { cn } from "@/shared/utils/utils";

export type SelectChoice = {
  value: string;
  label: string;
  icon?: ReactNode;
  hint?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className,
}: {
  label: string;
  value: string;
  options: SelectChoice[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const selected = options.find((item) => item.value === value);
  return (
    <Primitive.Root value={value} onValueChange={onChange} disabled={disabled}>
      <Primitive.Trigger
        aria-label={label}
        className={cn(
          "w-full min-w-0 h-10 flex items-center gap-2 rounded-md border bg-card px-3 text-left text-sm font-normal focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60",
          className,
        )}
      >
        {selected?.icon}
        <Primitive.Value className="truncate">{selected?.label || value}</Primitive.Value>
        <Primitive.Icon className="ml-auto shrink-0 text-muted-foreground">
          <ChevronDown size={15} />
        </Primitive.Icon>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          position="popper"
          align="start"
          sideOffset={5}
          collisionPadding={12}
          className="z-[60] w-[var(--radix-select-trigger-width)] min-w-[min(215px,90vw)] max-w-[calc(100vw-24px)] max-h-[min(320px,var(--radix-select-content-available-height))] rounded-lg border bg-popover text-popover-foreground p-1 shadow-md overflow-hidden"
        >
          <Primitive.ScrollUpButton className="grid place-items-center">
            <ChevronUp size={14} />
          </Primitive.ScrollUpButton>
          <Primitive.Viewport>
            {options.map((item) => (
              <Primitive.Item
                key={item.value}
                value={item.value}
                textValue={item.label}
                className="flex items-center min-h-10 px-2 gap-2 rounded-md text-sm cursor-pointer outline-none data-highlighted:bg-accent data-[state=checked]:text-primary"
              >
                {item.icon}
                <div className="min-w-0">
                  <Primitive.ItemText>{item.label}</Primitive.ItemText>
                  {item.hint && (
                    <div className="truncate text-[11px] text-muted-foreground">{item.hint}</div>
                  )}
                </div>
                <Primitive.ItemIndicator className="ml-auto">
                  <Check size={15} />
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
          <Primitive.ScrollDownButton className="grid place-items-center">
            <ChevronDown size={14} />
          </Primitive.ScrollDownButton>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
