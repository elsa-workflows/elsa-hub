import { assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  createControlFetch,
  isCompatibleControl,
  normalizeDeleteConfirmation,
  normalizeEngineOverview,
  normalizeEngineSummary,
  normalizeEngines,
  normalizeProvisioningProgress,
} from "./cloud-control.ts";
import {
  CLOUD_REQUIRED_CAPABILITIES,
  CLOUD_REQUIRED_READ_CAPABILITIES,
  CLOUD_REQUIRED_WRITE_CAPABILITIES,
} from "./cloud-types.ts";

Deno.test("createControlFetch maps outages and non-JSON to updating without the upstream body", async () => {
  const env = {
    get(key: string) {
      return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
    },
  };

  const network = createControlFetch(env, async () => {
    throw new Error("ECONNRESET secret-token");
  });
  assertEquals(
    await network({ method: "GET", path: "/api/cloud/compatibility" }, "hub-token"),
    { ok: false, kind: "updating" },
  );

  const serverError = createControlFetch(env, async () =>
    new Response(JSON.stringify({ title: "stack at Control.Foo", detail: "pwd=secret" }), {
      status: 500,
    }));
  assertEquals(
    await serverError({ method: "GET", path: "/api/me/workspace-memberships" }, "hub-token"),
    { ok: false, kind: "updating", status: 500 },
  );

  const html = createControlFetch(env, async () =>
    new Response("<html>gateway timeout</html>", { status: 200 }));
  assertEquals(
    await html({ method: "POST", path: "/api/cloud/bootstrap" }, "hub-token"),
    { ok: false, kind: "updating", status: 200 },
  );

  const missingBase = createControlFetch({ get: () => undefined }, async () => {
    throw new Error("should not fetch");
  });
  assertEquals(
    await missingBase({ method: "GET", path: "/api/cloud/compatibility" }, "hub-token"),
    { ok: false, kind: "updating" },
  );
});

Deno.test("createControlFetch forwards the Hub session and never treats 200 JSON as an outage", async () => {
  let seenAuth = "";
  const env = {
    get(key: string) {
      return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test/" : undefined;
    },
  };
  const fetchImpl: typeof fetch = async (input, init) => {
    seenAuth = new Headers(init?.headers).get("Authorization") ?? "";
    assertEquals(String(input), "https://control.example.test/api/cloud/compatibility");
    return new Response(JSON.stringify({ contractVersion: 1, capabilities: [] }), {
      status: 200,
    });
  };
  const result = await createControlFetch(env, fetchImpl)(
    { method: "GET", path: "/api/cloud/compatibility" },
    "hub-session",
  );
  assertEquals(seenAuth, "Bearer hub-session");
  assertEquals(result.ok, true);
  if (result.ok) {
    assertFalse("error" in (result.body as object));
  }
});

Deno.test("createControlFetch forwards mutation headers and maps instance_limit_reached", async () => {
  let seenKey = "";
  let seenMatch = "";
  const env = {
    get(key: string) {
      return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
    },
  };
  const fetchImpl: typeof fetch = async (_input, init) => {
    const headers = new Headers(init?.headers);
    seenKey = headers.get("Idempotency-Key") ?? "";
    seenMatch = headers.get("If-Match") ?? "";
    return new Response(JSON.stringify({
      code: "instance_limit_reached",
      currentInstances: 1,
      maxInstances: 1,
      detail: "provider-secret",
    }), { status: 422 });
  };
  const result = await createControlFetch(env, fetchImpl)({
    method: "POST",
    path: "/api/workspaces/1/instances",
    headers: { "Idempotency-Key": "abc", "If-Match": '"1"' },
    body: { name: "Prod" },
  }, "hub-session");
  assertEquals(seenKey, "abc");
  assertEquals(seenMatch, '"1"');
  assertEquals(result, {
    ok: false,
    kind: "limit",
    status: 422,
    code: "instance_limit_reached",
    currentInstances: 1,
    maxInstances: 1,
  });
  assertFalse(JSON.stringify(result).includes("provider-secret"));
});

const BFF_CREDENTIAL = "bff-credential-0123456789abcdefghijklmnopqrstuv";

function bffEnv(credential: string | undefined) {
  return {
    get(key: string) {
      if (key === "ELSA_CONTROL_API_BASE_URL") return "https://control.example.test";
      if (key === "ELSA_CONTROL_BFF_CREDENTIAL") return credential;
      return undefined;
    },
  };
}

