import { assertEquals } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { authenticateBundleCaller } from "./bundle-auth.ts";

const req = (authorization?: string) => new Request("https://example.test/builder", {
  method: "POST", headers: authorization ? { Authorization: authorization } : {},
});

Deno.test("bundle generation rejects missing credentials without checking or using paid service", async () => {
  let checks = 0;
  assertEquals(await authenticateBundleCaller(req(), async () => { checks++; return { id: "user" }; }), null);
  assertEquals(checks, 0);
});

Deno.test("bundle generation rejects invalid tokens and anonymous auth accounts", async () => {
  assertEquals(await authenticateBundleCaller(req("Bearer invalid"), async () => null), null);
  assertEquals(await authenticateBundleCaller(req("Bearer guest"), async () => ({ id: "guest", is_anonymous: true })), null);
});

Deno.test("bundle generation validates the caller token on the server", async () => {
  const tokens: string[] = [];
  assertEquals(await authenticateBundleCaller(req("Bearer valid-user"), async (token) => {
    tokens.push(token); return { id: "verified-user", is_anonymous: false };
  }), { id: "verified-user", is_anonymous: false });
  assertEquals(tokens, ["valid-user"]);
});