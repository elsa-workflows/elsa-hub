/** Keep organization creation and renaming validation identical. */
export function normalizeOrganizationName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Organization name cannot be blank.");
  return trimmed;
}