async function sentHeaders(
  credential: string | undefined,
  callHeaders?: Record<string, string>,
): Promise<Headers> {
  let seen = new Headers();
  const fetchImpl: typeof fetch = (_input, init) => {
    seen = new Headers(init?.headers);
    return Promise.resolve(
      new Response(JSON.stringify({ contractVersion: 1, capabilities: [] }), { status: 200 }),
    );
  };
  await createControlFetch(bffEnv(credential), fetchImpl)(
    { method: "POST", path: "/api/cloud/bootstrap", headers: callHeaders, body: {} },
    "hub-session",
  );
  return seen;
}

Deno.test("createControlFetch sends the BFF credential from the function secret", async () => {
  const headers = await sentHeaders(BFF_CREDENTIAL, { "Idempotency-Key": "abc" });
  assertEquals(headers.get("X-Elsa-Bff-Credential"), BFF_CREDENTIAL);
  assertEquals(headers.get("Idempotency-Key"), "abc");
  assertEquals(headers.get("Authorization"), "Bearer hub-session");
});

Deno.test("createControlFetch never lets a caller-supplied BFF credential through", async () => {
  for (const name of ["X-Elsa-Bff-Credential", "x-elsa-bff-credential", "X-ELSA-BFF-CREDENTIAL", "x-Elsa-bff-Credential"]) {
    const overridden = await sentHeaders(BFF_CREDENTIAL, { [name]: "client-value" });
    assertEquals(overridden.get("X-Elsa-Bff-Credential"), BFF_CREDENTIAL, name);

    const unset = await sentHeaders(undefined, { [name]: "client-value" });
    assertFalse(unset.has("X-Elsa-Bff-Credential"), name);
  }
});

Deno.test("createControlFetch sends no BFF credential when the function secret is unset or empty", async () => {
  for (const credential of [undefined, "", "   "]) {
    const headers = await sentHeaders(credential);
    assertFalse(headers.has("X-Elsa-Bff-Credential"), JSON.stringify(credential));
  }
});

Deno.test("createControlFetch never logs or returns the BFF credential", async () => {
  const captured: string[] = [];
  const methods = ["log", "info", "warn", "error", "debug", "trace"] as const;
  const originals = methods.map((method) => console[method]);
  for (const method of methods) {
    console[method] = (...args: unknown[]) => {
      captured.push(args.map((arg) => arg instanceof Error ? `${arg.message} ${arg.stack}` : String(arg)).join(" "));
    };
  }
  const results: unknown[] = [];
  try {
    const env = bffEnv(BFF_CREDENTIAL);
    const responders: (() => Promise<Response>)[] = [
      () => Promise.reject(new Error("ECONNRESET")),
      () => Promise.resolve(new Response(JSON.stringify({ title: "boom" }), { status: 500 })),
      () => Promise.resolve(new Response("<html>gateway timeout</html>", { status: 200 })),
      () => Promise.resolve(new Response(JSON.stringify({ code: "bad" }), { status: 400 })),
      () => Promise.resolve(new Response(null, { status: 401 })),
      () => Promise.resolve(new Response(null, { status: 403 })),
      () => Promise.resolve(new Response(JSON.stringify({ ok: 1 }), { status: 200, headers: { ETag: '"1"' } })),
    ];
    for (const respond of responders) {
      results.push(
        await createControlFetch(env, respond)(
          { method: "GET", path: "/api/me/workspace-memberships", headers: { "x-elsa-bff-credential": "client-value" } },
          "hub-session",
        ),
      );
    }
  } finally {
    methods.forEach((method, index) => {
      console[method] = originals[index];
    });
  }
  const output = captured.join("\n") + JSON.stringify(results);
  assertFalse(output.includes(BFF_CREDENTIAL));
  assertFalse(output.includes("client-value"));
});

Deno.test("createControlFetch logs the Control status class and action", async () => {
  const lines: string[] = [];
  const original = console.info;
  console.info = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  try {
    const env = {
      get(key: string) {
        return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
      },
    };
    await createControlFetch(env, async () => new Response(null, { status: 401 }))(
      { method: "POST", path: "/api/cloud/bootstrap", action: "bootstrap" },
      "hub-session",
    );
  } finally {
    console.info = original;
  }
  assertEquals(lines.includes("control_status=401 action=bootstrap"), true);
  assertFalse(lines.join("\n").includes("hub-session"));
});

