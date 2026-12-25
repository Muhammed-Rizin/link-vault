"use client";

import { ActionTooltip } from "@/shared/components/ui/ActionTooltip";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, X, Loader2 } from "lucide-react";
import { useAuthForm, type AuthMode } from "../hooks/useAuthForm";
import { SiteIcon } from "@/shared/components/ui/SiteIcon";
import { cn } from "@/shared/utils/utils";

type AuthFormProps = { mode: AuthMode; onCancel?: () => void };

export function AuthForm({ mode, onCancel }: AuthFormProps) {
  const {
    currentMode,
    email,
    setEmail,
    password,
    setPassword,
    fullName,
    setFullName,
    isSubmitting,
    oauthLoading,
    error,
    confirmation,
    handleOAuth,
    handleToggleMode,
    handleSubmit,
  } = useAuthForm({ initialMode: mode });
  const [shown, setShown] = useState(false);
  const signup = currentMode === "signup";
  const busy = !!oauthLoading || isSubmitting;
  const switchText = signup ? "Sign in" : "Create an account";
  const input =
    "w-full rounded-lg border border-input bg-card px-3 h-11 mt-1.5 text-base sm:text-sm font-normal focus-visible:border-primary";
  return (
    <div
      className={cn(
        "relative w-full text-sm",
        onCancel && "mx-auto max-w-md bg-card px-5 py-6 sm:px-8 sm:py-8 rounded-xl",
      )}
    >
      {onCancel && (
        <ActionTooltip>
          <button
            onClick={onCancel}
            aria-label="Close"
            className="absolute right-2 top-2 size-10 grid place-items-center rounded-full hover:bg-muted"
          >
            <X size={18} />
          </button>
        </ActionTooltip>
      )}
      <h1 className="text-3xl sm:text-4xl tracking-tight leading-tight font-semibold pr-5">
        {signup ? "Create your vault" : "Welcome back"}
      </h1>
      <p className="mt-2 text-muted-foreground leading-relaxed">
        {signup
          ? "Save your first link in a few moments."
          : "Sign in to pick up where you left off."}
      </p>
      <div className="grid grid-cols-2 gap-3 mt-6">
        {(["google", "github"] as const).map((provider) => (
          <button
            key={provider}
            type="button"
            disabled={busy}
            onClick={() => handleOAuth(provider)}
            className="flex items-center justify-center gap-2 border bg-card h-11 rounded-lg font-medium hover:bg-muted disabled:opacity-60"
          >
            {oauthLoading === provider ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <span className="text-lg">
                <SiteIcon domain={provider + ".com"} />
              </span>
            )}
            {provider === "google" ? "Google" : "GitHub"}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3 my-5 text-muted-foreground text-xs before:flex-1 before:border-t after:flex-1 after:border-t">
        or use your email
      </div>
      <form onSubmit={handleSubmit} className="grid gap-4">
        {signup && (
          <label className="font-medium">
            Full name
            <input
              required
              autoComplete="name"
              placeholder="Your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={input}
            />
          </label>
        )}
        <label className="font-medium">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
          />
        </label>
        <div className="relative">
          <label htmlFor="vault-password" className="font-medium">
            Password
          </label>
          <input
            id="vault-password"
            className={input + " pr-11"}
            type={shown ? "text" : "password"}
            required
            autoComplete={signup ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={signup ? "Choose a password" : "Your password"}
          />
          <ActionTooltip>
            <button
              aria-label={shown ? "Hide password" : "Show password"}
              type="button"
              onClick={() => setShown(!shown)}
              className="absolute bottom-0 right-0 grid size-11 place-items-center text-muted-foreground"
            >
              {shown ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </ActionTooltip>
        </div>
        {confirmation && (
          <p role="status" className="text-primary text-sm">
            Check your email to confirm your account.
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm break-words">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="flex h-11 gap-2 mt-1 items-center justify-center rounded-lg font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {isSubmitting ? "Please wait..." : signup ? "Create account" : "Sign in"}
          <ArrowRight size={16} />
        </button>
      </form>
      <p className="mt-5 text-center text-muted-foreground">
        {signup ? "Already have a vault?" : "New to Link Vault?"}{" "}
        {onCancel ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setShown(false);
              handleToggleMode();
            }}
            className="font-medium text-primary hover:underline"
          >
            {switchText}
          </button>
        ) : (
          <Link
            className="font-medium text-primary hover:underline"
            href={signup ? "/login" : "/signup"}
          >
            {switchText}
          </Link>
        )}
      </p>
    </div>
  );
}
