import { Skeleton } from "@/shared/components/ui/skeleton";
export function VaultLoading({
  profile = false,
  children,
}: {
  profile?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex-1 min-w-0 overflow-hidden" role="status">
      <span className="sr-only">{profile ? "Loading profile" : "Loading links"}</span>
      {profile ? (
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 xl:px-12 py-6 md:py-10">
          <div className="flex gap-5 items-center border-b pb-6">
            <Skeleton className="size-14 md:size-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <div className="grid md:grid-cols-[1fr_25%] gap-8 mt-6">
            <div className="space-y-6">
              <Skeleton className="h-8 w-2/3" />
              {[0, 1, 2].map((i) => (
                <div className="space-y-2" key={i}>
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
            <div className="hidden md:block space-y-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-5 w-4/5" />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="@container px-3 md:px-6 py-4">{children}</div>
      )}
    </div>
  );
}
