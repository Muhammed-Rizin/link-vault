import { redirect } from "next/navigation";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import { getVaultAccount } from "../account";
export default async function Page() {
  const account = await getVaultAccount();
  if (!account) redirect("/login");
  return <ProfilePage userEmail={account.userEmail} userAvatarUrl={account.userAvatarUrl} />;
}
