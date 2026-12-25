"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useEffect, useRef } from "react";
import { LayoutGrid, List, Plus, Search, ChevronDown, Folders } from "lucide-react";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { AccountAvatar } from "../ui/AccountAvatar";
import type { Account } from "./Sidebar";
import { useVault } from "@/features/vault/context/VaultContext";
import { ThemeToggle } from "@/shared/components/ui/ThemeToggle";

export function Header({ userEmail, userAvatarUrl, name }: Account & { name?: string }) {
  const {
    setMobileCategoriesOpen,
    searchQuery,
    setSearchQuery,
    openCreateForm,
    activeCategory,
    viewMode,
    setViewMode,
  } = useVault();
  const router = useRouter();
  const profile = usePathname() === "/profile";
  const categories = () => setMobileCategoriesOpen(true);
  const searchRef = useRef<HTMLInputElement>(null);
  function search() {
    if (profile) router.push("/links?search=1");
    else searchRef.current?.focus();
  }
  useEffect(() => {
    if (!profile && new URLSearchParams(location.search).has("search")) searchRef.current?.focus();
  }, [profile]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || document.querySelector('[role="dialog"]')) return;
      if (e.key === "k") {
        e.preventDefault();
        if (profile) router.push("/links?search=1");
        else searchRef.current?.focus();
      }
      if (e.key === "n") {
        e.preventDefault();
        openCreateForm();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [openCreateForm, profile, router]);
  return (
    <>
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b bg-card px-3 lg:px-6 py-2 shrink-0">
        <button
          className="flex flex-1 items-center gap-1 min-w-0 text-base font-semibold lg:hidden"
          onClick={categories}
        >
          <span className="truncate">
            {profile ? "Categories" : activeCategory === "All" ? "All links" : activeCategory}
          </span>
          <ChevronDown size={16} className="shrink-0" />
        </button>
        {profile ? (
          <Link
            href="/links"
            className="hidden lg:block text-sm text-muted-foreground hover:text-primary"
          >
            Back to links
          </Link>
        ) : (
          <label className="relative min-w-0 flex-1 max-lg:order-last max-lg:basis-full max-lg:flex-none">
            <Search
              size={15}
              className="pointer-events-none absolute left-2.5 top-[10px] text-muted-foreground"
            />
            <input
              ref={searchRef}
              type="search"
              aria-label="Search links"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search links"
              className="h-9 w-full lg:max-w-md rounded-md pl-9 pr-3 bg-muted/50 lg:text-sm"
            />
          </label>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {!profile && (
            <ActionTooltip>
              <button
                className="size-9 grid place-items-center rounded-md hover:bg-muted"
                aria-label={viewMode === "list" ? "Grid view" : "List view"}
                onClick={() => setViewMode(viewMode === "list" ? "grid" : "list")}
              >
                {viewMode === "list" ? (
                  <LayoutGrid className="vault-confirm" size={16} />
                ) : (
                  <List className="vault-confirm" size={16} />
                )}
              </button>
            </ActionTooltip>
          )}
          <ThemeToggle variant="compact" />
          <ActionTooltip>
            <Link
              href="/profile"
              prefetch={false}
              aria-label="Profile"
              className="grid size-9 place-items-center rounded-full text-sm font-medium text-primary"
            >
              <AccountAvatar
                src={userAvatarUrl}
                name={name}
                email={userEmail}
                className="size-8 text-xs"
              />
            </Link>
          </ActionTooltip>
        </div>
      </header>

      <nav className="lg:hidden order-last flex shrink-0 justify-around border-t bg-card pt-1 pb-[max(4px,env(safe-area-inset-bottom))] [&>button]:grid [&>button]:place-items-center [&>button]:h-11 [&>button]:min-w-16 [&>button>svg]:size-4 text-[11px]">
        <button onClick={categories}>
          <Folders />
          Categories
        </button>
        <button onClick={search}>
          <Search />
          Search
        </button>
        <button className="text-primary" onClick={() => openCreateForm()}>
          <Plus />
          Save
        </button>
      </nav>
    </>
  );
}
