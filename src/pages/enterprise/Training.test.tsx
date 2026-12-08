import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Training from "./Training";
import { ACADEMY_PATH } from "@/lib/academy";
import { ACADEMY_GUMROAD_CLAIM_LINE } from "@/lib/academyCopy";
import { FUNDAMENTALS_CORE_GUMROAD_URL } from "@/lib/trainingInterest";
import { ACADEMY_SOLO_BUNDLE_PATH } from "@/lib/trainingSeo";

const claim = vi.hoisted(() => ({ live: false }));

vi.mock("@/lib/academyCopy", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/academyCopy")>();
  return Object.defineProperty({ ...original }, "ACADEMY_GUMROAD_CLAIM_LIVE", {
    get: () => claim.live,
    enumerable: true,
  });
});

vi.mock("@/components/layout/Layout", () => ({
  Layout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/Seo", () => ({
  Seo: () => null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: async () => ({ error: null }),
    }),
    functions: {
      invoke: async () => ({ data: { success: true }, error: null }),
    },
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock("@/hooks/useUserProfile", () => ({
  useUserProfile: () => ({ profile: null }),
}));

vi.mock("@/hooks/useOrganizations", () => ({
  useOrganizations: () => ({ organizations: [] }),
}));

function renderTraining() {
  return render(
    <MemoryRouter>
      <Training />
    </MemoryRouter>,
  );
}

describe("Training page", () => {
  it("sends every Buy the Solo Bundle CTA to the Academy Solo Bundle panel in the same tab", () => {
    renderTraining();

    const soloLinks = screen.getAllByRole("link", { name: /buy the solo bundle/i });
    expect(soloLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of soloLinks) {
      expect(link).toHaveAttribute("href", ACADEMY_SOLO_BUNDLE_PATH);
      expect(link).not.toHaveAttribute("target");
    }
    expect(screen.getAllByText(/checkout is in elsa hub/i).length).toBeGreaterThanOrEqual(1);
  });

  it("keeps Buy a Team pack on the live Gumroad product in a new tab", () => {
    renderTraining();

    const teamLink = screen.getByRole("link", { name: /buy a team pack/i });
    expect(teamLink).toHaveAttribute("href", FUNDAMENTALS_CORE_GUMROAD_URL);
    expect(teamLink).toHaveAttribute("target", "_blank");
    expect(teamLink).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("does not link to unpublished Gumroad products and shows Solo Bundle pricing", () => {
    renderTraining();

    for (const link of screen.getAllByRole("link")) {
      const href = link.getAttribute("href") ?? "";
      expect(href).not.toMatch(/feynmd|sycdc/);
    }

    expect(screen.getAllByText(/€39/).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/€29/)).not.toBeInTheDocument();
    expect(screen.queryByText(/at launch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/30 nov/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/€349/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/€599/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/25\+/).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/€399/)).not.toBeInTheDocument();
    expect(screen.queryByText(/€499/)).not.toBeInTheDocument();
    expect(screen.queryByText(/€699/)).not.toBeInTheDocument();
  });

  it("keeps the private workshop CTA on the interest dialog", () => {
    renderTraining();

    fireEvent.click(screen.getAllByRole("button", { name: /request a private team workshop/i })[0]);

    expect(
      screen.getByRole("heading", { name: /request a private team workshop/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeInTheDocument();
  });

  it("rewrites the Workshops card for self-paced Approval Lite", () => {
    renderTraining();

    expect(screen.getByRole("heading", { name: /^workshops$/i })).toBeInTheDocument();
    expect(
      screen.getByText(/private team workshops with a facilitator for your whole team\. from/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/€3,200/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole("heading", {
        name: /approval lite: self-paced in the solo bundle, or as a private workshop/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/approval lite is part of advanced patterns \(ap0 to ap2\) and is included in the solo bundle and every team pack/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/prefer to learn it live\? we also run approval lite as a half-day facilitated private workshop/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/mention "approval lite" in your message/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/private quotes can include fundamentals, approval lite, or both\. tell us which in your message\./i),
    ).toBeInTheDocument();

    expect(screen.queryByText(/private team workshops only/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/module available for private teams/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /approval lite/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /approval lite/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /buy approval lite/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/€2,400|€2,800/)).not.toBeInTheDocument();
  });

  it("shows What you'll learn lists for Core and Advanced Patterns", () => {
    renderTraining();

    expect(screen.getByRole("heading", { name: "What you'll learn" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Core" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Advanced Patterns (includes Approval Lite)" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Explain how Elsa 3 works in plain terms: workflow definitions and instances, activity outcomes and outputs, triggers and bookmarks.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Host Elsa 3.10.3 in an ASP.NET Core app with SQLite persistence, the Workflows API, and HTTP workflows.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Build and publish a Flowchart in Elsa Studio with variables, expressions, and a Decision branch, then read the journal to see which branch ran.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Publish an HTTP-triggered workflow that returns JSON, call it with curl, and follow the run in Studio.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Decide when one long-running workflow is enough for a multi-role approval, and where state belongs: workflow variables, bookmarks, or your own database.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Build an approval workflow in Elsa Studio that starts from an HTTP POST, rejects invalid input with a 400, and replies right away with a 202 and the instance ID.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Pause until a manager decision arrives, and handle reject and resubmit on the same instance instead of trying to undo history.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Check every path yourself with curl and the Studio journal, then confirm it with the included smoke script.",
      ),
    ).toBeInTheDocument();

    expect(screen.queryByText(/studio vs code-first/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cloneable lab kit/i)).not.toBeInTheDocument();
    expect(screen.getByText(/a lab kit you download and unzip/i)).toBeInTheDocument();
  });

  it("contains no em dash or en dash in the Training page source or rendered copy", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/pages/enterprise/Training.tsx"),
      "utf8",
    );
    const interestSource = readFileSync(
      path.join(process.cwd(), "src/lib/trainingInterest.ts"),
      "utf8",
    );
    const seoSource = readFileSync(
      path.join(process.cwd(), "src/lib/trainingSeo.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/[\u2013\u2014]/);
    expect(interestSource).not.toMatch(/[\u2013\u2014]/);
    expect(seoSource).not.toMatch(/[\u2013\u2014]/);
    expect(interestSource).not.toMatch(/cloneable/i);

    const { container } = renderTraining();
    expect(container.innerHTML).not.toMatch(/[\u2013\u2014]/);
  });

  it("keeps the hero Solo Bundle CTA and €39 price as the primary self-paced offer", () => {
    renderTraining();

    expect(screen.getByText(/solo bundle/i, { selector: "strong" })).toBeInTheDocument();
    expect(
      screen.getByText((_, el) =>
        el?.tagName === "P" && /solo bundle €39 incl\. VAT · team packs/i.test(el.textContent ?? ""),
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("€39 incl. VAT.")).toBeInTheDocument();
    expect(
      screen.getByText("Solo prices include VAT. Team packs and private workshops exclude VAT."),
    ).toBeInTheDocument();
    expect(screen.getByText(/incl\. VAT · elsa 3\.10\.3/i)).toBeInTheDocument();
    expect(screen.queryByText(/€29/)).not.toBeInTheDocument();
    expect(screen.queryByText(/at launch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/30 nov/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/replaces fundamentals core/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/instead of core/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/an independent elsa\+ offering/i)).not.toBeInTheDocument();
  });

  it("opens the seat-quote dialog variant from Request a quote in the Team packs card", () => {
    renderTraining();

    fireEvent.click(screen.getByRole("button", { name: /^request a quote$/i }));

    const dialog = screen.getByRole("dialog");
    expect(
      screen.getByRole("heading", { name: /request a 25\+ seat quote/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /request a private team workshop/i })).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText(/notes/i)).toHaveValue("");
    expect(within(dialog).getByLabelText(/^seats/i)).toBeInTheDocument();
    expect(within(dialog).queryByLabelText(/headcount/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByLabelText(/delivery/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByText("Interest")).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/€399/)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/Fundamentals Core/i)).not.toBeInTheDocument();
  });

  it("lists completion certificates as included with Team packs, not as a later product", () => {
    renderTraining();

    expect(
      screen.getByRole("heading", { name: /completion certificates/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/included with team 5 and team 10/i)).toBeInTheDocument();
    expect(
      screen.getByText("Team 5: 5 seats, completion certificates, and 90 days of email Q&A."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Team 10: 10 seats, completion certificates, 90 days of email Q&A, plus a 60-minute live team Q&A.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/not live/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/self-paced → private workshop → certifications/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/certification/i)).not.toBeInTheDocument();
  });

  it("lists Academy courses as available and links to the Hub catalogue", () => {
    renderTraining();

    expect(screen.getByRole("heading", { name: /academy courses/i })).toBeInTheDocument();
    const browse = screen.getByRole("link", { name: /browse the academy/i });
    expect(browse).toHaveAttribute("href", ACADEMY_PATH);
    expect(browse).not.toHaveAttribute("target");
    expect(screen.queryByText(/structured learning paths are not sold yet/i)).not.toBeInTheDocument();
  });

  it("shows the shared Gumroad claim line on the Solo and Pricing cards only when its flag is live", () => {
    const hidden = renderTraining();
    expect(screen.queryByText(ACADEMY_GUMROAD_CLAIM_LINE)).not.toBeInTheDocument();
    hidden.unmount();

    claim.live = true;
    try {
      renderTraining();
      expect(screen.getAllByText(ACADEMY_GUMROAD_CLAIM_LINE)).toHaveLength(2);
    } finally {
      claim.live = false;
    }
  });
});