Deno.test("isCompatibleControl requires the contract version and both capability sets", () => {
  const compatible = {
    contractVersion: 1,
    capabilities: [...CLOUD_REQUIRED_CAPABILITIES],
  };
  assertEquals(isCompatibleControl(compatible), true);
  assertEquals(
    isCompatibleControl({ contractVersion: 0, capabilities: compatible.capabilities }),
    false,
  );
  assertEquals(
    isCompatibleControl({
      contractVersion: 1,
      capabilities: [...CLOUD_REQUIRED_READ_CAPABILITIES],
    }),
    false,
  );
  assertEquals(
    isCompatibleControl({
      contractVersion: 1,
      capabilities: [...CLOUD_REQUIRED_WRITE_CAPABILITIES],
    }),
    false,
  );
  assertEquals(
    isCompatibleControl({
      contractVersion: 1,
      capabilities: [...CLOUD_REQUIRED_READ_CAPABILITIES],
    }, CLOUD_REQUIRED_READ_CAPABILITIES),
    true,
  );
});

Deno.test("createControlFetch keeps account-link 401 codes for the Hub mapper", async () => {
  const env = {
    get(key: string) {
      return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
    },
  };
  const result = await createControlFetch(env, async () =>
    new Response(JSON.stringify({
      code: "cloud.account-link.reauthentication-required",
      staleSession: "hub",
      title: "stack at Control.Foo",
    }), { status: 401 }))({ method: "POST", path: "/api/cloud/account-links" }, "hub-session");
  assertEquals(result, {
    ok: false,
    kind: "unauthorized",
    status: 401,
    code: "cloud.account-link.reauthentication-required",
    staleSession: "hub",
  });
});

Deno.test("createControlFetch carries Control's status on every failure after a response, and none without one", async () => {
  const env = {
    get(key: string) {
      return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
    },
  };
  const call = { method: "GET" as const, path: "/api/me/workspace-memberships" };
  const cases: [string, () => Promise<Response>, number][] = [
    ["5xx", () => Promise.resolve(new Response(JSON.stringify({ title: "boom" }), { status: 500 })), 500],
    ["503", () => Promise.resolve(new Response(null, { status: 503 })), 503],
    ["200 non-JSON", () => Promise.resolve(new Response("<html>bad gateway</html>", { status: 200 })), 200],
    ["502 non-JSON", () => Promise.resolve(new Response("<html>bad gateway</html>", { status: 502 })), 502],
    ["non-link 401", () => Promise.resolve(new Response(null, { status: 401 })), 401],
    ["403", () => Promise.resolve(new Response(null, { status: 403 })), 403],
    ["404", () => Promise.resolve(new Response(null, { status: 404 })), 404],
    ["other non-2xx", () => Promise.resolve(new Response(JSON.stringify({}), { status: 302 })), 302],
  ];
  for (const [name, respond, status] of cases) {
    const result = await createControlFetch(env, respond)(call, "hub-token");
    assertEquals(result.ok, false, name);
    assertEquals(result.ok === false ? result.status : undefined, status, name);
  }

  // No response at all: the status stays absent so the Hub log says "none".
  const timeout = await createControlFetch(env, () => Promise.reject(new DOMException("aborted", "AbortError")))(
    call,
    "hub-token",
  );
  assertEquals(timeout, { ok: false, kind: "updating" });
  const noBase = await createControlFetch({ get: () => undefined }, () => {
    throw new Error("should not fetch");
  })(call, "hub-token");
  assertEquals(noBase, { ok: false, kind: "updating" });
});

const OVERVIEW_ID = "11111111-1111-4111-8111-111111111111";
const OPERATION_ID = "22222222-2222-4222-8222-222222222222";

Deno.test("normalizeEngineOverview allowlists overview fields and drops extras", () => {
  const engine = normalizeEngineOverview({
    summary: {
      instanceId: OVERVIEW_ID,
      name: "Prod",
      slug: "prod",
      observedLifecycle: "RecoveryRequired",
      unavailableReason: "Control wrote this sentence.",
      unavailableReasonCode: "provider-timeout",
      secretNote: "drop-me",
    },
    health: { status: "Unknown" },
    activeOperation: {
      id: OPERATION_ID,
      action: "Restart",
      state: "RecoveryRequired",
      acceptedAt: "2026-10-31T00:00:00.000Z",
      startedAt: "2026-10-31T00:01:00.000Z",
      requiresHumanAt: null,
      progress: {
        phase: "FoundationReady",
        attemptedStep: "Workload",
        attemptNumber: 2,
        attemptStartedAt: "2026-10-31T00:01:00.000Z",
        providerDump: "drop-me",
      },
      leaked: "drop-me",
    },
    lastOperation: {
      action: "Create",
      state: "Succeeded",
      completedAt: "2026-10-20T00:00:00.000Z",
      failureCode: null,
      leaked: "drop-me",
    },
  });
  assertEquals(engine?.unavailableReason, "Control wrote this sentence.");
  assertEquals(engine?.unavailableReasonCode, "provider-timeout");
  assertEquals(engine?.activeOperation?.action, "Restart");
  assertEquals(engine?.activeOperation?.state, "RecoveryRequired");
  assertEquals(engine?.activeOperation?.progress?.phase, "FoundationReady");
  assertEquals(engine?.activeOperation?.progress?.attemptNumber, 2);
  assertEquals(engine?.lastOperation?.action, "Create");
  assertEquals(JSON.stringify(engine).includes("drop-me"), false);
  assertEquals(JSON.stringify(engine).includes("secretNote"), false);
  assertEquals(JSON.stringify(engine).includes("providerDump"), false);
});

