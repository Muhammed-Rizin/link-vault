import type { EnrichResponse } from "../services/enrichment/types";
import * as React from "react";

export type FormMode = "create" | "edit";

export type LinkFormState = {
  title: string;
  url: string;
  sourceUrl: string;
  category: string;
  summary: string;
  image?: string | null;
  originalUrl?: string;
  youtubeId?: string | null;
};

const INITIAL_FORM_STATE: LinkFormState = {
  title: "",
  url: "",
  sourceUrl: "",
  category: "",
  summary: "",
  youtubeId: null,
};

export function useVaultForm(existingCategories: string[]) {
  const [formOpen, setFormOpen] = React.useState(false);
  const [formMode, setFormMode] = React.useState<FormMode>("create");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [formState, setFormState] = React.useState<LinkFormState>(INITIAL_FORM_STATE);
  const [categoryMode, setCategoryMode] = React.useState<"existing" | "new">("existing");
  const [newCategoryName, setNewCategoryName] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isEnriching, setIsEnriching] = React.useState(false);

  const initialCategory = React.useRef("");
  const manualFields = React.useRef(new Set<"title" | "summary" | "image">());
  const lastRequest = React.useRef("");
  const categoryTouched = React.useRef(false);
  const automaticTitle = React.useRef("");
  const automaticSummary = React.useRef("");

  const resetForm = React.useCallback(
    (categoryHint?: string, initialUrl?: string) => {
      const fallbackCategory = categoryHint ?? "";
      initialCategory.current = fallbackCategory;
      setFormState({
        ...INITIAL_FORM_STATE,
        category: fallbackCategory,
        url: initialUrl ?? "",
      });

      if (existingCategories.length === 0 || !fallbackCategory) {
        setCategoryMode("new");
        setNewCategoryName(fallbackCategory);
      } else {
        setCategoryMode("existing");
        setNewCategoryName("");
      }

      setFormMode("create");
      setEditingId(null);
      setFormError(null);
    },
    [existingCategories],
  );

  const request = React.useRef<AbortController | null>(null);
  const url = formState.url.trim();
  const handleAutoEnrich = React.useCallback(async () => {
    if (!/^https?:\/\//i.test(url) || !URL.canParse(url) || request.current) return;
    const originalImage = formState.image;
    lastRequest.current = url;
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 16000);
    setIsEnriching(true);
    setFormError(null);
    try {
      const response = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, existingCategories }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Preview unavailable");
      const data: EnrichResponse = await response.json();
      if (!data) throw new Error("Missing preview");
      if (controller.signal.aborted) return;
      const title = data.title?.trim() || "";
      const summary = data.summary?.trim() || data.description?.trim() || "";
      const image =
        data.image && /^https?:\/\//i.test(data.image) && URL.canParse(data.image)
          ? data.image
          : null;
      if (!image && !originalImage && !data.youtubeId && (title || summary)) {
        setFormError(
          data.imageUnavailable === "blocked"
            ? "This site blocked the preview request. Paste a direct image URL or save without a cover."
            : "No cover found. Paste an image URL or save without one.",
        );
      }
      if (!title && !summary && !image)
        setFormError("No preview available. Fill in the details manually.");
      const previousTitle = automaticTitle.current;
      const previousSummary = automaticSummary.current;
      automaticTitle.current = title;
      automaticSummary.current = summary;
      if (!categoryTouched.current && !initialCategory.current && !editingId) {
        const suggestion = data.suggestedCategories?.[0] || data.category;
        if (suggestion) {
          const match = existingCategories.find(
            (name) => name.toLowerCase() === suggestion.toLowerCase(),
          );
          setCategoryMode(match ? "existing" : "new");
          setNewCategoryName(match ? "" : suggestion);
          setFormState((prev) => ({ ...prev, category: match || "" }));
        }
      }
      setFormState((prev) =>
        prev.url.trim() !== url
          ? prev
          : {
              ...prev,
              title:
                !manualFields.current.has("title") && (!prev.title || prev.title === previousTitle)
                  ? title
                  : prev.title,
              summary:
                !manualFields.current.has("summary") &&
                (!prev.summary || prev.summary === previousSummary)
                  ? summary
                  : prev.summary,
              youtubeId: data.youtubeId || null,
              image:
                manualFields.current.has("image") || prev.image !== originalImage
                  ? prev.image
                  : image || prev.image || null,
            },
      );
    } catch {
      if (request.current === controller)
        setFormError("Preview unavailable. You can still save manually.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setIsEnriching(false);
      }
    }
  }, [url, existingCategories, editingId, formState.image]);

  const runLookup = React.useEffectEvent(handleAutoEnrich);
  React.useEffect(() => {
    if (!formOpen) {
      lastRequest.current = "";
      categoryTouched.current = false;
      automaticTitle.current = "";
      manualFields.current.clear();
      automaticSummary.current = "";
      return;
    }
    const timer = window.setTimeout(() => {
      if (url !== formState.originalUrl && lastRequest.current !== url) void runLookup();
    }, 550);
    return () => {
      clearTimeout(timer);
      if (request.current) lastRequest.current = "";
      request.current?.abort();
      request.current = null;
      setIsEnriching(false);
    };
  }, [formOpen, url, formState.originalUrl]);

  return {
    formOpen,
    setFormOpen,
    formMode,
    setFormMode,
    editingId,
    setEditingId,
    formState,
    setFormState,
    categoryMode,
    setCategoryMode: (mode: "existing" | "new") => {
      categoryTouched.current = true;
      setCategoryMode(mode);
    },
    newCategoryName,
    setNewCategoryName,
    formError,
    setFormError,
    isEnriching,
    resetForm,
    handleAutoEnrich,
    clearAutomaticFields: () => {
      setFormError(null);
      const title = automaticTitle.current;
      const summary = automaticSummary.current;
      setFormState((prev) => ({
        ...prev,
        title: !manualFields.current.has("title") && prev.title === title ? "" : prev.title,
        summary:
          !manualFields.current.has("summary") && prev.summary === summary ? "" : prev.summary,
      }));
    },
    markManual: (key: "title" | "summary" | "image", touched = true) => {
      if (touched) manualFields.current.add(key);
      else manualFields.current.delete(key);
    },
  };
}
