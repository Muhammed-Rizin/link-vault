import { redirect } from "next/navigation";
import { VaultDashboardPage } from "@/features/vault/pages/VaultDashboardPage";
import { getVaultAccount } from "../account";
export default async function Page() {
  const account = await getVaultAccount();
  if (!account) redirect("/login");
  return <VaultDashboardPage />;
}
