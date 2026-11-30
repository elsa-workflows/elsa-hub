import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { normalizeOrganizationName } from "@/lib/organizationName";

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  role: string;
  created_at: string;
}

export function useOrganizations() {
  const { user } = useAuth();
  const userId = user?.id;
  const query = useQuery({
    queryKey: ["organizations", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Organization[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("organization_members")
        .select(`
          role,
          organization:organizations (
            id,
            name,
            slug,
            logo_url,
            created_at
          )
        `)
        .eq("user_id", userId);

      if (error) throw error;

      const orgs = data?.map((item) => ({
        id: item.organization.id,
        name: item.organization.name,
        slug: item.organization.slug,
        logo_url: item.organization.logo_url,
        role: item.role,
        created_at: item.organization.created_at,
      })) || [];

      return orgs;
    },
  });

  const createOrganization = async (name: string, slug: string) => {
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("organizations")
      .insert({ name: normalizeOrganizationName(name), slug })
      .select()
      .single();

    if (error) throw error;

    await query.refetch();
    return data;
  };

  return {
    organizations: userId ? query.data ?? [] : [],
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    createOrganization,
  };
}
