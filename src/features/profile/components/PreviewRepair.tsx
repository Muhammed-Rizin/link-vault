"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { missingCovers, repair } from "@/features/vault/services/repair";

export function PreviewRepair() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function run() {
    setBusy(true);
    const stats = {
      restored: 0,
      blocked: 0,
      missing: 0,
      failed: 0,
      skipped: 0,
      changed: 0,
    };
    try {
      setStatus("Checking saved covers...");
      const ids = await missingCovers();
      if (!ids.length) {
        setStatus("All saved links already have covers.");
        return;
      }
      for (let i = 0; i < ids.length; i += 3) {
        setStatus(`Checking ${i + 1} of ${ids.length}...`);
        const counts = await repair(ids.slice(i, i + 3));
        for (const key of Object.keys(stats) as (keyof typeof stats)[]) stats[key] += counts[key];
      }
      setStatus(
        [
          `Restored ${stats.restored} of ${ids.length} covers.`,
          stats.blocked && `${stats.blocked} requests blocked.`,
          stats.missing && `${stats.missing} without a usable image.`,
          stats.failed && `${stats.failed} fetch or save errors. Retry later.`,
          stats.skipped && `${stats.skipped} already had covers.`,
          stats.changed && `${stats.changed} links changed or became inaccessible.`,
        ]
          .filter(Boolean)
          .join(" "),
      );
      if (stats.restored) router.refresh();
    } catch {
      setStatus(`Stopped after restoring ${stats.restored}. Reload to retry missing covers.`);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="border-t pt-5">
      <h2 className="font-semibold">Link covers</h2>
      <p className="text-sm text-muted-foreground my-2" role="status">
        {status || "Check saved sites for missing covers. Existing covers are preserved."}
      </p>

      <button
        type="button"
        className="rounded-lg border text-sm font-medium px-3 py-2 hover:bg-muted disabled:opacity-60"
        disabled={busy}
        onClick={run}
      >
        {busy ? "Checking..." : "Restore missing covers"}
      </button>
    </div>
  );
}
