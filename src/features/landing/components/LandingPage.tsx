"use client";

import { VaultLogo } from "@/shared/components/ui/VaultLogo";
import { useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Minus, Paperclip } from "lucide-react";
import { Accordion } from "radix-ui";
import { Bookmark, ArrowUpRight, ArrowRight, Search, Check, Folder, Plus } from "lucide-react";
import { SiteIcon } from "@/shared/components/ui/SiteIcon";
import { AuthModal } from "@/features/auth/components/AuthModal";
import { ThemeToggle } from "@/shared/components/ui/ThemeToggle";

const samples = [
  {
    title: "facebook/react",
    domain: "github.com",
    group: "Code",
    href: "https://github.com/facebook/react",
  },
  {
    title: "Mobile UI kit",
    domain: "figma.com",
    group: "Design",
  },
  {
    title: "Reading tracker",
    domain: "sheets.google.com",
    group: "Reading",
  },
  {
    title: "Street photography",
    domain: "instagram.com",
    group: "Design",
  },
  {
    title: "React Conf",
    domain: "youtube.com",
    group: "Code",
  },
  {
    title: "Learn CSS",
    domain: "web.dev",
    href: "https://web.dev/learn/css/",
    group: "Reading",
  },
];

export function LandingPage({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [auth, setAuth] = useState<"login" | "signup" | null>(null);
  const [filter, setFilter] = useState("All links");
  function enter(mode: "login" | "signup") {
    if (isLoggedIn) location.assign("/links");
    else setAuth(mode);
  }
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const reduce = useReducedMotion();
  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.42 },
      };
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const paperY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const clipRotation = useTransform(scrollYProgress, [0, 0.9], [0, 9]);
  const visible = samples.filter(
    (item) =>
      (filter === "All links" || item.group === filter) &&
      [item.title, item.domain, item.group]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <div id="top" className="landing-page min-h-dvh">
      <AuthModal
        isOpen={!!auth}
        defaultMode={auth ?? "login"}
        onOpenChange={(open) => {
          if (!open) setAuth(null);
        }}
      />
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-9 xl:px-14">
        <header className="flex items-center h-16 gap-2 sm:gap-3 text-sm">
          <span className="flex gap-1.5 items-center font-semibold text-base sm:text-lg mr-auto whitespace-nowrap">
            <VaultLogo />
            Link Vault
          </span>
          <a className="hidden sm:inline mr-4 hover:text-primary" href="#how">
            How it works
          </a>
          <ThemeToggle variant="compact" />
          <button className="font-medium h-10" onClick={() => enter("login")}>
            Sign in
          </button>
        </header>
        <main>
          <section
            ref={hero}
            className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 xl:gap-20 items-center pt-8 pb-14 lg:pt-16 lg:pb-24"
          >
            <motion.div {...reveal}>
              <h1 className="text-[clamp(34px,4.85vw,68px)] font-semibold leading-[1.05] tracking-[-0.04em]">
                Save the link.
                <br />
                <span className="font-serif font-normal text-primary text-balance">
                  Keep the context.
                </span>
              </h1>
              <p className="mt-6 text-base md:text-[17px] text-muted-foreground max-w-[410px] leading-relaxed text-pretty">
                A GitHub repo from a reel. A Figma file from a chat. Save the link, where it came
                from and why you wanted it.
              </p>
              <div className="flex flex-wrap gap-4 mt-7 items-center text-sm">
                <button
                  className="flex gap-3 items-center rounded-md bg-primary text-primary-foreground h-10 px-4 font-medium"
                  onClick={() => enter("signup")}
                >
                  Create your vault <ArrowRight size={16} />
                </button>
                <a className="underline underline-offset-4" href="#how">
                  See how
                </a>
              </div>
            </motion.div>
            <motion.section
              {...reveal}
              aria-label="Sample vault"
              style={reduce ? undefined : { y: paperY }}
              className="relative min-w-0"
            >
              <div className="relative isolate pt-2 px-0 sm:px-3">
                <motion.div
                  aria-hidden
                  className="absolute -z-10 inset-x-3 top-12 bottom-0 rounded-xl border border-primary/15 bg-muted"
                  initial={false}
                  animate={{ rotate: reduce ? 0 : -3.5 }}
                />
                <div
                  className="absolute -top-2 -right-2 rotate-12 text-primary z-10 pointer-events-none hidden sm:block"
                  aria-hidden
                >
                  <motion.span
                    className="block"
                    style={reduce ? undefined : { rotate: clipRotation }}
                  >
                    <Paperclip size={35} strokeWidth={1.5} />
                  </motion.span>
                </div>
                <div className="relative flex gap-1.5 px-1 sm:px-3 items-end">
                  {["All links", "Code", "Design", "Reading"].map((name) => (
                    <button
                      key={name}
                      aria-pressed={filter === name}
                      onClick={() => {
                        setFilter(name);
                        setQuery("");
                      }}
                      className="relative flex-1 h-10 text-xs sm:text-sm rounded-t-lg text-muted-foreground aria-pressed:text-primary-foreground hover:bg-muted"
                    >
                      {filter === name && (
                        <motion.span
                          layoutId={reduce ? undefined : "sample-filter"}
                          transition={{ duration: 0.24 }}
                          className="absolute inset-0 bg-primary rounded-t-lg"
                        />
                      )}
                      <span className="relative">{name}</span>
                    </button>
                  ))}
                </div>
                <div className="relative rounded-xl border bg-card px-3 sm:px-5 shadow-[0_14px_36px_-22px_rgba(0,0,0,.28)]">
                  <label className="flex items-center gap-2 text-muted-foreground rounded-md bg-muted/50 py-1 px-3 mt-4 mb-1">
                    <Search size={16} />
                    <input
                      type="search"
                      aria-label="Search sample links"
                      className="w-full min-w-0 h-9 text-sm"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Try searching for React"
                    />
                  </label>
                  <div className="min-h-[372px] py-1">
                    <AnimatePresence initial={false}>
                      {visible.map(({ title, domain, group, href }, index) => (
                        <motion.div
                          layout={reduce ? false : "position"}
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: reduce ? 0 : index * 0.04,
                          }}
                          key={title}
                          className="flex items-center gap-3 h-[60px]"
                        >
                          <span className="size-10 grid place-items-center text-[24px]">
                            <SiteIcon domain={domain} />
                          </span>
                          <div className="min-w-0 flex-1 text-sm">
                            {href ? (
                              <a
                                className="flex gap-1 items-center font-semibold hover:underline"
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {title}
                                <ArrowUpRight size={14} />
                              </a>
                            ) : (
                              <p className="truncate font-medium">{title}</p>
                            )}
                            <p className="text-xs text-muted-foreground truncate">{domain}</p>
                          </div>
                          <span className="text-xs text-muted-foreground">{group}</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {!visible.length && (
                      <p className="py-8 text-sm">
                        No matches. Try another folder or clear the search.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          </section>
          <motion.section
            {...reveal}
            id="how"
            className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-8 lg:gap-16 p-5 sm:p-9 lg:p-14 rounded-2xl bg-muted/70"
          >
            <div className="max-w-md">
              <h2 className="font-semibold text-3xl sm:text-4xl tracking-tight">
                Remember the post that led you there.
              </h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Save a project and its source together. When you come back to the repo, the tutorial
                that explained it is a tap away.
              </p>
              <button
                className="mt-5 inline-flex gap-2 items-center text-primary text-sm font-medium h-10"
                onClick={() => setSaved(!saved)}
              >
                {saved ? "Reset example" : "Try saving a sample"}
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="relative min-w-0 py-3 sm:px-3">
              <div className="relative bg-card rounded-lg border p-4 sm:p-5 space-y-4 text-sm shadow-sm">
                <motion.span
                  aria-hidden
                  animate={reduce ? {} : { y: saved ? -5 : 0, rotate: saved ? 0 : -10 }}
                  className="absolute -top-5 right-10 text-muted-foreground"
                >
                  <Paperclip size={31} />
                </motion.span>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    <SiteIcon domain="github.com" />
                  </span>
                  <div>
                    <strong>{samples[0].title}</strong>
                    <p className="text-muted-foreground text-xs">github.com</p>
                  </div>
                  <Bookmark
                    className={
                      saved ? "ml-auto text-primary fill-primary" : "ml-auto text-muted-foreground"
                    }
                    size={18}
                  />
                </div>
                <p className="border-l-2 border-primary pl-3 leading-relaxed">
                  Look at the examples before I build the editor.
                </p>
                <motion.p
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                  aria-live="polite"
                >
                  <SiteIcon domain="youtube.com" />
                  {saved ? "Saved with the conference talk" : "Source / " + samples[4].title}
                </motion.p>
                <div className="flex flex-wrap items-center pt-3 gap-2">
                  <Folder size={15} />
                  Code
                  <button
                    aria-pressed={saved}
                    onClick={() => setSaved(!saved)}
                    className="ml-auto flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-3 h-8 text-xs"
                  >
                    {saved ? <Check size={14} /> : <Plus size={14} />}
                    {saved ? "Saved in demo" : "Save sample"}
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
          <motion.section {...reveal} className="py-16 md:py-24">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              One collection, two ways to browse.
            </h2>
            <div className="grid sm:grid-cols-2 gap-8 md:gap-16 mt-8">
              {["Design", "Reading"].map((name, index) => (
                <article key={name}>
                  <div className="flex items-center gap-2 mb-3 text-primary text-sm">
                    <Folder size={16} />
                    {name}
                  </div>
                  <div
                    className={
                      index ? "divide-y bg-card rounded-b-xl px-3" : "grid grid-cols-2 gap-3 mt-3"
                    }
                  >
                    {samples
                      .filter((item) => item.group === name)
                      .map((item) => (
                        <div
                          key={item.title}
                          className={
                            index ? "flex items-center gap-3 py-4" : "flex flex-col gap-2 min-w-0"
                          }
                        >
                          <div
                            className={
                              index
                                ? "text-2xl"
                                : "relative aspect-[1.8] grid place-items-center rounded-lg border bg-card text-[32px] overflow-hidden"
                            }
                          >
                            {!index && <div className="absolute inset-0 clip-paper" />}
                            <SiteIcon domain={item.domain} />
                          </div>
                          <span className="truncate font-medium text-sm">{item.title}</span>
                          <span
                            className={
                              index
                                ? "ml-auto text-xs text-muted-foreground"
                                : "text-xs text-muted-foreground"
                            }
                          >
                            {item.domain}
                          </span>
                        </div>
                      ))}
                  </div>
                  <h3 className="text-lg font-semibold mt-5">
                    {index ? "Search by what you remember" : "Browse by project"}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground mt-2">
                    {index
                      ? "Type a domain, a word from the title or a phrase from your summary. Switch to list view to scan the matches."
                      : "Keep a Figma file beside the photos that inspired it. Switch to grid view to spot a link by its cover."}
                  </p>
                </article>
              ))}
            </div>
          </motion.section>
          <motion.section
            {...reveal}
            className="grid gap-6 md:grid-cols-[1fr_1.75fr] pb-16 md:pb-24"
          >
            <h2 className="text-3xl font-semibold tracking-tight mb-5">Common questions</h2>
            <Accordion.Root type="single" collapsible className="space-y-2 min-w-0">
              {[
                [
                  "Can I save a private Figma file or Sheet?",
                  "Yes. Save its URL and give it a title. You still need permission from the original owner to open the file.",
                ],
                [
                  "What happens when a site has no preview?",
                  "You can enter the title and category yourself, paste an image URL or refresh the preview from Edit.",
                ],
                [
                  "Can I use the same vault on my phone and laptop?",
                  "Sign in to the same account on both. Your saved links and categories are available on either device.",
                ],
              ].map(([question, answer]) => (
                <Accordion.Item
                  value={question}
                  key={question}
                  className="rounded-lg bg-card border border-transparent data-[state=open]:border-primary/35"
                >
                  <Accordion.Header>
                    <Accordion.Trigger className="group w-full flex gap-4 justify-between items-center px-4 py-4 font-medium text-left text-sm sm:text-base">
                      {question}
                      <span className="text-primary">
                        <Plus size={17} className="group-data-[state=open]:hidden" />
                        <Minus size={17} className="hidden group-data-[state=open]:block" />
                      </span>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="faq-answer overflow-hidden">
                    <p className="px-4 pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                      {answer}
                    </p>
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </Accordion.Root>
          </motion.section>
        </main>
      </div>
      <footer className="border-t bg-background text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-2 gap-y-2 px-4 text-xs sm:text-sm sm:px-5 py-5 sm:px-9 sm:py-6 xl:px-14">
          <p>
            Built by{" "}
            <a
              href="https://muhammedrizin.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Rizin
            </a>
          </p>
          <nav aria-label="Footer" className="flex items-center gap-2 sm:gap-6">
            <a
              href="#how"
              className="hidden h-10 items-center hover:text-foreground sm:inline-flex"
            >
              How it works
            </a>
            <a
              className="inline-flex h-10 items-center gap-1.5 hover:text-foreground"
              href="https://github.com/Muhammed-Rizin/link-vault"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="grid place-items-center text-base">
                <SiteIcon domain="github.com" />
              </span>
              GitHub <ArrowUpRight size={14} />
            </a>
            <ThemeToggle variant="compact" />
          </nav>
        </div>
      </footer>
    </div>
  );
}
