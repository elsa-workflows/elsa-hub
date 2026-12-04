import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { emptyStory, matchesStory, referenceSchema, storySchema, storyInput, type PrivateStory } from "./radarAdoption";

describe("Radar adoption input", () => {
  it("defaults all four independent consent choices to private", () => {
    const s = storySchema.parse({ organization_id: "a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1" });
    expect([s.consent_public,s.consent_aggregate,s.consent_reference,s.consent_case_study]).toEqual([false,false,false,false]);
  });
  it.each(["consent_public","consent_aggregate","consent_reference","consent_case_study"] as const)("keeps %s independent", key => {
    const s = storySchema.parse({ ...emptyStory("a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1"),[key]:true });
    expect(Object.entries(s).filter(([k,v]) => k.startsWith("consent_") && v === true).map(([k]) => k)).toEqual([key]);
  });
  it("trims optional text without requiring sensitive scale or story", () => {
    expect(storySchema.parse({...emptyStory("a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1"),industry:"  Manufacturing  "}).industry).toBe("Manufacturing");
  });
  it.each(["owner@example.org","https://internal.local","10.0.0.1","password=secret"])("rejects sensitive text %s", story => {
    expect(storySchema.safeParse({...emptyStory("a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1"),story}).success).toBe(false);
  });
  it("rejects unrecognized fields, forged moderation, overlong inputs and nonboolean consent", () => {
    const s=emptyStory("a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1");
    for (const extra of [{status:"approved"},{contact_email:"owner@example.org"},{industry:"a".repeat(81)},{consent_public:"true"}]) expect(storySchema.safeParse({...s,...extra}).success).toBe(false);
  });
  it("requires explicit consent for a private reference reply", () => {
    const input={message:"I would like to discuss production use.",consent_contact:false};
    expect(referenceSchema.safeParse(input).success).toBe(false);
    expect(referenceSchema.safeParse({...input,consent_contact:true}).success).toBe(true);
  });
  it("filters on-premises production separately from evaluation", () => {
    const s={...emptyStory(),id:"story-id",organization_name:"An organization",industry:"Manufacturing",deployment_model:"on_premises" as const,production_status:"production" as const};
    expect(matchesStory(s,"Manufacturing","on_premises","production")).toBe(true);
    expect(matchesStory({...s,production_status:"evaluation"},null,"on_premises","production")).toBe(false);
    expect(matchesStory({...s,deployment_model:"public_cloud"},null,"on_premises",null)).toBe(false);
  });
  it("does not send private or moderation metadata when editing", () => {
    const row={...emptyStory(),id:"private-id",status:"approved",submitted_by:"private-user",reviewed_at:"date",updated_at:"date"} as PrivateStory;
    const input=storyInput(row);
    expect(input).not.toHaveProperty("submitted_by"); expect(input).not.toHaveProperty("status"); expect(input).not.toHaveProperty("reviewed_at");
  });
});