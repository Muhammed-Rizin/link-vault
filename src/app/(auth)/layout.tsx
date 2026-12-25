import { VaultLogo } from "@/shared/components/ui/VaultLogo";
import Link from "next/link";
import { Bookmark, ArrowLeft, Paperclip } from "lucide-react";
import { SiteIcon } from "@/shared/components/ui/SiteIcon";
import { ThemeToggle } from "@/shared/components/ui/ThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col mx-auto w-full max-w-[1280px] px-5 sm:px-9 xl:px-14">
      <header className="flex items-center gap-4 py-5">
        <Link className="flex items-center gap-2 text-lg font-semibold mr-auto" href="/">
          <VaultLogo />
          Link Vault
        </Link>
        <ThemeToggle variant="binary" />
      </header>
      <main className="grid lg:grid-cols-[1fr_1.04fr] gap-16 items-center flex-1 py-6 sm:py-12 lg:pb-24 min-w-0">
        <div className="mx-auto w-full max-w-[392px] min-w-0">
          <Link
            href="/"
            className="inline-flex gap-1.5 items-center mb-6 text-xs text-muted-foreground hover:text-primary"
          >
            <ArrowLeft size={14} />
            Home
          </Link>
          {children}
        </div>
        <section className="hidden lg:flex min-w-0 min-h-[540px] bg-muted/60 rounded-2xl flex-col items-center justify-center gap-10 p-9">
          <h2 className="font-serif text-primary text-[clamp(36px,3.8vw,57px)] leading-[1.02] tracking-tight">
            Where did I<br />
            find that repo?
          </h2>
          <div className="relative isolate w-full max-w-[360px]">
            <div className="absolute inset-0 bg-card rounded-lg border -rotate-[5deg] -z-10" />
            <div className="bg-card p-6 rounded-lg border text-sm shadow-sm">
              <Paperclip aria-hidden className="absolute -top-4 right-6 text-primary" size={32} />
              <div className="flex gap-3 items-center">
                <span className="text-[26px]">
                  <SiteIcon domain="github.com" />
                </span>
                <div>
                  <p className="font-semibold">facebook/react</p>
                  <p className="text-xs text-muted-foreground">github.com</p>
                </div>
                <Bookmark className="ml-auto fill-primary text-primary" size={17} />
              </div>
              <p className="my-6 pl-3 border-l-2 border-primary leading-relaxed">
                Try the examples from the talk before starting the editor.
              </p>
              <div className="flex gap-2 items-center text-xs text-muted-foreground">
                <span className="text-lg">
                  <SiteIcon domain="youtube.com" />
                </span>
                Source / React Conf
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
