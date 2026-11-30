\set ON_ERROR_STOP on
-- Isolated disposable PostgreSQL database only; never run against the connected project.
DO $$ BEGIN
  IF current_database() <> 'elsa_org_rename_test' THEN
    RAISE EXCEPTION 'This fixture test requires the isolated elsa_org_rename_test database';
  END IF;
END $$;

CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
GRANT USAGE ON SCHEMA public, auth TO authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY, name text NOT NULL, slug text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.organizations TO authenticated;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.organization_members (id uuid PRIMARY KEY, organization_id uuid REFERENCES public.organizations, user_id uuid, role text);
CREATE TABLE public.orders (id uuid PRIMARY KEY, organization_id uuid REFERENCES public.organizations, amount_cents integer);
CREATE TABLE public.org_billing_profiles (id uuid PRIMARY KEY, organization_id uuid REFERENCES public.organizations, company_legal_name text);
CREATE TABLE public.credit_lots (id uuid PRIMARY KEY, organization_id uuid REFERENCES public.organizations, minutes_remaining integer);

-- Exact owner/admin function and UPDATE policy read from the connected database.
CREATE FUNCTION public.is_org_admin(p_org_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS $$
  SELECT EXISTS (SELECT 1 FROM organization_members
    WHERE organization_id = p_org_id AND user_id = auth.uid()
    AND role IN ('admin', 'owner'));
$$;
CREATE POLICY "Org admins can update their organization" ON public.organizations
FOR UPDATE TO authenticated USING (is_org_admin(id)) WITH CHECK (is_org_admin(id));
CREATE FUNCTION public.is_org_member(p_org_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS $$
  SELECT EXISTS (SELECT 1 FROM organization_members
    WHERE organization_id = p_org_id AND user_id = auth.uid());
$$;
CREATE POLICY "Org members can view their organization" ON public.organizations
FOR SELECT TO authenticated USING (is_org_member(id));
GRANT SELECT ON public.organization_members TO authenticated;

INSERT INTO public.organizations (id, name, slug) VALUES
 ('a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', 'Mettler Toldeo SWDC-CH', 'mt-swdc-ch'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Mettler Toldeo SWDC-CH', 'other-org');
INSERT INTO public.organization_members VALUES
 ('11111111-1111-4111-8111-111111111111', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', '11111111-1111-4111-8111-111111111111', 'owner'),
 ('22222222-2222-4222-8222-222222222222', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', '22222222-2222-4222-8222-222222222222', 'admin'),
 ('33333333-3333-4333-8333-333333333333', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', '33333333-3333-4333-8333-333333333333', 'member');
INSERT INTO public.orders VALUES ('44444444-4444-4444-8444-444444444444', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', 10000);
INSERT INTO public.org_billing_profiles VALUES ('55555555-5555-4555-8555-555555555555', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', 'Existing legal name');
INSERT INTO public.credit_lots VALUES ('66666666-6666-4666-8666-666666666666', 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1', 3000);

CREATE FUNCTION related_records() RETURNS jsonb LANGUAGE sql AS $$
  SELECT jsonb_build_object(
    'members', (SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.organization_members t),
    'orders', (SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.orders t),
    'billing', (SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.org_billing_profiles t),
    'credits', (SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.credit_lots t));
$$;
CREATE TEMP TABLE before_correction AS SELECT related_records() AS related,
  (SELECT to_jsonb(o) - 'name' - 'updated_at' FROM public.organizations o WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1') AS identity;

\ir ../../pending/mettler-toledo-name.sql
DO $$ BEGIN
  IF (SELECT name FROM public.organizations WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1') <> 'Mettler Toledo SWDC-CH' THEN
    RAISE EXCEPTION 'Correction failed';
  END IF;
  IF (SELECT name FROM public.organizations WHERE id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb') <> 'Mettler Toldeo SWDC-CH' THEN
    RAISE EXCEPTION 'Wrong organization changed';
  END IF;
  IF related_records() IS DISTINCT FROM (SELECT related FROM before_correction)
    OR (SELECT to_jsonb(o) - 'name' - 'updated_at' FROM public.organizations o WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1') IS DISTINCT FROM (SELECT identity FROM before_correction) THEN
    RAISE EXCEPTION 'Identity, slug or related records changed';
  END IF;
END $$;
CREATE TEMP TABLE after_correction AS SELECT xmin::text AS row_version FROM public.organizations WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1';
\ir ../../pending/mettler-toledo-name.sql
DO $$ BEGIN
  IF (SELECT xmin::text FROM public.organizations WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1') <> (SELECT row_version FROM after_correction) THEN
    RAISE EXCEPTION 'Repeated correction must not update the row';
  END IF;
END $$;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
DO $$ DECLARE n integer; BEGIN
  WITH renamed AS (UPDATE public.organizations SET name='Owner rename' WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1' RETURNING id) SELECT count(*) INTO n FROM renamed;
  IF n <> 1 THEN RAISE EXCEPTION 'Owner cannot rename'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
DO $$ DECLARE n integer; BEGIN
  WITH renamed AS (UPDATE public.organizations SET name='Admin rename' WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1' RETURNING id) SELECT count(*) INTO n FROM renamed;
  IF n <> 1 THEN RAISE EXCEPTION 'Admin cannot rename'; END IF;
  WITH renamed AS (UPDATE public.organizations SET name='Unauthorized' WHERE id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' RETURNING id) SELECT count(*) INTO n FROM renamed;
  IF n <> 0 THEN RAISE EXCEPTION 'Admin renamed an unrelated organization'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
DO $$ DECLARE n integer; BEGIN
  WITH renamed AS (UPDATE public.organizations SET name='Unauthorized' WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1' RETURNING id) SELECT count(*) INTO n FROM renamed;
  IF n <> 0 THEN RAISE EXCEPTION 'Member renamed organization'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub', '', false);
DO $$ DECLARE n integer; BEGIN
  WITH renamed AS (UPDATE public.organizations SET name='Unauthorized' WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1' RETURNING id) SELECT count(*) INTO n FROM renamed;
  IF n <> 0 THEN RAISE EXCEPTION 'Unauthenticated caller renamed organization'; END IF;
END $$;
RESET ROLE;

-- A later legitimate rename must never be overwritten by the correction.
\ir ../../pending/mettler-toledo-name.sql
DO $$ BEGIN
  IF (SELECT name FROM public.organizations WHERE id='a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1') <> 'Admin rename' THEN
    RAISE EXCEPTION 'Correction overwrote a subsequent name';
  END IF;
  IF related_records() IS DISTINCT FROM (SELECT related FROM before_correction) THEN
    RAISE EXCEPTION 'Related records changed during rename';
  END IF;
END $$;
\echo 'PASS: guarded correction, idempotency, preserved UUID/slug/related records, owner/admin renaming, member/unrelated/unauthenticated denial'