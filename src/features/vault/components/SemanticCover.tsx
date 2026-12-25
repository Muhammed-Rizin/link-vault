import { SiteIcon } from "@/shared/components/ui/SiteIcon";

import { cn } from "@/shared/utils/utils";

type SemanticCoverProps = {
  url: string;
  title?: string;
  className?: string;
};

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return "web-page";
  }
}

export function SemanticCover({ url, title, className }: SemanticCoverProps) {
  const domain = getDomain(url);

  const path = URL.canParse(url) ? new URL(url).pathname.split("/").filter(Boolean) : [];
  const article =
    domain === "medium.com" ||
    domain.endsWith(".medium.com") ||
    domain.endsWith(".substack.com") ||
    /\/(blog|posts?|articles?)\//i.test(url);
  if (article && title && title !== domain) {
    return (
      <div
        className={cn(
          "aspect-[1.96] w-full overflow-hidden flex flex-col justify-center bg-muted/50 border-b p-5",
          className,
        )}
      >
        <span className="text-[11px] text-muted-foreground truncate">{domain}</span>
        <p className="font-serif text-xl leading-tight break-words line-clamp-3 mt-2">{title}</p>
      </div>
    );
  }
  const label = domain === "github.com" && path.length > 1 ? path.slice(0, 2).join(" / ") : domain;
  return (
    <div
      className={cn(
        "relative overflow-hidden aspect-[1.96] w-full border-b bg-muted/50 flex items-center justify-center",
        className,
      )}
    >
      <div className="absolute inset-0 clip-paper" aria-hidden />
      <div className="relative flex flex-col items-center gap-3 min-w-0 w-full px-4">
        <span className="text-[38px]">
          <SiteIcon domain={domain} sheets={url.includes("/spreadsheets/")} />
        </span>
        <p className="max-w-full truncate text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}
