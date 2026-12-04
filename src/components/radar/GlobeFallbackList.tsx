import { Globe, MapPin } from "lucide-react";
import type { ElsaUsageLocation } from "@/data/elsaUsageLocations";
import { RADAR_PUBLIC_COPY } from "@/lib/radarLocations";
import { cn } from "@/lib/utils";

interface GlobeFallbackListProps {
  locations: ElsaUsageLocation[];
  selectedId?: string | null;
  onSelect: (loc: ElsaUsageLocation | null) => void;
  isDark: boolean;
}

export function GlobeFallbackList({
  locations,
  selectedId,
  onSelect,
  isDark,
}: GlobeFallbackListProps) {
  return (
    <div
      role="region"
      aria-label="Approved Elsa Workflows deployments list (3D globe unavailable)"
      className={cn(
        "flex min-h-[380px] w-full flex-col overflow-hidden rounded-2xl border p-5 sm:min-h-[460px] sm:p-6",
        isDark
          ? "border-border bg-[#040814] text-cyan-50"
          : "border-slate-200 bg-white text-slate-900 shadow-sm",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
        <div
          className={cn(
            "flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em]",
            isDark ? "text-cyan-200/80" : "text-sky-700",
          )}
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          {RADAR_PUBLIC_COPY.globeStatus}
        </div>
        <span
          className={cn(
            "font-mono text-[10px] uppercase tracking-[0.22em]",
            isDark ? "text-cyan-200/60" : "text-slate-500",
          )}
        >
          {RADAR_PUBLIC_COPY.globeDataset}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-sm">
        <p className="font-medium text-foreground">
          3D globe view is unavailable in this browser.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          WebGL is disabled or unsupported here. You can still browse approved deployments below,
          filter entries, and use the adoption and reference forms.
        </p>
      </div>

      {locations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <p className="max-w-md text-sm text-muted-foreground">
            {RADAR_PUBLIC_COPY.empty}
          </p>
        </div>
      ) : (
        <ul
          aria-label={`${locations.length} approved deployment${locations.length === 1 ? "" : "s"}`}
          className="mt-4 grid max-h-[420px] gap-2.5 overflow-y-auto pb-16 pr-1 sm:grid-cols-2"
        >
          {locations.map((loc) => {
            const isSelected = selectedId === loc.id;
            const place = `${loc.city ? `${loc.city}, ` : ""}${loc.country}`;
            return (
              <li key={loc.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(isSelected ? null : loc)}
                  className={cn(
                    "flex w-full flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/80 hover:border-primary/50 hover:bg-muted/40",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-foreground">
                      {loc.anonymous ? "Anonymous deployment" : loc.companyName ?? "Showcase deployment"}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {loc.anonymous ? "Anonymous" : "Showcase"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{place}</span>
                  </div>
                  {(loc.region || loc.industry) && (
                    <div className="mt-1 text-[11px] text-muted-foreground/80">
                      {[loc.region, loc.industry].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}