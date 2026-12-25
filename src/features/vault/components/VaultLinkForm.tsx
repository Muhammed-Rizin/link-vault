"use client";

import { useState } from "react";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { motion, useReducedMotion } from "framer-motion";
import { ImagePlus, Link2, RefreshCw, Check, Bookmark } from "lucide-react";
import { VaultLinkCover } from "./VaultLinkCover";
import { SiteIcon } from "@/shared/components/ui/SiteIcon";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import { CategoryPicker } from "./CategoryPicker";
import { useVault } from "../context/VaultContext";

export function VaultLinkForm() {
  const {
    previewsSynced,
    formOpen,
    setFormOpen,
    formMode,
    formState: draft,
    setFormState,
    isEnriching,
    handleAutoEnrich,
    markManual,
    clearAutomaticFields,
    categoryMode,
    setCategoryMode,
    newCategoryName,
    setNewCategoryName,
    formError,
    isSubmitting,
    handleSubmit,
    categories,
  } = useVault();

  const editing = formMode === "edit";
  const [showCover, setShowCover] = useState(false);
  const reduce = useReducedMotion();
  const url = draft.url.trim();
  const parsed = /^https?:\/\//i.test(url) && URL.canParse(url) ? new URL(url) : null;
  const host = parsed?.hostname.replace(/^www\./i, "") ?? "";
  const category = categoryMode === "new" ? newCategoryName : draft.category;
  const cover = draft.image && /^https?:\/\//i.test(draft.image) ? draft.image : null;
  const field =
    "mt-1.5 block w-full min-w-0 rounded-lg border border-input bg-muted/25 px-3 py-2.5 text-sm leading-5 font-normal placeholder:text-muted-foreground/75 transition-colors hover:border-foreground/25 focus:bg-background focus:border-primary";
  return (
    <Dialog
      open={formOpen}
      onOpenChange={(open) => {
        if (!isSubmitting) {
          setFormOpen(open);
          if (!open) {
            setShowCover(false);
          }
        }
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="vault-editor max-sm:top-auto max-sm:bottom-0 max-sm:translate-y-0 max-sm:max-w-full max-sm:rounded-b-none lg:left-auto lg:right-0 lg:top-0 lg:translate-x-0 lg:translate-y-0 lg:h-dvh lg:rounded-none lg:block sm:max-w-[520px] p-0 gap-0 bg-card"
      >
        <form
          onSubmit={handleSubmit}
          className="flex overflow-hidden max-h-[92dvh] lg:max-h-dvh lg:h-full flex-col min-w-0"
        >
          <DialogTitle className="flex items-center gap-2 px-5 py-4 shrink-0 border-b text-base font-semibold">
            <Bookmark size={17} className="fill-primary text-primary" />
            {editing ? "Edit link" : "Add link"}
          </DialogTitle>
          <div className="min-w-0 min-h-0 overflow-y-auto overscroll-contain flex-auto">
            <fieldset
              disabled={isSubmitting}
              className="min-w-0 p-4 grid grid-cols-[minmax(0,1fr)] content-start gap-3 text-sm font-medium"
            >
              <label>
                Link URL
                <span className="relative block mt-1.5">
                  <Link2
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    size={16}
                  />
                  <input
                    type="url"
                    required
                    pattern="https?://.+"
                    autoFocus
                    inputMode="url"
                    placeholder="https://"
                    value={draft.url}
                    className={field + " mt-0 pl-10 h-11"}
                    onChange={(e) => {
                      const url = e.target.value;
                      if (url.trim() === draft.url.trim()) {
                        setFormState({ ...draft, url });
                        return;
                      }
                      markManual("image", false);
                      setShowCover(false);
                      clearAutomaticFields();
                      setFormState((prev) => ({
                        ...prev,
                        url,
                        image: null,
                        youtubeId: null,
                      }));
                    }}
                  />
                </span>
              </label>
              {parsed && (
                <motion.section
                  key={host}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  aria-label="Saved card preview"
                  className="rounded-xl bg-card border overflow-hidden shadow-sm"
                >
                  <div className="relative">
                    {isEnriching && !cover ? (
                      <div role="status">
                        <span className="sr-only">Loading link preview</span>
                        <Skeleton className="rounded-none h-[clamp(88px,14dvh,128px)] lg:h-[clamp(126px,19dvh,204px)]" />
                      </div>
                    ) : (
                      <VaultLinkCover
                        layout="grid"
                        key={url}
                        link={{
                          url,
                          title: draft.title || host,
                          preview_image_url: cover,
                          youtube_id: draft.youtubeId,
                        }}
                        className="aspect-auto h-[clamp(88px,14dvh,128px)] lg:h-[clamp(126px,19dvh,204px)]"
                      />
                    )}
                    {category && (
                      <span className="absolute left-3 bottom-0 px-2 py-1 bg-card text-xs text-primary font-medium max-w-[78%] truncate rounded-t-md">
                        {category}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="truncate font-semibold text-[15px]">{draft.title || host}</h3>
                    {draft.summary && (
                      <p className="line-clamp-2 text-xs mt-1 text-muted-foreground font-normal break-words">
                        {draft.summary}
                      </p>
                    )}
                    <div className="flex gap-1.5 items-center text-xs mt-2 text-muted-foreground">
                      <SiteIcon domain={host} sheets={url.includes("/spreadsheets/")} />
                      <span className="truncate">{host}</span>
                      <button
                        type="button"
                        onClick={() => setShowCover(!showCover)}
                        aria-expanded={showCover}
                        className="ml-auto flex gap-1.5 shrink-0 items-center text-primary h-8 px-1"
                      >
                        <ImagePlus size={14} />
                        Change cover
                      </button>
                    </div>
                  </div>
                </motion.section>
              )}
              <div>
                <label className="block min-w-0">
                  Title
                  <textarea
                    rows={1}
                    required
                    placeholder={isEnriching ? "Looking up title..." : "Name this link"}
                    value={draft.title}
                    className={
                      field + " field-sizing-content min-h-11 max-h-36 resize-y font-medium"
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      markManual("title");
                      setFormState((prev) => ({ ...prev, title: value }));
                    }}
                  />
                </label>
              </div>
              <CategoryPicker
                key={draft.originalUrl || "new"}
                existingCategories={categories.filter((c) => c !== "All")}
                categoryMode={categoryMode}
                selectedCategory={draft.category}
                newCategoryName={newCategoryName}
                onCategoryModeChange={setCategoryMode}
                onSelectedCategoryChange={(category) =>
                  setFormState((prev) => ({ ...prev, category }))
                }
                onNewCategoryNameChange={setNewCategoryName}
              />
              {(showCover ||
                (parsed &&
                  !isEnriching &&
                  !cover &&
                  !draft.youtubeId &&
                  (draft.title || formError))) && (
                <div className="grid gap-1.5">
                  <label>
                    Preview image URL
                    <input
                      type="url"
                      pattern="https?://.+"
                      placeholder="https://... or leave blank"
                      className={field}
                      value={draft.image ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        markManual("image");
                        setFormState((prev) => ({ ...prev, image: value }));
                      }}
                    />
                  </label>
                  {draft.image && !cover && (
                    <p role="alert" className="text-sm text-destructive">
                      Paste a valid direct image URL.
                    </p>
                  )}
                  {draft.image && previewsSynced !== true && (
                    <p className="text-xs text-muted-foreground">
                      Image URLs are kept in this browser when database sync is unavailable.
                    </p>
                  )}
                </div>
              )}
              <div className="grid gap-3">
                <label>
                  Summary <span className="text-muted-foreground font-normal">(optional)</span>
                  <textarea
                    rows={3}
                    placeholder={isEnriching ? "Looking up summary..." : "Add a short description"}
                    className={
                      field + " scroll-mb-6 field-sizing-content min-h-20 max-h-56 resize-y"
                    }
                    value={draft.summary}
                    onChange={(e) => {
                      const value = e.target.value;
                      markManual("summary");
                      setFormState((prev) => ({ ...prev, summary: value }));
                    }}
                  />
                </label>
                <label className="block">
                  Source URL <span className="text-muted-foreground font-normal">(optional)</span>
                  <input
                    type="url"
                    pattern="https?://.+"
                    placeholder="Where did you find it..."
                    className={field}
                    value={draft.sourceUrl}
                    onChange={(e) => setFormState({ ...draft, sourceUrl: e.target.value })}
                  />
                </label>
              </div>
            </fieldset>
          </div>
          {formError && (
            <p
              role="status"
              className="shrink-0 text-xs text-muted-foreground px-4 py-2 bg-muted/50"
            >
              {formError}
            </p>
          )}
          <div className="flex shrink-0 items-center gap-2 border-t px-4 py-3 pb-[max(16px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              disabled={isEnriching || isSubmitting || !draft.url}
              onClick={() => {
                markManual("image", false);
                setShowCover(false);
                clearAutomaticFields();
                void handleAutoEnrich();
              }}
              className="h-9 inline-flex items-center gap-1.5 text-xs sm:text-sm text-primary"
            >
              <RefreshCw size={14} className={isEnriching ? "motion-safe:animate-spin" : ""} />
              {isEnriching ? "Looking up..." : "Refresh preview"}
            </button>
            <button
              disabled={isSubmitting || isEnriching}
              className="ml-auto h-10 inline-flex gap-2 items-center px-4 text-sm rounded-md bg-primary text-primary-foreground disabled:opacity-60"
            >
              <Check size={15} />
              {isSubmitting ? "Saving..." : editing ? "Save changes" : "Save link"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
