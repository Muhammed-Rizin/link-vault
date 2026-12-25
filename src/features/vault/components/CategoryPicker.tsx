"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";

type CategoryPickerProps = {
  existingCategories: string[];
  categoryMode: "existing" | "new";
  selectedCategory: string;
  newCategoryName: string;
  onCategoryModeChange: (mode: "existing" | "new") => void;
  onSelectedCategoryChange: (category: string) => void;
  onNewCategoryNameChange: (category: string) => void;
};

export function CategoryPicker({
  existingCategories,
  categoryMode,
  selectedCategory,
  newCategoryName,
  onCategoryModeChange,
  onSelectedCategoryChange,
  onNewCategoryNameChange,
}: CategoryPickerProps) {
  const [choosing, setChoosing] = useState(false);
  const [filter, setFilter] = useState("");
  const selected = categoryMode === "new" ? newCategoryName : selectedCategory;
  const term = filter.replace(/\s+/g, " ").trim();
  const matches = existingCategories.filter((c) => c.toLowerCase().includes(term.toLowerCase()));
  const exact = matches.find((c) => c.toLowerCase() === term.toLowerCase());
  function choose(name: string, create = false) {
    onCategoryModeChange(create ? "new" : "existing");
    onSelectedCategoryChange(create ? "" : name);
    onNewCategoryNameChange(create ? name : "");
    setFilter("");
    setChoosing(false);
  }
  return (
    <div className="min-w-0">
      <span className="text-sm font-medium">Category</span>
      <button
        type="button"
        aria-label="Category"
        aria-expanded={choosing}
        onClick={() => setChoosing(!choosing)}
        className="flex w-full items-center gap-2 mt-1 border bg-background px-3 rounded-md h-10 text-left font-normal"
      >
        <span className="truncate">{selected || "Choose or create a category"}</span>
        <ChevronDown
          size={15}
          className={`ml-auto shrink-0 transition-transform ${choosing ? "rotate-180" : ""}`}
        />
      </button>
      {choosing && (
        <div className="vault-enter border rounded-md mt-1 bg-card p-1">
          <input
            type="search"
            aria-label="Filter categories"
            value={filter}
            autoFocus
            className="w-full h-10 px-2 font-normal"
            placeholder="Find or name a category"
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setChoosing(false);
              }
              if (e.key === "Enter") {
                e.preventDefault();
                if (term) choose(exact ?? term, !exact);
              }
            }}
          />
          <div className="max-h-36 overflow-y-auto overscroll-contain">
            {term && !exact && (
              <button
                type="button"
                className="w-full flex gap-2 items-center px-2 h-10 text-primary hover:bg-muted"
                onClick={() => choose(term, true)}
              >
                <Plus size={15} />
                <span className="truncate">Create &quot;{term}&quot;</span>
              </button>
            )}
            {matches.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => choose(c)}
                className="flex items-center gap-2 w-full rounded-md h-10 lg:h-8 px-2 hover:bg-muted font-normal"
              >
                <span className="truncate">{c}</span>
                {selected === c && <Check className="ml-auto" size={15} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
