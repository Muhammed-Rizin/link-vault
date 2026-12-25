"use client";

import * as React from "react";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  defaultDropAnimationSideEffects,
  type DropAnimation,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { useVault } from "../context/VaultContext";
import { VaultCard } from "./VaultCard";
import { SortableVaultRow } from "./VaultListView";
import { BreadcrumbSkeleton, LinkSkeletons } from "./VaultCardSkeleton";
import { Loader2, Bookmark, Plus, ChevronRight } from "lucide-react";

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.5",
      },
    },
  }),
};

export function VaultGrid() {
  const {
    filteredLinks: links,
    isInitialLoading,
    setSelectedLink,
    openEditForm,
    openCreateForm,
    setDeletingLink,

    handleReorder,
    isReordering,
    viewMode,
    activeCategory,
    setActiveCategory,
  } = useVault();

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const activeLink = React.useMemo(() => links.find((l) => l.id === activeId), [links, activeId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 12,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      handleReorder(active.id as string, over.id as string);
    }

    setActiveId(null);
  }

  function handleDragCancel() {
    setActiveId(null);
  }

  if (isInitialLoading) {
    return (
      <main className="relative isolate @container flex-1 overflow-y-auto px-3 py-4 md:px-6">
        <BreadcrumbSkeleton nested={activeCategory !== "All"} />
        <LinkSkeletons list={viewMode === "list"} />
      </main>
    );
  }

  return (
    <main className="relative isolate @container flex-1 overflow-y-auto px-3 py-4 md:px-6">
      <div className="mb-4 hidden lg:flex items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="min-w-0 flex items-center gap-2">
          {activeCategory !== "All" && (
            <>
              <button
                className="shrink-0 h-9 text-sm text-muted-foreground hover:text-primary"
                onClick={() => setActiveCategory("All")}
              >
                All links
              </button>
              <ChevronRight size={15} className="shrink-0 text-muted-foreground" />
            </>
          )}
          <h2
            key={activeCategory}
            className="vault-enter truncate text-xl font-semibold"
            aria-current="page"
          >
            {activeCategory === "All" ? "All links" : activeCategory}
          </h2>
          {isReordering && (
            <Loader2 aria-label="Saving order" className="size-3 motion-safe:animate-spin" />
          )}
        </nav>
        <button
          onClick={() => openCreateForm()}
          className="group h-9 shrink-0 inline-flex items-center gap-2 pl-2 pr-3.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-sm transition-colors hover:bg-primary/90 active:scale-[0.98]"
        >
          <span className="grid place-items-center size-5 rounded-full bg-primary-foreground/15">
            <Plus size={14} strokeWidth={2.5} />
          </span>
          Add link
        </button>
      </div>

      {!links.length ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 p-12 text-center bg-card shadow-sm">
          <div className="grid size-12 place-items-center rounded-xl border border-border/80 bg-primary/10 text-primary mb-4">
            <Bookmark className="size-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">No links found</h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Try a different search or save a link.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid View: Static, Non-Draggable Grid Cards */
        <div key={activeCategory} className="vault-grid vault-results">
          {links.map((link) => (
            <VaultCard
              key={link.id}
              link={link}
              onOpenDetails={() => setSelectedLink(link)}
              onEdit={() => openEditForm(link)}
              onDelete={() => setDeletingLink(link)}
            />
          ))}
        </div>
      ) : (
        /* List View: Draggable Sortable List Rows */
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <div key={activeCategory} className="flex flex-col divide-y vault-results">
              {links.map((link) => (
                <SortableVaultRow
                  key={link.id}
                  link={link}
                  onOpenDetails={() => setSelectedLink(link)}
                  onEdit={() => openEditForm(link)}
                  onDelete={() => setDeletingLink(link)}
                />
              ))}
            </div>
          </SortableContext>

          <DragOverlay zIndex={10} adjustScale dropAnimation={dropAnimation}>
            {activeId && activeLink ? (
              <div className="h-full w-full rotate-1 scale-102 cursor-grabbing opacity-90 shadow-2xl">
                <SortableVaultRow
                  link={activeLink}
                  onOpenDetails={() => {}}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </main>
  );
}
