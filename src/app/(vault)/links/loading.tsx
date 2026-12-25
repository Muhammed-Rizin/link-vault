import { BreadcrumbSkeleton, LinkSkeletons } from "@/features/vault/components/VaultCardSkeleton";
import { VaultLoading } from "@/shared/components/layout/VaultLoading";
export default function Loading() {
  return (
    <VaultLoading>
      <BreadcrumbSkeleton />
      <LinkSkeletons />
    </VaultLoading>
  );
}
