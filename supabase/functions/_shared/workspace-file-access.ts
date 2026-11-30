export interface WorkspaceFileReference {
  workspace_id: string;
  storage_path: string;
}

interface StorageReader {
  storage: {
    from(bucket: string): {
      download(path: string): Promise<{ data: Blob | null; error: unknown }>;
    };
  };
}

export function isWorkspaceFilePath(file: WorkspaceFileReference, workspaceId: string): boolean {
  const parts = file.storage_path.split("/");
  return file.workspace_id === workspaceId && parts[0] === workspaceId && parts.length > 1
    && parts.every((part) => part !== "" && part !== "." && part !== "..")
    && !/[\\%]/.test(file.storage_path);
}

/** Downloads must use the caller's client so Storage applies its own access rules. */
export async function downloadWorkspaceFile(
  userClient: StorageReader,
  file: WorkspaceFileReference,
  workspaceId: string,
): Promise<Blob> {
  if (!isWorkspaceFilePath(file, workspaceId)) throw new Error("File is outside the authorized workspace");
  const { data, error } = await userClient.storage.from("engagement-files").download(file.storage_path);
  if (error || !data) throw new Error("File not found or no storage access");
  return data;
}