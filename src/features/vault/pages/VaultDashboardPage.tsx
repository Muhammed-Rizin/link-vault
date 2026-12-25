"use client";

import { useVault } from "@/features/vault/context/VaultContext";
import { VaultGrid } from "@/features/vault/components/VaultGrid";

import { VaultDeleteDialog } from "@/features/vault/components/VaultDeleteDialog";
import { VaultDetailsModal } from "@/features/vault/components/VaultDetailsModal";
import { PullToRefresh } from "@/shared/components/ui/pull-to-refresh";

export function VaultDashboardPage() {
  const { selectedLink, setSelectedLink } = useVault();
  return (
    <>
      <PullToRefresh onRefresh={() => window.location.reload()} />
      <VaultGrid />
      <VaultDetailsModal link={selectedLink} onClose={() => setSelectedLink(null)} />
      <VaultDeleteDialog />
    </>
  );
}
