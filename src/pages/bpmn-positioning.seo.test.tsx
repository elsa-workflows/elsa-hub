import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { ELSA_TEMPLATES_VERSION, ELSA_VERSION } from "@/data/elsaVersion";
import Home from "./Home";
import Features from "./Features";
import GetStarted from "./GetStarted";

vi.mock("@/components/layout/Layout", () => ({
  Layout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/lib/analytics", () => ({
  track: () => undefined,
}));

vi.mock("@/components/ScrollReveal", () => ({
  ScrollReveal: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

function renderPage(ui: ReactNode) {
  return render(
    <HelmetProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </HelmetProvider>,
  );
}

const FORBIDDEN = /production-tested|fully compliant|BPMN 2\.0 certified/i;

describe("BPMN positioning copy", () => {
  afterEach(() => {
    document
      .querySelectorAll(
        "link[rel='canonical'], meta[name='description'], meta[property^='og:'], meta[name^='twitter:'], script[type='application/ld+json']",
      )
      .forEach((node) => node.remove());
  });

  it("sets the home tagline and 3.11 BPMN SEO", async () => {
    renderPage(<Home />);

    await waitFor(() => {
      expect(document.title).toBe("The workflow and BPMN engine for .NET");
    });
    expect(document.querySelector("meta[name='description']")?.getAttribute("content")).toBe(
      "Build workflow-driven .NET apps with Elsa: C#, Elsa Studio, and BPMN 2.0 import, execution, and export in 3.11. Open source.",
    );
    expect(screen.getByText("THE WORKFLOW AND BPMN ENGINE FOR .NET")).toBeInTheDocument();
    expect(
      screen.getByAltText("The new React-based Elsa Studio designer (preview)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Preview in Elsa 3.11.0")).toBeInTheDocument();
    expect(screen.getByText(/through the Elsa 3\.11 API/)).toBeInTheDocument();
    expect(screen.getByText(/Elsa 3\.11 exposes workflow instances and execution journals/)).toBeInTheDocument();
    expect(screen.getByText("Elsa.Bpmn", { selector: "code" })).toBeInTheDocument();
    expect(screen.getByText("Elsa.Bpmn.Interchange", { selector: "code" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(FORBIDDEN);
  });

  it("documents verified 3.11 BPMN capabilities and labels preview work", async () => {
    renderPage(<Features />);

    await waitFor(() => {
      expect(document.title).toBe("Features — the workflow and BPMN engine for .NET");
    });
    expect(document.querySelector("meta[name='description']")?.getAttribute("content")).toMatch(
      /Elsa\.Bpmn execution/,
    );
    expect(screen.getByRole("heading", { name: /workflow and BPMN automation/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Elsa.Bpmn" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Elsa.Bpmn.Interchange" })).toBeInTheDocument();
    expect(screen.getByText("BPMN in Elsa 3.11")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Studio 3.11" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "User Tasks in Core" })).toBeInTheDocument();
    expect(screen.getByText(/editable bpmn-js designer/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/BPMN canvas is read-only/i);
    expect(document.body.textContent).not.toMatch(/Studio 3\.10/i);
    expect(screen.getByText(/Preview \/ roadmap/i)).toBeInTheDocument();
    expect(screen.getByText(/Elsa Studio for React\s+\(Preview\), new in 3\.11, also covers BPMN import and export/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/is not available yet/);
    expect(screen.getByText(/elsa-foundation/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Directory" })).toBeInTheDocument();
    expect(screen.getByText(/MQTT Sparkplug/i)).toBeInTheDocument();
    expect(screen.getByText("Elsa.Mqtt", { selector: "code" })).toBeInTheDocument();
    expect(screen.getByText("Elsa.Ldap", { selector: "code" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Extensions 3.10.1" }),
    ).toHaveAttribute("href", "https://github.com/elsa-workflows/elsa-core/releases/tag/3.10.1");
    expect(screen.getAllByRole("link", { name: "Core 3.10.1" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Core 3.9.0" })).toHaveAttribute(
      "href",
      "https://github.com/elsa-workflows/elsa-core/releases/tag/3.9.0",
    );
    expect(screen.getByText(/remain on the extensions roadmap/i)).toBeInTheDocument();
    expect(screen.queryByText(/BPMN 2\.0 certified/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/fully compliant/i)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(FORBIDDEN);
  });

  it("mentions the latest BPMN packages on get-started", async () => {
    renderPage(<GetStarted />);

    await waitFor(() => {
      expect(document.title).toBe("Get started with the workflow and BPMN engine for .NET");
    });
    expect(document.querySelector("meta[name='description']")?.getAttribute("content")).toBe(
      "Setup guides for Elsa Server, Elsa Studio, a combined host, or Docker. Elsa 3.12.1 ships Elsa.Bpmn, Elsa.Bpmn.Interchange, and User Tasks.",
    );
    expect(screen.getAllByText(new RegExp(`Elsa ${ELSA_VERSION.replace(/\./g, "\\.")} ships`, "i")).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Elsa.Bpmn", { selector: "code" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/BPMN 2\.0 certified|fully compliant/i);
    expect(document.body.textContent).toMatch(/patch release on top of 3\.12\.0/);
    expect(document.body.textContent).toMatch(/dropped \.NET 8/);
    expect(document.body.textContent).not.toMatch(/Elsa 3\.10\.3 is a\s+patch for the 3\.10 line/);
    expect(document.body.textContent).toMatch(
      new RegExp(`Elsa\\.Templates stays at ${ELSA_TEMPLATES_VERSION}`),
    );
    expect(screen.getByRole("heading", { name: "If you are upgrading from 3.11.x or earlier" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "If you are already on 3.12.0" })).toBeInTheDocument();
    expect(document.body.textContent).toContain("ExternalAuthenticationOptions.HostAdministratorTenantIds");
    expect(screen.getByRole("heading", { name: "If you are already on 3.11.0" })).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/MySQL needs \.NET 9/);
    expect(document.body.textContent).not.toMatch(/MySQL needs \.NET 8/);
    expect(screen.getByRole("heading", { name: "If you are already on 3.10.3" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Until 3\.11\.1/);
  });
});
