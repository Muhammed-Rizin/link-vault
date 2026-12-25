import { cache } from "react";
import { createClient } from "@/shared/services/supabase/server";

export const getVaultAccount = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return {
    supabase,
    id: user.id,
    name:
      typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : undefined,
    userEmail: user.email ?? "researcher@link-vault.dev",
    userAvatarUrl:
      typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : null,
  };
});
