import { assertEquals, assertRejects } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { downloadWorkspaceFile, isWorkspaceFilePath } from "./workspace-file-access.ts";

const workspace = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const file = { workspace_id: workspace, storage_path: `${workspace}/transcript.txt` };

Deno.test("workspace downloads reject another workspace before reading storage", async () => {
  let reads = 0;
  const client = { storage: { from: () => ({ download: async () => { reads++; return { data: new Blob(), error: null }; } }) } };
  await assertRejects(() => downloadWorkspaceFile(client, { ...file, storage_path: `${other}/secret.txt` }, workspace));
  await assertRejects(() => downloadWorkspaceFile(client, { ...file, workspace_id: other }, workspace));
  assertEquals(reads, 0);
});

Deno.test("workspace paths reject traversal and encoded separators", () => {
  for (const suffix of ["../secret.txt", "./secret.txt", "%2e%2e/secret.txt", "folder\\secret.txt", "/secret.txt", ""]) {
    assertEquals(isWorkspaceFilePath({ ...file, storage_path: `${workspace}/${suffix}` }, workspace), false);
  }
});

Deno.test("authorized workspace files use caller storage permissions", async () => {
  const calls: string[] = [];
  const client = { storage: { from: (bucket: string) => ({ download: async (path: string) => {
    calls.push(bucket, path); return { data: new Blob(["meeting notes"]), error: null };
  } }) } };
  assertEquals(await (await downloadWorkspaceFile(client, file, workspace)).text(), "meeting notes");
  assertEquals(calls, ["engagement-files", `${workspace}/transcript.txt`]);
});

Deno.test("storage denial cannot fall back to a privileged download", async () => {
  const client = { storage: { from: () => ({ download: async () => ({ data: null, error: new Error("denied") }) }) } };
  await assertRejects(() => downloadWorkspaceFile(client, file, workspace), Error, "no storage access");
});