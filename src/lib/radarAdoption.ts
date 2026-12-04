import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const DEPLOYMENT_MODELS = { on_premises: "On-premises", private_cloud: "Private cloud", public_cloud: "Public cloud", hybrid: "Hybrid", other_unknown: "Other / unknown" } as const;
export const PRODUCTION_STATUSES = { production: "Production", evaluation: "Evaluation", development: "Development", unknown: "Unknown / prefer not to say" } as const;
const safeText = (max: number) => z.string().trim().max(max).refine(v => !/(@|https?:\/\/|[0-9]{1,3}(\.[0-9]{1,3}){3}|(password|secret|token|connectionstring)\s*[:=])/i.test(v), "Omit contact details, secrets, URLs and infrastructure identifiers.");
export const storySchema = z.object({
  organization_id: z.string().uuid("Choose an organization you manage."),
  industry: safeText(80).default(""), use_case: safeText(300).default(""), elsa_version: safeText(32).default(""),
  deployment_model: z.enum(["on_premises", "private_cloud", "public_cloud", "hybrid", "other_unknown"]).default("other_unknown"),
  production_status: z.enum(["production", "evaluation", "development", "unknown"]).default("unknown"),
  scale: safeText(120).default(""), duration: safeText(120).default(""), story: safeText(2000).default(""),
  consent_public: z.boolean().default(false), consent_aggregate: z.boolean().default(false),
  consent_reference: z.boolean().default(false), consent_case_study: z.boolean().default(false),
}).strict();
export const referenceSchema = storySchema.pick({ industry: true, deployment_model: true, production_status: true }).extend({
  message: safeText(1000).refine(v => v.length >= 10, "Describe your request (10+ characters)."),
  consent_contact: z.literal(true, { errorMap: () => ({ message: "Confirm permission for a private reply." }) }),
}).strict();
export type StoryInput = z.infer<typeof storySchema>;
export type PrivateStory = StoryInput & { id: string; status: string; submitted_by: string; reviewed_at: string | null; updated_at: string };
export type PublicStory = Pick<StoryInput, "industry" | "use_case" | "elsa_version" | "deployment_model" | "production_status" | "scale" | "duration" | "story"> & { id: string; organization_name: string };
export type ReferenceRequest = { id: string; industry: string; deployment_model: keyof typeof DEPLOYMENT_MODELS; production_status: keyof typeof PRODUCTION_STATUSES; message: string; status: string; created_at: string };
export type ModeratorContact = { story_id: string; organization_name: string; contact_email: string; reference_calls: boolean; case_studies: boolean };

// Staged schema: use a narrow RPC adapter until Supabase regenerates its types on deployment.
type RpcClient = { rpc: (name: string, params?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }> };
export async function radarRpc<T>(name: string, params?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase as unknown as RpcClient).rpc(name, params);
  if (error) throw new Error(error.code === "PGRST202" || error.code === "42P01" ? "Story sharing is awaiting setup. Please try again after the preview is enabled." : error.message);
  return data as T;
}
export function emptyStory(organization_id = ""): StoryInput { return { ...storySchema.parse({ organization_id: "00000000-0000-4000-8000-000000000000" }), organization_id }; }
export function storyInput(row: PrivateStory): StoryInput {
  const { organization_id, industry, use_case, elsa_version, deployment_model, production_status, scale, duration, story, consent_public, consent_aggregate, consent_reference, consent_case_study } = row;
  return { organization_id, industry, use_case, elsa_version, deployment_model, production_status, scale, duration, story, consent_public, consent_aggregate, consent_reference, consent_case_study };
}
export function matchesStory(s: PublicStory, industry: string | null, deployment: string | null, production: string | null) {
  return (!industry || s.industry === industry) && (!deployment || s.deployment_model === deployment) && (!production || s.production_status === production);
}