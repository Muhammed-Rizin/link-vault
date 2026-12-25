import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { VaultLink } from "@/shared/services/supabase";
import { sortCategories } from "../services/category.service";

const normalizeCategory = (value: string) => value.replace(/\s+/g, " ").trim();

export function useVaultNavigation(links: VaultLink[]) {
  const [collapsedSidebar, setCollapsedSidebar] = React.useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const selected = params.get("category") || "All";
  const setActiveCategory = (name: string) => {
    const target = "/links" + (name === "All" ? "" : "?category=" + encodeURIComponent(name));
    if (pathname === "/profile") router.push(target);
    else window.history.pushState(null, "", target);
    setMobileCategoriesOpen(false);
    setSearchQuery("");
  };
  const [searchQuery, setSearchQuery] = React.useState("");

  const categories = React.useMemo(() => {
    const unique = [
      ...new Set(links.map((link) => normalizeCategory(link.category ?? "")).filter(Boolean)),
    ];
    return sortCategories(["All", ...unique.filter((c) => c !== "All")]);
  }, [links]);

  const existingCategories = React.useMemo(() => {
    const raw = links.map((link) => normalizeCategory(link.category ?? "")).filter(Boolean);
    const unique = [...new Set(raw)];
    return sortCategories(unique);
  }, [links]);

  const activeCategory = categories.includes(selected) ? selected : "All";

  return {
    collapsedSidebar,
    setCollapsedSidebar,
    mobileCategoriesOpen,
    setMobileCategoriesOpen,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    categories,
    existingCategories,
  };
}
