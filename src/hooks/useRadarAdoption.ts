import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { radarRpc, type PrivateStory, type PublicStory, type ReferenceRequest } from "@/lib/radarAdoption";

export const RADAR_ADOPTION_KEY = ["radar-adoption"] as const;
type Tables = { from: (name: string) => { select: (columns: string) => { order: (column: string, options: { ascending: boolean }) => PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }> } } };
export async function radarPrivateRows<T>(table: string): Promise<T[]> {
  const { data, error } = await (supabase as unknown as Tables).from(table).select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.code === "PGRST205" || error.code === "42P01" ? "Story sharing is awaiting setup. Please try again after the preview is enabled." : error.message);
  return data as T[];
}
export function useRadarPublicStories() {
  return useQuery({ queryKey: [...RADAR_ADOPTION_KEY, "public"], queryFn: () => radarRpc<PublicStory[]>("radar_public_stories"), retry: false, staleTime: 0 });
}
export function useRadarPrivateStories(enabled = true) {
  const { user } = useAuth();
  return useQuery({ queryKey: [...RADAR_ADOPTION_KEY, "private", user?.id], queryFn: () => radarPrivateRows<PrivateStory>("radar_adoption_stories"), enabled: !!user && enabled, retry: false });
}
export function useRadarReferences(enabled = true) {
  const { user } = useAuth();
  return useQuery({ queryKey: [...RADAR_ADOPTION_KEY, "requests", user?.id], queryFn: () => radarPrivateRows<ReferenceRequest>("radar_reference_requests"), enabled: !!user && enabled, retry: false });
}