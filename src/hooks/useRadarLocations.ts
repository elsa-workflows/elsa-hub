import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { radarRpc } from "@/lib/radarAdoption";
import {
  RADAR_PUBLIC_STATUS,
  toPublicRadarLocations,
  type RadarLocationRow,
} from "@/lib/radarLocations";

export type { RadarLocationRow } from "@/lib/radarLocations";
export { rowToLocation } from "@/lib/radarLocations";

export const RADAR_LOCATIONS_KEY = ["radar-locations"] as const;
export const RADAR_SAFE_COLUMNS = "id,latitude,longitude,city,country,region,anonymous,weight,company_name,company_logo_url,website_url,industry,description,using_since,sort_order,status";

export function useRadarLocations() {
  return useQuery({
    queryKey: RADAR_LOCATIONS_KEY,
    queryFn: async () => {
      try {
        return toPublicRadarLocations(await radarRpc<RadarLocationRow[]>("radar_public_locations"));
      } catch (error) {
        // Preserve the existing map if the RPC is unavailable; never fetch contacts/tokens.
        if (!(error instanceof Error) || !error.message.includes("temporarily unavailable")) throw error;
      }
      const { data, error } = await supabase
        .from("radar_locations")
        .select(RADAR_SAFE_COLUMNS)
        .eq("status", RADAR_PUBLIC_STATUS)
        .order("sort_order", { ascending: true })
        .order("country", { ascending: true })
        .limit(2000);

      if (error) {
        console.warn("Radar locations query failed; showing no public entries", error);
        return [];
      }

      return toPublicRadarLocations((data ?? []) as unknown as RadarLocationRow[]);
    },
    placeholderData: (previousData) => previousData ?? [],
    staleTime: 60_000,
  });
}

export function useRadarLocationsAdmin() {
  return useQuery({
    queryKey: [...RADAR_LOCATIONS_KEY, "admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("radar_locations")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("country", { ascending: true });
      if (error) throw error;
      return data as unknown as RadarLocationRow[];
    },
    staleTime: 10_000,
  });
}
