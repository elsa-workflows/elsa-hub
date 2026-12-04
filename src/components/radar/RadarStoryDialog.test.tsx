import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { PrivateStory } from "@/lib/radarAdoption";
const state = vi.hoisted(() => ({ role:"owner", rows:[] as PrivateStory[], rpc:vi.fn(), user:{id:"fixture-user"} as {id:string} | null }));
vi.mock("@/contexts/AuthContext",() => ({useAuth:() => ({user:state.user})}));
vi.mock("@/hooks/useOrganizations",() => ({useOrganizations:() => ({organizations:state.user ? [{id:"10000000-0000-4000-8000-000000000001",name:"Fixture organization",role:state.role}] : [],loading:false,error:null})}));
vi.mock("@/integrations/supabase/client",() => ({supabase:{from:() => ({select:() => ({order:async () => ({data:state.rows,error:null})})})}}));
vi.mock("@/lib/radarAdoption",async importOriginal => ({...await importOriginal<typeof import("@/lib/radarAdoption")>(),radarRpc:state.rpc}));
import { RadarStoryDialog } from "./RadarStoryDialog";

function mount() {
  const qc=new QueryClient({defaultOptions:{queries:{retry:false}}});
  return render(<QueryClientProvider client={qc}><MemoryRouter><RadarStoryDialog open onOpenChange={() => {}} /></MemoryRouter></QueryClientProvider>);
}
beforeEach(() => {
  state.role="owner";state.rows=[];state.user={id:"fixture-user"};state.rpc.mockReset();
  state.rpc.mockImplementation(async (name,args) => {
    if(name === "radar_save_story") state.rows=[{...args.p,id:"fixture-story",submitted_by:"fixture-user",status:"pending",reviewed_at:null,updated_at:"today"}];
    if(name === "radar_withdraw_story") state.rows=state.rows.map(s => ({...s,consent_public:false,consent_aggregate:false,consent_reference:false,consent_case_study:false,status:"withdrawn"}));
    return "fixture-story";
  });
});
describe("Organization-managed stories",() => {
  it.each(["owner","admin"])("allows %s to save a private trimmed story and read it after reopening",async role => {
    state.role=role;const view=mount();
    await screen.findByLabelText("Industry (optional)");
    fireEvent.change(screen.getByLabelText("Industry (optional)"),{target:{value:"  Manufacturing  "}});
    fireEvent.click(screen.getByRole("button",{name:"Save story & choices"}));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith("radar_save_story",expect.objectContaining({p:expect.objectContaining({industry:"Manufacturing",consent_public:false,consent_reference:false})})));
    await waitFor(() => expect(screen.getByLabelText("Industry (optional)")).toHaveValue("Manufacturing"));
    view.unmount();mount();
    await waitFor(() => expect(screen.getByLabelText("Industry (optional)")).toHaveValue("Manufacturing"));
  });
  it("withdraws all choices and reads back the unpublished state",async () => {
    const {emptyStory}=await import("@/lib/radarAdoption");
    state.rows=[{...emptyStory("10000000-0000-4000-8000-000000000001"),id:"fixture-story",submitted_by:"fixture-user",status:"approved",reviewed_at:"today",updated_at:"today",consent_public:true,consent_aggregate:true,consent_reference:true,consent_case_study:true}];
    mount();fireEvent.click(await screen.findByRole("button",{name:"Withdraw all consent & unpublish"}));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledWith("radar_withdraw_story",{p_id:"fixture-story"}));
    await waitFor(() => expect(screen.getAllByRole("checkbox").every(c => c.getAttribute("aria-checked")==="false")).toBe(true));
    expect(state.rows[0].status).toBe("withdrawn");
  });
  it("does not allow regular members to submit organization stories",async () => {
    state.role="member";mount();await screen.findByRole("link",{name:"Manage organizations"});
    expect(screen.queryByRole("button",{name:"Save story & choices"})).not.toBeInTheDocument();expect(state.rpc).not.toHaveBeenCalled();
  });
  it("rejects contact information before sending it",async () => {
    mount();fireEvent.change(await screen.findByLabelText("Your story (optional)"),{target:{value:"owner@example.test"}});
    fireEvent.click(screen.getByRole("button",{name:"Save story & choices"}));
    await screen.findByRole("alert");expect(state.rpc).not.toHaveBeenCalled();
  });
});