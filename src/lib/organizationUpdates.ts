import { supabase } from "@/integrations/supabase/client";
import { normalizeOrganizationName } from "./organizationName";

export async function renameOrganization(organizationId: string, name: string) {
  const normalizedName = normalizeOrganizationName(name);
  // The existing organizations UPDATE policy verifies owner/admin membership
  // for this UUID. Require a returned row: an RLS-filtered update is not success.
  const { data, error } = await supabase
    .from("organizations")
    .update({ name: normalizedName })
    .eq("id", organizationId)
    .select("id, name, slug")
    .single();
  if (error) throw error;
  if (!data) throw new Error("Organization could not be updated. Check your permissions.");
  return data;
}