Deno.test("normalizeEngineOverview treats missing allowlisted fields as null", () => {
  const engine = normalizeEngineOverview({
    summary: {
      instanceId: OVERVIEW_ID,
      name: "Prod",
      slug: "prod",
      observedLifecycle: "Ready",
    },
    health: { status: "Healthy" },
  });
  assertEquals(engine?.unavailableReason, null);
  assertEquals(engine?.unavailableReasonCode, null);
  assertEquals(engine?.activeOperation, null);
  assertEquals(engine?.lastOperation, null);
});

Deno.test("normalizeProvisioningProgress carries attempt fields and drops extras", () => {
  const progress = normalizeProvisioningProgress({
    state: "active",
    currentStage: "runtime-deployment",
    phase: "FoundationReady",
    attemptedStep: "Workload",
    attemptNumber: 2,
    attemptStartedAt: "2026-10-31T00:00:00.000Z",
    startedAt: "2026-10-27T00:00:00.000Z",
    lastUpdatedAt: "2026-10-31T00:00:00.000Z",
    completedAt: null,
    diagnosticCode: null,
    stages: [{ code: "runtime-deployment", status: "current" }],
    activity: [{ sequence: 4, messageCode: "runtime.deploying", leaked: "drop-me" }],
    leaked: "drop-me",
  });
  assertEquals(progress?.attemptNumber, 2);
  assertEquals(progress?.phase, "FoundationReady");
  assertEquals(progress?.attemptedStep, "Workload");
  assertEquals(progress?.activity?.[0]?.messageCode, "runtime.deploying");
  assertEquals(JSON.stringify(progress).includes("drop-me"), false);
});


Deno.test("normalizeProvisioningProgress passes a #1011 reasonCode through", () => {
  for (const code of [
    "provisioning.timeout.foundation",
    "provisioning.timeout.workload",
    "provisioning.timeout.health",
    "provisioning.health.crash-loop",
    "provisioning.something-new",
  ]) {
    const progress = normalizeProvisioningProgress({
      state: "failed",
      currentStage: "health-verification",
      stages: [],
      reasonCode: code,
    });
    assertEquals(progress?.reasonCode, code);
  }
});

Deno.test("normalizeProvisioningProgress omits a missing or unsafe reasonCode", () => {
  const legacy = normalizeProvisioningProgress({ state: "failed", currentStage: null, stages: [] });
  assertEquals(legacy !== null, true);
  assertEquals("reasonCode" in legacy!, false);
  for (const reasonCode of [null, "", 42, "Exit code 139 on replica abc", "x".repeat(101), "/subscriptions/abc"]) {
    const progress = normalizeProvisioningProgress({ state: "failed", stages: [], reasonCode });
    assertEquals(progress !== null, true);
    assertEquals("reasonCode" in progress!, false);
  }
});

Deno.test("normalizeEngineOverview passes #1011 operation reason codes and keeps them optional", () => {
  const engine = normalizeEngineOverview({
    summary: { instanceId: OVERVIEW_ID, name: "Prod", slug: "prod", observedLifecycle: "Failed" },
    health: { status: "Unknown" },
    activeOperation: {
      id: OPERATION_ID,
      action: "Create",
      state: "Running",
      progress: { attemptNumber: 2, reasonCode: "provisioning.timeout.workload" },
    },
    lastOperation: {
      action: "Create",
      state: "Failed",
      completedAt: "2026-11-26T10:30:00.000Z",
      failureCode: "instance.failed",
      reasonCode: "provisioning.health.crash-loop",
    },
  });
  assertEquals(engine?.activeOperation?.progress?.reasonCode, "provisioning.timeout.workload");
  assertEquals(engine?.lastOperation?.reasonCode, "provisioning.health.crash-loop");

  const legacy = normalizeEngineOverview({
    summary: { instanceId: OVERVIEW_ID, name: "Prod", slug: "prod", observedLifecycle: "Failed" },
    health: { status: "Unknown" },
    activeOperation: { id: OPERATION_ID, action: "Create", state: "Running", progress: { attemptNumber: 1 } },
    lastOperation: { action: "Create", state: "Failed", completedAt: null, failureCode: null },
  });
  assertEquals("reasonCode" in legacy!.activeOperation!.progress!, false);
  assertEquals("reasonCode" in legacy!.lastOperation!, false);
});


