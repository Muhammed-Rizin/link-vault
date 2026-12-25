"use client";

import Link from "next/link";
import { SiteIdentity, siteDomain } from "@/shared/components/ui/SiteIcon";
import { AccountAvatar } from "@/shared/components/ui/AccountAvatar";
import { ArrowUpRight, Bookmark, LogOut } from "lucide-react";
import * as React from "react";
import { createClient as createSupabaseBrowserClient } from "@/shared/services/supabase/client";
import { APIConfiguration } from "../components/APIConfiguration";
import { useProfileForm } from "../hooks/useProfileForm";
import { PersonaForm } from "../components/PersonaForm";
import { LinkedIdentities } from "../components/LinkedIdentities";

import { PreviewRepair } from "../components/PreviewRepair";
import { useVault } from "@/features/vault/context/VaultContext";
import { ThemeToggle } from "@/shared/components/ui/ThemeToggle";

function SignOut() {
  const { handleLogout, isSigningOut } = useVault();
  return (
    <button
      className="inline-flex shrink-0 items-center gap-1.5 h-9 text-sm text-muted-foreground hover:text-destructive"
      disabled={isSigningOut}
      onClick={handleLogout}
    >
      <LogOut size={15} /> Sign out
    </button>
  );
}

function ProfileCategories() {
  const { links: initialLinks, setMobileCategoriesOpen, collapsedSidebar } = useVault();
  const categories = new Map<string, number>();
  for (const link of initialLinks) {
    const name = (link.category ?? "").trim().replace(/\s+/g, " ");
    if (name) categories.set(name, (categories.get(name) ?? 0) + 1);
  }
  const domains = new Map<string, number>();
  for (const link of initialLinks) {
    if (!URL.canParse(link.url)) continue;
    const domain = siteDomain(link.url);
    if (!domain) continue;
    domains.set(domain, (domains.get(domain) ?? 0) + 1);
  }
  const sortedCategories = [...categories].sort((a, b) => b[1] - a[1]);
  return (
    <aside className="min-w-0 border-t md:border-t-0 md:border-l md:pl-7 pt-3">
      <Link href="/links" className="flex items-center gap-2 text-sm font-medium">
        <Bookmark size={16} className="text-primary" />
        Your vault <ArrowUpRight size={16} className="ml-auto" />
      </Link>
      <div className="grid grid-cols-2 border-b py-5 mb-4 text-xs text-muted-foreground">
        {[
          [initialLinks.length, "Links"],
          [categories.size, "Categories"],
        ].map(([count, caption]) => (
          <div key={caption}>
            <strong className="block text-2xl font-medium text-foreground tabular-nums">
              {count}
            </strong>
            {caption}
          </div>
        ))}
      </div>
      <div className={collapsedSidebar ? "" : "lg:hidden"}>
        <h2 className="text-sm font-semibold mt-5 mb-2">Categories</h2>
        {!sortedCategories.length && (
          <p className="text-sm text-muted-foreground">Save a link to create a category.</p>
        )}
        <button
          onClick={() => setMobileCategoriesOpen(true)}
          className="lg:hidden flex items-center gap-2 h-10 text-sm text-primary"
        >
          Find a category <ArrowUpRight size={14} />
        </button>
        {sortedCategories.map(([name, count]) => (
          <Link
            href={"/links?category=" + encodeURIComponent(name)}
            key={name}
            className="flex items-center gap-3 h-10 text-sm hover:text-primary"
          >
            <span className="truncate">{name}</span>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">{count}</span>
          </Link>
        ))}
      </div>
      {!collapsedSidebar && domains.size > 0 && (
        <section className="hidden lg:block">
          <h2 className="text-sm font-semibold mt-5 mb-2">Most saved sites</h2>
          {[...domains]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([domain, count]) => (
              <div key={domain} className="flex h-9 items-center gap-2 text-sm">
                <SiteIdentity url={domain} />
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">{count}</span>
              </div>
            ))}
        </section>
      )}
    </aside>
  );
}

interface ProfilePageProps {
  userEmail: string;
  userAvatarUrl: string | null;
}

export function ProfilePage({ userEmail, userAvatarUrl }: ProfilePageProps) {
  const supabase = React.useMemo(() => createSupabaseBrowserClient(), []);

  const { formData, setFormData, isSaving, feedback, handleSubmit, isConnected } =
    useProfileForm(supabase);

  const [tab, setTab] = React.useState("Profile");
  const avatar = formData.avatarUrl || userAvatarUrl;
  return (
    <>
      <main className="flex-1 overflow-y-auto">
        <div className="vault-page-enter mx-auto w-full max-w-[1220px] px-5 sm:px-8 xl:px-12 py-6 md:py-10">
          <div className="flex items-center gap-4 md:gap-6 border-b pb-6">
            <AccountAvatar
              email={userEmail}
              src={avatar}
              name={formData.fullName}
              className="size-14 md:size-20 text-xl md:text-2xl"
            />
            <div className="flex-1 min-w-0">
              <h1 className="truncate text-xl sm:text-3xl font-semibold">
                {formData.fullName || userEmail.split("@")[0]}
              </h1>
              <p className="text-sm text-muted-foreground truncate mt-1">{userEmail}</p>
              {formData.headline && (
                <p className="hidden sm:block text-sm mt-2 truncate">{formData.headline}</p>
              )}
            </div>
            <SignOut />
          </div>
          <div className="grid md:grid-cols-[minmax(0,1fr)_212px] xl:grid-cols-[minmax(0,1fr)_256px] gap-8 xl:gap-14 mt-5">
            <section className="min-w-0 profile-settings">
              <div className="flex gap-4 md:gap-5 text-sm border-b mb-6 overflow-x-auto whitespace-nowrap">
                {["Profile", "Preferences", "API keys"].map((name) => (
                  <button
                    key={name}
                    aria-pressed={tab === name}
                    onClick={() => setTab(name)}
                    className="h-10 border-b-2 border-transparent text-muted-foreground aria-pressed:border-primary aria-pressed:text-primary aria-pressed:font-medium"
                  >
                    {name}
                  </button>
                ))}
              </div>
              {tab === "Profile" && (
                <PersonaForm
                  formData={formData}
                  setFormData={setFormData}
                  isSaving={isSaving}
                  onSubmit={handleSubmit}
                />
              )}
              {tab === "Profile" && (
                <p role="status" className="text-sm text-primary">
                  {feedback}
                </p>
              )}
              {tab === "Preferences" && (
                <div className="space-y-7">
                  <div className="flex flex-wrap gap-3 items-center justify-between">
                    <h2 className="font-semibold">Appearance</h2>
                    <ThemeToggle variant="full" className="w-full sm:w-72" />
                  </div>
                  <PreviewRepair />
                  <LinkedIdentities isConnected={isConnected} />
                </div>
              )}
              {tab === "API keys" && <APIConfiguration />}
            </section>
            <ProfileCategories />
          </div>
        </div>
      </main>
    </>
  );
}
