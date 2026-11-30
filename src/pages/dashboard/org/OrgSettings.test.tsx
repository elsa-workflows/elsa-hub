import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { DashboardProvider } from "@/contexts/DashboardContext";
import { OrganizationProvider, useOrganization } from "@/contexts/OrganizationContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ContextSwitcher } from "@/components/dashboard/ContextSwitcher";
import { renameOrganization } from "@/lib/organizationUpdates";
import { useOrganizations } from "@/hooks/useOrganizations";
import OrgSettings from "./OrgSettings";

const fixture = vi.hoisted(() => ({
  organization: { id: "a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1", name: "Mettler Toldeo SWDC-CH", slug: "mt-swdc-ch", logo_url: null, contact_email: null },
  role: "owner",
  error: null as Error | null,
  updates: vi.fn(),
  inserts: vi.fn(),
  success: vi.fn(),
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "user-1" } }) }));
vi.mock("sonner", () => ({ toast: { success: fixture.success, error: vi.fn() } }));
vi.mock("@/hooks/useProviderMemberships", () => ({ useProviderMemberships: () => ({ providers: [] }) }));
vi.mock("@/components/organization", () => ({
  LeaveOrganizationDialog: () => null, DeleteOrganizationDialog: () => null,
  BillingProfileCard: () => null, BillingDetailsReminder: () => null,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: async () => ({ data: [{ role: fixture.role, organization: { ...fixture.organization, created_at: "2026-01-01" } }], error: null }) }),
      insert: (values: unknown) => { fixture.inserts(values); return { select: () => ({ single: async () => ({ data: fixture.organization, error: null }) }) }; },
      update: (values: { name: string }) => ({ eq: (_column: string, id: string) => ({ select: () => ({ single: async () => {
        fixture.updates(table, values, id);
        if (fixture.error) return { data: null, error: fixture.error };
        if (!["owner", "admin"].includes(fixture.role) || id !== fixture.organization.id) return { data: null, error: new Error("No authorized organization was updated") };
        fixture.organization = { ...fixture.organization, ...values };
        return { data: { ...fixture.organization }, error: null };
      } }) }) }),
    }),
  },
}));
// Keep settings on the same real query cache used in production, replacing only
// the unrelated dashboard reads. Database permissions are tested separately in SQL.
vi.mock("@/hooks/useOrganizationDashboard", () => ({
  useOrganizationDashboard: (slug: string) => {
    const query = useQuery({ queryKey: ["organization", slug], queryFn: async () => ({ ...fixture.organization }) });
    return { organization: query.data, teamMembers: [{ user_id: "user-1", role: fixture.role }], isLoading: query.isLoading, notFound: false, isAdmin: ["owner", "admin"].includes(fixture.role) };
  },
}));

function SelectionProbe() {
  const { selectedOrganization } = useOrganization();
  const { createOrganization } = useOrganizations();
  return <>
    <output data-testid="selected-name">{selectedOrganization?.name}</output>
    <button onClick={() => void createOrganization("  New organization  ", "new-org")}>Create test organization</button>
  </>;
}

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>
    <OrganizationProvider>
      <MemoryRouter initialEntries={["/dashboard/org/mt-swdc-ch/settings"]}>
        <Routes><Route path="/dashboard/org/:slug/settings" element={<DashboardProvider><SidebarProvider><ContextSwitcher /><SelectionProbe /><OrgSettings /></SidebarProvider></DashboardProvider>} /></Routes>
      </MemoryRouter>
    </OrganizationProvider>
  </QueryClientProvider>);
}

beforeEach(() => {
  localStorage.clear();
  fixture.organization.name = "Mettler Toldeo SWDC-CH";
  fixture.role = "owner";
  fixture.error = null;
  vi.clearAllMocks();
});

describe("organization name management", () => {
  it.each(["owner", "admin"])("lets an %s save a trimmed name and refreshes settings, switcher and persisted selection after reload", async (role) => {
    fixture.role = role;
    const view = mount();
    const input = await screen.findByLabelText("Organization name");
    fireEvent.change(input, { target: { value: "  Mettler Toledo SWDC-CH  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    await waitFor(() => expect(fixture.success).toHaveBeenCalled());
    expect(fixture.updates).toHaveBeenCalledWith("organizations", { name: "Mettler Toledo SWDC-CH" }, "a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1");
    expect(screen.getByRole("combobox")).toHaveTextContent("Mettler Toledo SWDC-CH");
    await waitFor(() => expect(screen.getByTestId("selected-name")).toHaveTextContent("Mettler Toledo SWDC-CH"));
    expect(JSON.parse(localStorage.getItem("selected_organization") ?? "null")).toEqual({ id: fixture.organization.id, name: "Mettler Toledo SWDC-CH", slug: "mt-swdc-ch" });
    expect(fixture.organization.slug).toBe("mt-swdc-ch");
    view.unmount();
    mount();
    await waitFor(() => expect(screen.getByLabelText("Organization name")).toHaveValue("Mettler Toledo SWDC-CH"));
    expect(screen.getByRole("combobox")).toHaveTextContent("Mettler Toledo SWDC-CH");
  });

  it("rejects whitespace-only names without issuing an update", async () => {
    mount();
    fireEvent.change(await screen.findByLabelText("Organization name"), { target: { value: " \t " } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    await screen.findByRole("alert");
    expect(fixture.updates).not.toHaveBeenCalled();
    expect(fixture.organization.name).toBe("Mettler Toldeo SWDC-CH");
    expect(fixture.success).not.toHaveBeenCalled();
  });

  it("keeps members read-only and rejects bypassing the UI", async () => {
    fixture.role = "member";
    mount();
    await screen.findByText("Manage settings for Mettler Toldeo SWDC-CH");
    expect(screen.queryByRole("button", { name: "Save name" })).not.toBeInTheDocument();
    await expect(renameOrganization(fixture.organization.id, "Not permitted")).rejects.toThrow();
    expect(fixture.organization.name).toBe("Mettler Toldeo SWDC-CH");
  });

  it("does not treat an RLS-filtered target organization as a successful update", async () => {
    await expect(renameOrganization("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "Not permitted")).rejects.toThrow();
    expect(fixture.organization.name).toBe("Mettler Toldeo SWDC-CH");
  });

  it("shows save failure and retains the entered name for retry", async () => {
    fixture.error = new Error("Connection interrupted");
    mount();
    fireEvent.change(await screen.findByLabelText("Organization name"), { target: { value: "New name" } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Organization name")).toHaveValue("New name");
    expect(fixture.success).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveTextContent("Mettler Toldeo SWDC-CH");
  });

  it("applies the same trimmed name on creation", async () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Create test organization" }));
    await waitFor(() => expect(fixture.inserts).toHaveBeenCalledWith({ name: "New organization", slug: "new-org" }));
  });
});