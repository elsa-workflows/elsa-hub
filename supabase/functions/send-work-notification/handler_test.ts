import { assertEquals } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.93.1";
import { handleWorkNotification } from "./handler.ts";

const workLogId = "11111111-1111-4111-8111-111111111111";
const providerId = "22222222-2222-4222-8222-222222222222";
const organizationId = "33333333-3333-4333-8333-333333333333";
const work = { id: workLogId, service_provider_id: "provider", organization_id: "customer", created_by: "caller", category: "consulting", description: "Recorded consultation", minutes_spent: 90 };
function fixture(overrides: Record<string, unknown> = {}, authenticated = true) {
  const rows: Record<string, unknown> = { work_logs: work, provider_members: { id: "member" }, provider_customers: { id: "relationship" }, service_providers: { name: "Verified provider" }, organizations: { slug: "verified-customer" }, organization_members: [{ user_id: "recipient" }, { user_id: "caller" }], ...overrides };
  const queries: { table: string; filters: Record<string, unknown> }[] = [];
  const sent: unknown[] = [];
  const serviceClient = {
    auth: { getUser: async () => ({ data: { user: authenticated ? { id: "caller" } : null }, error: null }) },
    from: (table: string) => {
      const filters: Record<string, unknown> = {}; queries.push({ table, filters });
      const query = {
        select: () => query,
        eq: (key: string, value: unknown) => { filters[key] = value; return query; },
        order: () => query,
        limit: () => query,
        maybeSingle: async () => ({ data: rows[table], error: null }),
        then: (resolve: (v: unknown) => unknown) => Promise.resolve({ data: rows[table], error: null }).then(resolve),
      };
      return query;
    },
  } as unknown as SupabaseClient;
  return { queries, sent, deps: { serviceClient, notify: async (payload: unknown) => { sent.push(payload); return new Response('{"success":true}'); } } };
}
function request(body: unknown = { workLogId }) {
  return new Request("https://example.test/work", { method: "POST", headers: { Authorization: "Bearer test-user" }, body: JSON.stringify(body) });
}
Deno.test("work notifications require an authenticated caller", async () => {
  const f = fixture({}, false);
  assertEquals((await handleWorkNotification(request(), f.deps)).status, 401);
  assertEquals(f.sent.length, 0);
});
Deno.test("work notifications reject caller-selected recipients and content", async () => {
  const f = fixture();
  assertEquals((await handleWorkNotification(request({ workLogId, organizationId: "victim", description: "fake" }), f.deps)).status, 400);
  assertEquals(f.sent.length, 0);
});
Deno.test("work notifications require work recorded by the caller", async () => {
  const f = fixture({ work_logs: null });
  assertEquals((await handleWorkNotification(request(), f.deps)).status, 403);
  assertEquals(f.queries[0].filters, { id: workLogId, created_by: "caller" });
  assertEquals(f.sent.length, 0);
});
Deno.test("work notifications require membership of the recorded provider", async () => {
  const f = fixture({ provider_members: null });
  assertEquals((await handleWorkNotification(request(), f.deps)).status, 403);
  assertEquals(f.queries[1].filters, { service_provider_id: "provider", user_id: "caller" });
  assertEquals(f.sent.length, 0);
});
Deno.test("work notifications reject organizations unrelated to the provider", async () => {
  const f = fixture({ provider_customers: null });
  assertEquals((await handleWorkNotification(request(), f.deps)).status, 403);
  assertEquals(f.queries[2].filters, { service_provider_id: "provider", organization_id: "customer" });
  assertEquals(f.sent.length, 0);
});
Deno.test("verified work produces only recorded content and verified recipients", async () => {
  const f = fixture();
  assertEquals((await handleWorkNotification(request(), f.deps)).status, 200);
  assertEquals(f.sent, [{ recipientUserIds: ["recipient"], type: "work_logged", title: "Work Logged", message: "1h 30m of consulting work was logged by Verified provider", payload: { work_log_id: workLogId, provider_name: "Verified provider", category: "consulting", description: "Recorded consultation", minutes: 90 }, actionUrl: "/dashboard/org/verified-customer/credits" }]);
});

Deno.test("the published legacy form must match recorded work and cannot choose alert names or links", async () => {
  const f = fixture();
  assertEquals((await handleWorkNotification(request({ providerId, organizationId, category: "Consulting", description: work.description, minutes: 90, providerName: "Spoof", actionUrl: "https://evil.test" }), f.deps)).status, 200);
  assertEquals(f.queries[0].filters, { created_by: "caller", service_provider_id: providerId, organization_id: organizationId, category: "consulting", description: "Recorded consultation", minutes_spent: 90 });
  const sent = f.sent[0] as { actionUrl: string; payload: { provider_name: string } };
  assertEquals(sent.actionUrl, "/dashboard/org/verified-customer/credits");
  assertEquals(sent.payload.provider_name, "Verified provider");
});

Deno.test("legacy requests without matching recorded work send no alerts", async () => {
  const f = fixture({ work_logs: null });
  assertEquals((await handleWorkNotification(request({ providerId, organizationId, category: "Consulting", description: "fake", minutes: 90 }), f.deps)).status, 403);
  assertEquals(f.sent.length, 0);
});
