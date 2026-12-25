import { vaultDbService } from "@/features/vault/services/vault.db.service";
import { VaultProvider } from "@/features/vault/context/VaultContext";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { VaultLinkForm } from "@/features/vault/components/VaultLinkForm";
import { getVaultAccount } from "./account";

export default async function VaultLayout({ children }: { children: React.ReactNode }) {
  const account = await getVaultAccount();
  if (!account) return children;
  const links = await vaultDbService.fetchLinks(account.supabase);
  return (
    <VaultProvider key={account.id} initialLinks={links}>
      <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
        <Sidebar userEmail={account.userEmail} userAvatarUrl={account.userAvatarUrl} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header
            userEmail={account.userEmail}
            userAvatarUrl={account.userAvatarUrl}
            name={account.name}
          />
          {children}
        </div>
      </div>
      <VaultLinkForm />
    </VaultProvider>
  );
}
