"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { Select } from "@/shared/components/ui/Select";
import { Check, Eye, EyeOff, KeyRound, Plus, Trash2 } from "lucide-react";
import { aiConfigService, type AIConfiguration } from "../services/ai-config.service";

export type AIProvider = {
  id: string;
  name: string;
  logo: string;
  models: { id: string; label: string }[];
};

export const PROVIDERS: AIProvider[] = [
  {
    id: "google",
    name: "Google AI Studio",
    logo: "/brands/google-gemini-icon.svg",
    models: [
      { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash-Lite" },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" },
      { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite" },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    logo: "/brands/openai-icon.svg",
    models: [
      { id: "gpt-5-mini", label: "GPT-5 mini" },
      { id: "gpt-5-nano", label: "GPT-5 nano" },
      { id: "gpt-5.4-mini", label: "GPT-5.4 mini" },
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    logo: "/brands/anthropic-icon.svg",
    models: [
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
      { id: "claude-opus-4-6", label: "Claude Opus 4.6" },
    ],
  },
];

function Mark({ provider }: { provider: AIProvider | undefined }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-lg border bg-white">
      {provider ? (
        <Image src={provider.logo} alt="" width={20} height={20} unoptimized />
      ) : (
        <KeyRound size={16} className="text-black" />
      )}
    </span>
  );
}

export function APIConfiguration() {
  const [keys, setKeys] = useState<AIConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [model, setModel] = useState(provider.models[0].id);
  const [secret, setSecret] = useState("");
  const [visible, setVisible] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    aiConfigService
      .getConfigurations()
      .then((data) => {
        if (current) setKeys(data || []);
      })
      .catch((err) => {
        if (!current) return;
        setUnavailable(true);
        setError(
          err?.code === "PGRST205"
            ? "Run the user_ai_configs migration in Supabase, then retry to enable saving keys."
            : "Key storage could not be reached. Try again before entering a key.",
        );
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [retry]);

  function closeForm() {
    setAdding(false);
    setSecret("");
    setVisible(false);
  }

  async function change(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      setDeleting(null);
    } catch {
      setError("Could not update your API keys. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  function save(e: FormEvent) {
    e.preventDefault();
    if (!secret.trim() || unavailable) return;
    void change(async () => {
      const added = await aiConfigService.saveConfiguration({
        provider_id: provider.id,
        model_id: model,
        api_key: secret.trim(),
        is_active: keys.length === 0,
      });
      setKeys((prev) => [added, ...prev]);
      closeForm();
    });
  }
  const control = "mt-1.5 border rounded-md bg-card text-foreground h-10 px-3 w-full font-normal";
  return (
    <section className="text-sm space-y-5">
      <div className="flex gap-3 items-center justify-between flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">API keys</h2>
          <p className="text-muted-foreground mt-1">
            Save provider keys and model preferences. Summaries currently use the server
            configuration.
          </p>
        </div>
        {!adding && keys.length > 0 && (
          <button
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-md bg-primary text-primary-foreground"
            onClick={() => {
              setAdding(true);
              setDeleting(null);
            }}
          >
            <Plus size={15} />
            Add key
          </button>
        )}
      </div>
      {loading ? (
        <div role="status" className="divide-y">
          <span className="sr-only">Loading API keys</span>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 py-4">
              <Skeleton className="size-9 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-2 w-32 max-w-full" />
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 text-xs leading-5 text-muted-foreground bg-muted/60 p-3 rounded-lg"
            >
              {error}{" "}
              <button
                className="underline"
                onClick={() => {
                  setUnavailable(false);
                  setLoading(true);
                  setError("");
                  setRetry((n) => n + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}
          {!adding && !keys.length && (
            <div className="divide-y border-y">
              {PROVIDERS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setProvider(item);
                    setModel(item.models[0].id);
                    setAdding(true);
                  }}
                  className="flex gap-3 items-center w-full py-4 text-left hover:text-primary"
                >
                  <Mark provider={item} />
                  <span className="min-w-0 flex-1">
                    <strong className="font-medium">{item.name}</strong>
                    <span className="truncate block text-xs text-muted-foreground mt-0.5">
                      {item.models[0].label}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-primary text-xs font-medium">
                    <Plus size={14} />
                    {unavailable ? "View models" : "Add key"}
                  </span>
                </button>
              ))}
            </div>
          )}
          {adding && (
            <form onSubmit={save} className="border-y py-5 space-y-4">
              <fieldset disabled={busy} className="grid md:grid-cols-2 gap-4 min-w-0">
                <div className="min-w-0 space-y-1.5">
                  <p>Provider</p>
                  <Select
                    label="Provider"
                    disabled={busy}
                    value={provider.id}
                    options={PROVIDERS.map((item) => ({
                      value: item.id,
                      label: item.name,
                      icon: <Mark provider={item} />,
                    }))}
                    onChange={(id) => {
                      const item = PROVIDERS.find((p) => p.id === id);
                      if (!item) return;
                      setProvider(item);
                      setModel(item.models[0].id);
                      setSecret("");
                      setVisible(false);
                    }}
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <p>Model</p>
                  <Select
                    label="Model"
                    disabled={busy}
                    value={model}
                    onChange={setModel}
                    options={provider.models.map((m) => ({
                      value: m.id,
                      label: m.label,
                      hint: m.id,
                    }))}
                  />
                </div>
                {!unavailable && (
                  <div className="sm:col-span-2">
                    <label htmlFor="provider-key">{provider.name} API key</label>
                    <div className="relative">
                      <input
                        id="provider-key"
                        className={control + " pr-11 font-mono"}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="Paste your key"
                        type={visible ? "text" : "password"}
                        value={secret}
                        required
                        onChange={(e) => setSecret(e.target.value)}
                      />
                      <ActionTooltip>
                        <button
                          type="button"
                          className="absolute right-0 bottom-0 grid size-10 place-items-center text-muted-foreground"
                          aria-label={visible ? "Hide key" : "Show key"}
                          onClick={() => setVisible(!visible)}
                        >
                          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </ActionTooltip>
                    </div>
                  </div>
                )}
              </fieldset>
              <div className="flex justify-end gap-4 text-sm">
                <button type="button" disabled={busy} onClick={closeForm}>
                  {unavailable ? "Back" : "Cancel"}
                </button>
                {!unavailable && (
                  <button
                    className="h-9 px-4 bg-primary text-primary-foreground rounded-md disabled:opacity-50"
                    disabled={busy || !secret.trim()}
                  >
                    {busy ? "Saving..." : "Save key"}
                  </button>
                )}
              </div>
            </form>
          )}
          <div className="divide-y">
            {keys.map((key) => {
              const item = PROVIDERS.find((p) => p.id === key.provider_id);
              return (
                <div key={key.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Mark provider={item} />
                  <div className="flex-1 min-w-24">
                    <p className="font-medium">{item?.name || key.provider_id}</p>
                    <p className="text-xs text-muted-foreground break-all mt-1">{key.model_id}</p>
                  </div>
                  {deleting === key.id ? (
                    <div className="flex items-center gap-3 text-xs">
                      <span>Remove key?</span>
                      <button disabled={busy} onClick={() => setDeleting(null)}>
                        {unavailable ? "Back" : "Cancel"}
                      </button>
                      <button
                        className="text-destructive h-9"
                        disabled={busy}
                        onClick={() =>
                          change(async () => {
                            await aiConfigService.deleteConfiguration(key.id);
                            setKeys((prev) => prev.filter((c) => c.id !== key.id));
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-xs">
                      {key.is_active ? (
                        <span className="flex items-center gap-1 text-primary">
                          <Check size={14} />
                          Active
                        </span>
                      ) : (
                        <button
                          className="text-primary hover:underline h-9"
                          disabled={busy}
                          onClick={() =>
                            change(async () => {
                              await aiConfigService.toggleActive(key.id);
                              setKeys((prev) =>
                                prev.map((c) => ({
                                  ...c,
                                  is_active: c.id === key.id,
                                })),
                              );
                            })
                          }
                        >
                          Set active
                        </button>
                      )}
                      <ActionTooltip>
                        <button
                          className="size-9 grid place-items-center text-muted-foreground hover:text-destructive"
                          aria-label={`Remove ${item?.name} ${key.model_id}`}
                          disabled={busy}
                          onClick={() => setDeleting(key.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </ActionTooltip>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
