"use client";

import { VaultLogo } from "@/shared/components/ui/VaultLogo";
import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Folder, PanelLeft, Plus, Search, Library, FolderOpen } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import { useVault } from "@/features/vault/context/VaultContext";

export type Account = { userEmail: string; userAvatarUrl: string | null };

function Categories({ mobile = false }: { mobile?: boolean }) {
  const vault = useVault();
  const profile = usePathname() === "/profile";
  const [filter, setFilter] = useState("");
  const current = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!filter) current.current?.scrollIntoView({ block: "nearest" });
  }, [filter, vault.activeCategory]);
  const counts = new Map<string, number>();
  for (const link of vault.links) {
    const name = (link.category ?? "").trim().replace(/\s+/g, " ");
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  function row(name: string) {
    const active = !profile && vault.activeCategory === name;
    const Icon = name === "All" ? Library : active ? FolderOpen : Folder;
    return (
      <button
        key={name}
        ref={active ? current : undefined}
        aria-current={active}
        title={name}
        onClick={() => vault.setActiveCategory(name)}
        className="vault-category flex w-full items-center gap-3 px-3 h-11 lg:h-9 rounded-md text-sm hover:bg-muted aria-[current=true]:bg-secondary aria-[current=true]:text-primary aria-[current=true]:font-medium"
      >
        <Icon size={16} className="shrink-0" />
        <span className="truncate">{name === "All" ? "All links" : name}</span>
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          {name === "All" ? vault.links.length : counts.get(name)}
        </span>
      </button>
    );
  }
  const matches = vault.categories.filter(
    (c) => c !== "All" && c.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  return (
    <>
      <div className="flex items-center gap-2 px-3 mx-1 rounded-lg bg-muted/60 text-muted-foreground focus-within:bg-card focus-within:text-foreground">
        <Search size={15} className="shrink-0" />
        <input
          type="search"
          aria-label="Find a category"
          placeholder="Find a category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="min-w-0 h-10 lg:h-9 lg:text-sm flex-1 bg-transparent focus-visible:outline-none text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <div className="pt-2">{row("All")}</div>
      {/* <p className="px-3 mt-3 mb-1 text-[13px] font-medium text-muted-foreground">
        Categories
      </p> */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar space-y-1">
        {matches.map(row)}
        {!matches.length && (
          <p className="p-3 text-sm text-muted-foreground">
            {filter ? "No matching categories" : "Save a link to create a category"}
          </p>
        )}
      </div>
      {/* <button
        className="flex items-center gap-2 h-10 shrink-0 px-2 border-t text-sm font-medium text-muted-foreground hover:text-primary"
        onClick={() => {
          vault.setMobileCategoriesOpen(false);
          vault.openCreateForm();
        }}
      >
        <Plus size={15} />
        New category
      </button> */}
      {/* {mobile && (
        <p className="text-xs text-muted-foreground">
          Edit a link to move it. Empty categories disappear automatically.
        </p>
      )} */}
    </>
  );
}

export function Sidebar(props: Account) {
  const { collapsedSidebar, setCollapsedSidebar, mobileCategoriesOpen, setMobileCategoriesOpen } =
    useVault();
  return (
    <>
      <aside
        aria-label={props.userEmail}
        className={`vault-sidebar hidden lg:flex flex-col gap-2 border-r bg-card/50 shrink-0 px-3 pb-3 ${collapsedSidebar ? "w-14" : "w-[244px]"}`}
      >
        <div className="flex items-center justify-between h-14 px-1 shrink-0">
          {!collapsedSidebar && (
            <span className="flex items-center gap-2 font-semibold">
              <VaultLogo />
              Link Vault
            </span>
          )}
          <ActionTooltip>
            <button
              className="grid size-8 place-items-center rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
              aria-label="Toggle sidebar"
              onClick={() => setCollapsedSidebar(!collapsedSidebar)}
            >
              <PanelLeft size={18} />
            </button>
          </ActionTooltip>
        </div>
        {!collapsedSidebar && <Categories />}
      </aside>
      <Dialog open={mobileCategoriesOpen} onOpenChange={setMobileCategoriesOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="vault-sheet top-auto bottom-0 translate-y-0 max-w-full h-[80dvh] flex flex-col gap-2 rounded-b-none p-4 pb-[max(16px,env(safe-area-inset-bottom))]"
        >
          <DialogTitle className="py-2">Categories</DialogTitle>
          <Categories mobile />
        </DialogContent>
      </Dialog>
    </>
  );
}
