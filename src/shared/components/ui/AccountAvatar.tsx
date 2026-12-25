"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { cn } from "@/shared/utils/utils";

export function AccountAvatar({
  src,
  name,
  email,
  className,
}: {
  src?: string | null;
  name?: string;
  email: string;
  className?: string;
}) {
  const [broken, setBroken] = useState<string | null>(null);
  const parts = (name?.trim() || email.split("@")[0]).split(/[\s._-]+/).filter(Boolean);
  const initials = (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "");
  return (
    <span
      className={cn(
        "grid shrink-0 overflow-hidden place-items-center rounded-full bg-accent text-primary font-semibold",
        className,
      )}
    >
      {src && broken !== src && /^https?:\/\//i.test(src) ? (
        <Image
          src={src}
          width={96}
          height={96}
          unoptimized
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          alt=""
          onError={() => setBroken(src)}
        />
      ) : (
        initials.toUpperCase() || <UserRound size={18} />
      )}
    </span>
  );
}
