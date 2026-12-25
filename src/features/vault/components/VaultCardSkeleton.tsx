import { Skeleton } from "@/shared/components/ui/skeleton";
import { Card, CardContent } from "@/shared/components/ui/card";

export function VaultCardSkeleton() {
  return (
    <Card className="border border-border/80 bg-card flex h-full flex-col overflow-hidden rounded-xl shadow-xs">
      <div className="relative shrink-0">
        <Skeleton className="aspect-video w-full rounded-none" />
        <div className="absolute bottom-0 left-3 bg-card rounded-t-md px-2.5 pt-1.5">
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
      <CardContent className="flex flex-1 flex-col px-3 pt-2 pb-1.5 gap-2 lg:px-4 lg:pt-3 lg:pb-2 lg:gap-3">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-3 lg:h-4 w-11/12" />
              <Skeleton className="h-3 lg:h-4 w-1/2" />
            </div>
            <div className="grid size-9 lg:size-7 place-items-center">
              <Skeleton className="h-1 w-4" />
            </div>
          </div>
          <div className="space-y-2 py-1">
            <Skeleton className="h-3 lg:h-3.5 w-full" />
            <Skeleton className="h-3 lg:h-3.5 w-4/5" />
            <Skeleton className="hidden lg:block h-3.5 w-2/3" />
          </div>
        </div>
        <div className="mt-auto pt-1 border-t border-border/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="flex items-center gap-1">
            {[0, 1].map((i) => (
              <div key={i} className="size-8 grid place-items-center">
                <Skeleton className="size-4" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function BreadcrumbSkeleton({ nested = false }: { nested?: boolean }) {
  return (
    <div className="mb-4 hidden lg:flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {nested && (
          <>
            <Skeleton className="h-3 w-12" />
            <Skeleton className="size-3 rounded-full" />
          </>
        )}
        <Skeleton className="h-5 w-20" />
      </div>
      <Skeleton className="h-9 w-28 rounded-full" />
    </div>
  );
}

export function LinkSkeletons({ list = false }: { list?: boolean }) {
  if (list)
    return (
      <div className="divide-y">
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className="flex h-16 items-center gap-3 px-3">
            <Skeleton className="size-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-2 w-1/3" />
            </div>
            <Skeleton className="size-6" />
          </div>
        ))}
      </div>
    );
  return (
    <section className="vault-grid">
      {Array.from({ length: 9 }, (_, index) => (
        <VaultCardSkeleton key={index} />
      ))}
    </section>
  );
}
