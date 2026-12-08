import { describe, expect, it, vi } from "vitest";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { generateBundle, type PlanIntent } from "./control-api";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));

const intent: PlanIntent = {
  image: { slug: "runtime-server", tag: "latest", hostPort: 8080, envOverrides: {} },
  packages: [], packageSources: [], infrastructure: [],
};

describe("protected bundle generation", () => {
  it("surfaces the server's sign-in requirement", async () => {
    invoke.mockResolvedValueOnce({ data: null, error: new FunctionsHttpError(new Response(
      JSON.stringify({ error: "Sign in to generate a deployment bundle." }), { status: 401 },
    )) });
    await expect(generateBundle(intent)).rejects.toThrow("Sign in to generate a deployment bundle.");
  });

  it("keeps generation on the authenticated function client", async () => {
    invoke.mockResolvedValueOnce({ data: { files: [{ path: "compose.yaml", contents: "services: {}" }] }, error: null });
    await expect(generateBundle(intent)).resolves.toEqual({ files: [{ path: "compose.yaml", contents: "services: {}", language: undefined }] });
    expect(invoke).toHaveBeenLastCalledWith("runtime-builder-catalog", { body: { action: "bundle", body: intent } });
  });
});