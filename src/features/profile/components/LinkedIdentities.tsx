import { SiteIcon } from "@/shared/components/ui/SiteIcon";

export function LinkedIdentities({ isConnected }: { isConnected: (provider: string) => boolean }) {
  return (
    <section className="border-y py-4">
      <h2 className="font-semibold mb-2">Connected accounts</h2>
      {["google", "github"].map((provider) => {
        return (
          <div key={provider} className="flex gap-3 items-center min-h-12 text-sm">
            <SiteIcon domain={provider + ".com"} />
            {provider === "google" ? "Google" : "GitHub"}
            <span
              className={
                isConnected(provider) ? "ml-auto text-primary" : "ml-auto text-muted-foreground"
              }
            >
              {isConnected(provider) ? "Connected" : "Not connected"}
            </span>
          </div>
        );
      })}
    </section>
  );
}