Deno.test("normalizeEngineSummary passes lastOperation through when Control sends it on a list item", () => {
  const listed = normalizeEngineSummary({
    instanceId: OVERVIEW_ID,
    name: "Prod",
    slug: "prod",
    observedLifecycle: "Failed",
    lastOperation: {
      action: "Create",
      state: "Failed",
      completedAt: "2026-11-27T13:00:00.000Z",
      failureCode: null,
    },
  });
  assertEquals(listed?.status, "Failed");
  assertEquals(listed?.lastOperation?.action, "Create");
  assertEquals(listed?.lastOperation?.state, "Failed");

  const bare = normalizeEngineSummary({
    instanceId: OVERVIEW_ID,
    name: "Prod",
    slug: "prod",
    observedLifecycle: "Ready",
  });
  assertEquals("lastOperation" in bare!, false);

  const engines = normalizeEngines({
    items: [{
      instanceId: OVERVIEW_ID,
      name: "Prod",
      slug: "prod",
      observedLifecycle: "Failed",
      lastOperation: { action: "Retry", state: "Failed", completedAt: null, failureCode: null },
    }],
  });
  assertEquals(engines?.[0]?.lastOperation?.action, "Retry");
});

const CONFIRMATION_ID = "66666666-6666-6666-6666-666666666666";
const LEGACY_CONFIRMATION_ID = "77777777-7777-7777-7777-777777777777";
const CONTROL_BILLING_NOTICE = {
  code: "engine-deletion-leaves-subscription-active",
  message:
    "Deleting a managed engine does not cancel the Hosted subscription. Billing continues until the customer cancels it in the subscription portal.",
};

Deno.test("normalizeDeleteConfirmation reads confirmationId and falls back to id", () => {
  assertEquals(
    normalizeDeleteConfirmation({
      confirmationId: CONFIRMATION_ID,
      expiresAt: "2026-10-15T01:00:00Z",
      billingNotice: CONTROL_BILLING_NOTICE,
    }),
    {
      id: CONFIRMATION_ID,
      expiresAt: "2026-10-15T01:00:00Z",
      billingNotice: CONTROL_BILLING_NOTICE,
    },
  );

  assertEquals(
    normalizeDeleteConfirmation({
      id: CONFIRMATION_ID,
      expiresAt: "2026-10-15T01:00:00Z",
      billingNotice: null,
    }),
    {
      id: CONFIRMATION_ID,
      expiresAt: "2026-10-15T01:00:00Z",
      billingNotice: null,
    },
  );

  assertEquals(
    normalizeDeleteConfirmation({
      confirmationId: CONFIRMATION_ID,
      id: LEGACY_CONFIRMATION_ID,
      expiresAt: "2026-10-15T01:00:00Z",
      billingNotice: CONTROL_BILLING_NOTICE,
    })?.id,
    CONFIRMATION_ID,
  );

  assertEquals(normalizeDeleteConfirmation({ expiresAt: "2026-10-15T01:00:00Z" }), null);
});

Deno.test("createControlFetch keeps the Control status and logs only status and problem code", async () => {
  const lines: string[] = [];
  const original = console.info;
  console.info = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  let result;
  try {
    const env = {
      get(key: string) {
        return key === "ELSA_CONTROL_API_BASE_URL" ? "https://control.example.test" : undefined;
      },
    };
    result = await createControlFetch(env, async () =>
      new Response(
        JSON.stringify({
          title: "The delete confirmation is invalid or unavailable.",
          status: 409,
          code: "instance.delete-confirmation-invalid",
          detail: "user@example.com",
        }),
        { status: 409, headers: { "Content-Type": "application/problem+json" } },
      ))(
      { method: "POST", path: "/api/workspaces/w/instances/e/delete", action: "deleteEngine" },
      "hub-session",
    );
  } finally {
    console.info = original;
  }
  assertEquals(result, {
    ok: false,
    kind: "invalid",
    code: "instance.delete-confirmation-invalid",
    status: 409,
  });
  assertEquals(
    lines.includes("control_status=409 action=deleteEngine problem_code=instance.delete-confirmation-invalid"),
    true,
  );
  const output = lines.join("\n");
  assertFalse(output.includes("hub-session"));
  assertFalse(output.includes("user@example.com"));
});
