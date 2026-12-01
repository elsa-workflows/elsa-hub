CREATE OR REPLACE FUNCTION public.admin_rename_organization(p_org_id uuid, p_name text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_name text := btrim(coalesce(p_name, '')); v_old text;
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501'; END IF;
  IF v_name = '' THEN RAISE EXCEPTION 'Organization name cannot be blank.' USING ERRCODE = '22023'; END IF;
  SELECT name INTO v_old FROM organizations WHERE id = p_org_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Organization not found' USING ERRCODE = 'P0002'; END IF;
  UPDATE organizations SET name = v_name WHERE id = p_org_id;
  INSERT INTO audit_events (organization_id, actor_type, actor_user_id, entity_type, entity_id, action, before_json, after_json)
  VALUES (p_org_id, 'user', auth.uid(), 'organization', p_org_id, 'renamed', jsonb_build_object('name', v_old), jsonb_build_object('name', v_name));
  RETURN v_name;
END $$;
REVOKE ALL ON FUNCTION public.admin_rename_organization(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_rename_organization(uuid, text) TO authenticated, service_role;

UPDATE public.organizations SET name = 'Mettler Toledo SWDC-CH'
WHERE id = 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1'::uuid AND name = 'Mettler Toldeo SWDC-CH';