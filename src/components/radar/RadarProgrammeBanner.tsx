import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";

export const RADAR_INVITE_DISMISSED_KEY = "elsa-radar-programme-invite-dismissed-v1";

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(RADAR_INVITE_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function RadarProgrammeBanner() {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);

  if (dismissed || pathname === "/community/radar") return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(RADAR_INVITE_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  };

  return (
    <aside
      aria-label="Community Radar invitation"
      className="border-b border-border bg-muted/40 text-foreground"
    >
      <div className="container mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 sm:text-sm">
        <p className="min-w-0 leading-snug text-muted-foreground">
          <span className="font-medium text-foreground">Using Elsa in your organization?</span>{" "}
          Share your story privately or opt into Community Radar and independent references.{" "}
          <Link
            to="/community/radar"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            Visit Community Radar
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </p>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Community Radar invitation"
          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}