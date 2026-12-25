import { LandingPage } from "@/features/landing/components/LandingPage";
import { VaultDashboardPage } from "@/features/vault/pages/VaultDashboardPage";
import { getVaultAccount } from "./account";
export default async function Page() {
  const account = await getVaultAccount();
  if (!account) return <LandingPage isLoggedIn={false} />;
  return <VaultDashboardPage />;
}
