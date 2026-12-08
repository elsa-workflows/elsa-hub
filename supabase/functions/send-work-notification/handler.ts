import { corsHeaders } from "npm:@supabase/supabase-js@2.119.2/cors";
import { z } from "npm:zod@3.25.76";
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.93.1";

export interface WorkNotificationDeps {
  serviceClient: SupabaseClient;
  notify: (payload: unknown) => Promise<Response>;
}

const bodySchema = z.object({ workLogId: z.string().uuid() }).strict();
// Accept the previously published form only when it exactly matches caller-created work.
// Names, URLs, and notification text are still resolved from trusted records.
const legacyBodySchema = z.object({
  providerId: z.string().uuid(), organizationId: z.string().uuid(),
  category: z.string().transform((value) => value.toLowerCase()).pipe(
    z.enum(["development", "consulting", "training", "support", "other"])),
  description: z.string().trim().min(1).max(10000), minutes: z.number().int().positive(),
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

export async function handleWorkNotification(req: Request, deps: WorkNotificationDeps): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const token = /^Bearer\s+(\S+)$/i.exec(req.headers.get("Authorization") ?? "")?.[1];
  if (!token) return json({ error: "Unauthorized" }, 401);
  const { data: auth, error: authError } = await deps.serviceClient.auth.getUser(token);
  if (authError || !auth.user) return json({ error: "Unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  const legacy = legacyBodySchema.safeParse(body);
  if (!parsed.success && !legacy.success) return json({ error: "A valid workLogId is required; notification content is read from recorded work" }, 400);

  let workQuery = deps.serviceClient.from("work_logs")
    .select("id, service_provider_id, organization_id, created_by, category, description, minutes_spent")
    .eq("created_by", auth.user.id);
  if (parsed.success) {
    workQuery = workQuery.eq("id", parsed.data.workLogId);
  } else if (legacy.success) {
    workQuery = workQuery.eq("service_provider_id", legacy.data.providerId)
      .eq("organization_id", legacy.data.organizationId).eq("category", legacy.data.category)
      .eq("description", legacy.data.description).eq("minutes_spent", legacy.data.minutes)
      .order("created_at", { ascending: false }).limit(1);
  }
  const { data: work, error: workError } = await workQuery.maybeSingle();
  if (workError || !work) return json({ error: "Work log not found or no access" }, 403);

  const { data: membership, error: memberError } = await deps.serviceClient.from("provider_members")
    .select("id").eq("service_provider_id", work.service_provider_id).eq("user_id", auth.user.id).maybeSingle();
  if (memberError || !membership) return json({ error: "Provider membership required" }, 403);
  const { data: customer, error: customerError } = await deps.serviceClient.from("provider_customers")
    .select("id").eq("service_provider_id", work.service_provider_id).eq("organization_id", work.organization_id).maybeSingle();
  if (customerError || !customer) return json({ error: "Organization is not this provider's customer" }, 403);

  const { data: provider, error: providerError } = await deps.serviceClient.from("service_providers")
    .select("name").eq("id", work.service_provider_id).maybeSingle();
  const { data: org, error: orgError } = await deps.serviceClient.from("organizations")
    .select("slug").eq("id", work.organization_id).maybeSingle();
  if (providerError || orgError || !provider || !org) return json({ error: "Could not resolve work context" }, 500);
  const { data: members, error: recipientsError } = await deps.serviceClient.from("organization_members")
    .select("user_id").eq("organization_id", work.organization_id);
  if (recipientsError) return json({ error: "Could not resolve recipients" }, 500);
  const recipientUserIds = (members ?? []).map((m) => m.user_id).filter((id) => id !== auth.user.id);
  if (!recipientUserIds.length) return json({ success: true, message: "No recipients to notify" });
  const hours = Math.floor(work.minutes_spent / 60);
  const minutes = work.minutes_spent % 60;
  const time = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  const response = await deps.notify({
    recipientUserIds, type: "work_logged", title: "Work Logged",
    message: `${time} of ${work.category} work was logged by ${provider.name}`,
    payload: { work_log_id: work.id, provider_name: provider.name, category: work.category,
      description: work.description, minutes: work.minutes_spent },
    actionUrl: `/dashboard/org/${encodeURIComponent(org.slug)}/credits`,
  });
  if (!response.ok) return json({ error: "Notification delivery failed" }, 502);
  const result = await response.json();
  if (result.success === false || result.error) return json({ error: "Notification delivery failed" }, 502);
  return json({ ...result, success: true });
}