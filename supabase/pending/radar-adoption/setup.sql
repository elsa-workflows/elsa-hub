-- STAGED ONLY: apply through the authorized migration workflow, never automatically.
CREATE TABLE public.radar_adoption_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL,
  industry text NOT NULL DEFAULT '', use_case text NOT NULL DEFAULT '',
  elsa_version text NOT NULL DEFAULT '', deployment_model text NOT NULL DEFAULT 'other_unknown',
  production_status text NOT NULL DEFAULT 'unknown', scale text NOT NULL DEFAULT '',
  duration text NOT NULL DEFAULT '', story text NOT NULL DEFAULT '',
  consent_public boolean NOT NULL DEFAULT false, consent_aggregate boolean NOT NULL DEFAULT false,
  consent_reference boolean NOT NULL DEFAULT false, consent_case_study boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending', reviewed_at timestamptz, reviewed_by uuid,
  public_organization_name text,
  updated_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.radar_adoption_stories FROM anon, authenticated;
GRANT SELECT ON public.radar_adoption_stories TO authenticated;
GRANT ALL ON public.radar_adoption_stories TO service_role;
ALTER TABLE public.radar_adoption_stories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Organization managers and moderators read private stories" ON public.radar_adoption_stories
FOR SELECT TO authenticated USING (public.is_org_admin(organization_id) OR public.is_platform_admin());

CREATE TABLE public.radar_reference_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), requester_id uuid NOT NULL,
  industry text NOT NULL DEFAULT '', deployment_model text NOT NULL DEFAULT 'other_unknown',
  production_status text NOT NULL DEFAULT 'unknown', message text NOT NULL,
  status text NOT NULL DEFAULT 'pending', created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.radar_reference_requests FROM anon, authenticated;
GRANT SELECT ON public.radar_reference_requests TO authenticated;
GRANT ALL ON public.radar_reference_requests TO service_role;
ALTER TABLE public.radar_reference_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Requesters and moderators read reference requests" ON public.radar_reference_requests
FOR SELECT TO authenticated USING (requester_id = auth.uid() OR public.is_platform_admin());

CREATE FUNCTION public.radar_trim(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$ SELECT regexp_replace(p,'^[[:space:]]+|[[:space:]]+$','','g') $$;
REVOKE ALL ON FUNCTION public.radar_trim(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.radar_trim(text) TO service_role;

CREATE FUNCTION public.radar_validate_input(p jsonb, is_request boolean DEFAULT false) RETURNS void
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE k text; v text; max_len int;
BEGIN
  IF p IS NULL OR jsonb_typeof(p) <> 'object' THEN RAISE EXCEPTION 'Invalid submission'; END IF;
  FOR k IN SELECT jsonb_object_keys(p) LOOP
    IF NOT k = ANY(CASE WHEN is_request THEN ARRAY['industry','deployment_model','production_status','message','consent_contact'] ELSE
      ARRAY['organization_id','industry','use_case','elsa_version','deployment_model','production_status','scale','duration','story','consent_public','consent_aggregate','consent_reference','consent_case_study'] END)
    THEN RAISE EXCEPTION 'Unexpected field'; END IF;
    IF k LIKE 'consent_%' THEN
      IF jsonb_typeof(p->k) <> 'boolean' THEN RAISE EXCEPTION 'Consent must be explicit'; END IF;
    ELSE
      IF jsonb_typeof(p->k) <> 'string' THEN RAISE EXCEPTION 'Invalid field type'; END IF;
      v := public.radar_trim(p->>k);
      max_len := CASE k WHEN 'story' THEN 2000 WHEN 'message' THEN 1000 WHEN 'use_case' THEN 300 WHEN 'industry' THEN 80 WHEN 'elsa_version' THEN 32 ELSE 120 END;
      IF length(v) > max_len THEN RAISE EXCEPTION 'Field too long: %', k; END IF;
      IF k <> 'organization_id' AND v ~* '(@|https?://|[0-9]{1,3}(\.[0-9]{1,3}){3}|(password|secret|token|connectionstring)[[:space:]]*[:=])'
      THEN RAISE EXCEPTION 'Omit contact details, secrets, URLs and infrastructure identifiers'; END IF;
    END IF;
  END LOOP;
  IF coalesce(p->>'deployment_model','other_unknown') NOT IN ('on_premises','private_cloud','public_cloud','hybrid','other_unknown') THEN RAISE EXCEPTION 'Invalid deployment model'; END IF;
  IF coalesce(p->>'production_status','unknown') NOT IN ('production','evaluation','development','unknown') THEN RAISE EXCEPTION 'Invalid production status'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.radar_validate_input(jsonb, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.radar_validate_input(jsonb, boolean) TO service_role;

CREATE FUNCTION public.radar_save_story(p jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE org uuid; result uuid;
BEGIN
  IF auth.uid() IS NULL OR coalesce((auth.jwt()->>'is_anonymous')::boolean,false) THEN RAISE EXCEPTION 'Sign in required' USING ERRCODE='42501'; END IF;
  PERFORM public.radar_validate_input(p);
  org := (p->>'organization_id')::uuid;
  IF org IS NULL OR NOT public.is_org_admin(org) THEN RAISE EXCEPTION 'Organization owner or admin required' USING ERRCODE='42501'; END IF;
  INSERT INTO public.radar_adoption_stories (organization_id, submitted_by, industry, use_case, elsa_version, deployment_model, production_status, scale, duration, story, consent_public, consent_aggregate, consent_reference, consent_case_study)
  VALUES (org, auth.uid(), public.radar_trim(coalesce(p->>'industry','')), public.radar_trim(coalesce(p->>'use_case','')), public.radar_trim(coalesce(p->>'elsa_version','')), coalesce(p->>'deployment_model','other_unknown'), coalesce(p->>'production_status','unknown'), public.radar_trim(coalesce(p->>'scale','')), public.radar_trim(coalesce(p->>'duration','')), public.radar_trim(coalesce(p->>'story','')), coalesce((p->>'consent_public')::boolean,false), coalesce((p->>'consent_aggregate')::boolean,false), coalesce((p->>'consent_reference')::boolean,false), coalesce((p->>'consent_case_study')::boolean,false))
  ON CONFLICT (organization_id) DO UPDATE SET submitted_by=auth.uid(), industry=EXCLUDED.industry, use_case=EXCLUDED.use_case, elsa_version=EXCLUDED.elsa_version, deployment_model=EXCLUDED.deployment_model, production_status=EXCLUDED.production_status, scale=EXCLUDED.scale, duration=EXCLUDED.duration, story=EXCLUDED.story, consent_public=EXCLUDED.consent_public, consent_aggregate=EXCLUDED.consent_aggregate, consent_reference=EXCLUDED.consent_reference, consent_case_study=EXCLUDED.consent_case_study, status='pending', reviewed_at=NULL, reviewed_by=NULL, updated_at=now()
  RETURNING id INTO result;
  RETURN result;
END $$;

CREATE FUNCTION public.radar_withdraw_story(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.radar_adoption_stories SET consent_public=false, consent_aggregate=false, consent_reference=false, consent_case_study=false, status='withdrawn', reviewed_at=NULL, reviewed_by=NULL, updated_at=now()
  WHERE id=p_id AND auth.uid() IS NOT NULL AND public.is_org_admin(organization_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Organization owner or admin required' USING ERRCODE='42501'; END IF;
END $$;

CREATE FUNCTION public.radar_review_story(p_id uuid, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE org_name text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Moderator required' USING ERRCODE='42501'; END IF;
  IF p_status NOT IN ('approved','rejected') OR p_status IS NULL THEN RAISE EXCEPTION 'Invalid review'; END IF;
  SELECT o.name INTO org_name FROM public.organizations o JOIN public.radar_adoption_stories s ON s.organization_id=o.id WHERE s.id=p_id;
  IF p_status='approved' AND (length(org_name)>160 OR org_name ~* '(@|https?://|[0-9]{1,3}(\.[0-9]{1,3}){3}|(password|secret|token|connectionstring)[[:space:]]*[:=])') THEN RAISE EXCEPTION 'Organization name is not suitable for publication'; END IF;
  UPDATE public.radar_adoption_stories SET status=p_status, public_organization_name=org_name, reviewed_at=now(), reviewed_by=auth.uid()
  WHERE id=p_id AND status <> 'withdrawn';
  IF NOT FOUND THEN RAISE EXCEPTION 'Submission unavailable'; END IF;
END $$;

CREATE FUNCTION public.radar_public_stories() RETURNS TABLE(id uuid, organization_name text, industry text, use_case text, elsa_version text, deployment_model text, production_status text, scale text, duration text, story text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.id, s.public_organization_name, s.industry, s.use_case, s.elsa_version, s.deployment_model, s.production_status, s.scale, s.duration, s.story
  FROM public.radar_adoption_stories s
  WHERE s.consent_public AND s.status='approved' AND s.reviewed_at IS NOT NULL
  ORDER BY s.created_at DESC;
$$;
CREATE FUNCTION public.radar_aggregate_count() RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE WHEN count(*) >= 5 THEN count(*) ELSE NULL END
  FROM public.radar_adoption_stories WHERE consent_aggregate AND status='approved' AND reviewed_at IS NOT NULL;
$$;

CREATE FUNCTION public.radar_request_reference(p jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE result uuid;
BEGIN
  IF auth.uid() IS NULL OR coalesce((auth.jwt()->>'is_anonymous')::boolean,false) THEN RAISE EXCEPTION 'Sign in required' USING ERRCODE='42501'; END IF;
  PERFORM public.radar_validate_input(p,true);
  IF coalesce((p->>'consent_contact')::boolean,false) <> true THEN RAISE EXCEPTION 'Private reply consent required'; END IF;
  IF length(public.radar_trim(coalesce(p->>'message',''))) < 10 THEN RAISE EXCEPTION 'Describe your reference request (10+ characters)'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  IF (SELECT count(*) FROM public.radar_reference_requests WHERE requester_id=auth.uid() AND created_at > now()-interval '1 day') >= 3 THEN RAISE EXCEPTION 'Please wait before requesting more references'; END IF;
  INSERT INTO public.radar_reference_requests(requester_id,industry,deployment_model,production_status,message)
  VALUES(auth.uid(),public.radar_trim(coalesce(p->>'industry','')),coalesce(p->>'deployment_model','other_unknown'),coalesce(p->>'production_status','unknown'),public.radar_trim(p->>'message')) RETURNING id INTO result;
  RETURN result;
END $$;
CREATE FUNCTION public.radar_close_reference(p_id uuid, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Moderator required' USING ERRCODE='42501'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('reviewed','closed') THEN RAISE EXCEPTION 'Invalid request status'; END IF;
  UPDATE public.radar_reference_requests SET status=p_status WHERE id=p_id AND status <> 'withdrawn';
  IF NOT FOUND THEN RAISE EXCEPTION 'Request unavailable'; END IF;
END $$;
CREATE FUNCTION public.radar_withdraw_reference(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.radar_reference_requests SET status='withdrawn' WHERE id=p_id AND requester_id=auth.uid() AND auth.uid() IS NOT NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Request unavailable' USING ERRCODE='42501'; END IF;
END $$;
-- This projection is only for moderators, never requesters or public visitors.
CREATE FUNCTION public.is_org_admin_for_radar_contact(p_org uuid,p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id=p_org AND user_id=p_user AND role IN ('owner','admin'));
$$;
REVOKE ALL ON FUNCTION public.is_org_admin_for_radar_contact(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_org_admin_for_radar_contact(uuid,uuid) TO service_role;
CREATE FUNCTION public.radar_moderator_contacts() RETURNS TABLE(story_id uuid, organization_name text, contact_email text, reference_calls boolean, case_studies boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Moderator required' USING ERRCODE='42501'; END IF;
  RETURN QUERY SELECT s.id,o.name,u.email::text,s.consent_reference,s.consent_case_study
  FROM public.radar_adoption_stories s JOIN public.organizations o ON o.id=s.organization_id JOIN auth.users u ON u.id=s.submitted_by
  WHERE s.status='approved' AND (s.consent_reference OR s.consent_case_study)
  AND public.is_org_admin_for_radar_contact(s.organization_id,s.submitted_by);
END $$;

CREATE FUNCTION public.radar_requester_contact(p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE result text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Moderator required' USING ERRCODE='42501'; END IF;
  SELECT u.email INTO result FROM public.radar_reference_requests r JOIN auth.users u ON u.id=r.requester_id WHERE r.id=p_id AND r.status <> 'withdrawn';
  RETURN result;
END $$;

CREATE FUNCTION public.radar_admin_story_names() RETURNS TABLE(organization_id uuid, organization_name text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Moderator required' USING ERRCODE='42501'; END IF;
  RETURN QUERY SELECT o.id,o.name FROM public.organizations o JOIN public.radar_adoption_stories s ON s.organization_id=o.id;
END $$;

-- Protect legacy verification tokens and contacts as well as the new submissions.
DROP POLICY IF EXISTS "Public can view approved radar locations" ON public.radar_locations;
REVOKE SELECT ON public.radar_locations FROM anon;
CREATE FUNCTION public.radar_public_locations() RETURNS TABLE(id uuid, latitude numeric, longitude numeric, city text, country text, region public.radar_region, anonymous boolean, weight numeric, company_name text, company_logo_url text, website_url text, industry text, description text, using_since integer, sort_order integer, status text, has_submission boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT r.id,r.latitude,r.longitude,r.city,r.country,r.region,r.anonymous,r.weight,
 CASE WHEN NOT r.anonymous THEN r.company_name END,
 CASE WHEN NOT r.anonymous THEN r.company_logo_url END,
 CASE WHEN NOT r.anonymous THEN r.website_url END,
 CASE WHEN NOT r.anonymous THEN r.industry END,
 CASE WHEN NOT r.anonymous THEN r.description END,
 CASE WHEN NOT r.anonymous THEN r.using_since END,r.sort_order,r.status,
 (r.submitted_at IS NOT NULL OR r.submitted_by IS NOT NULL OR r.submitted_contact_email IS NOT NULL)
 FROM public.radar_locations r WHERE r.status='approved'
 AND coalesce(r.city,'') !~* '(ahornweg|,)'
 AND NOT (coalesce(r.city,'') ~ '[0-9]' AND coalesce(r.city,'') ~* '(weg|straße|strasse|str\.?|street|avenue|ave\.?|road|rd\.?|lane|ln\.?|drive|dr\.?|boulevard|blvd\.?|platz|laan|gasse|close|court|ct\.?)')
 AND ((r.submitted_at IS NOT NULL OR r.submitted_by IS NOT NULL OR r.submitted_contact_email IS NOT NULL) OR NOT (
 coalesce(r.company_name,'') IN ('Valence Works','North Claims','Halberd Logistics','Kiso Finance','Polar Research','Sable Health')
 OR (coalesce(r.city,''),r.country) IN (('Amsterdam','Netherlands'),('London','United Kingdom'),('New York','United States'),('Tokyo','Japan'),('Stockholm','Sweden'),('Vancouver','Canada'),('Berlin','Germany'),('Paris','France'),('Madrid','Spain'),('Rome','Italy'),('Warsaw','Poland'),('Helsinki','Finland'),('Lisbon','Portugal'),('Zurich','Switzerland'),('Dublin','Ireland'),('Brussels','Belgium'),('Vienna','Austria'),('Prague','Czechia'),('San Francisco','United States'),('Seattle','United States'),('Austin','United States'),('Chicago','United States'),('Boston','United States'),('Toronto','Canada'),('Montreal','Canada'),('Mexico City','Mexico'),('São Paulo','Brazil'),('Buenos Aires','Argentina'),('Bogotá','Colombia'),('Santiago','Chile'),('Singapore','Singapore'),('Bangalore','India'),('Mumbai','India'),('Seoul','South Korea'),('Hong Kong','Hong Kong'),('Shanghai','China'),('Dubai','United Arab Emirates'),('Tel Aviv','Israel'),('Istanbul','Türkiye'),('Cape Town','South Africa'),('Nairobi','Kenya'),('Lagos','Nigeria'),('Cairo','Egypt'),('Sydney','Australia'),('Melbourne','Australia'),('Auckland','New Zealand'))))
 ORDER BY r.sort_order,r.country;
$$;

REVOKE ALL ON FUNCTION public.radar_save_story(jsonb), public.radar_withdraw_story(uuid), public.radar_review_story(uuid,text), public.radar_request_reference(jsonb), public.radar_close_reference(uuid,text), public.radar_moderator_contacts(), public.radar_requester_contact(uuid), public.radar_admin_story_names(), public.radar_withdraw_reference(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.radar_save_story(jsonb), public.radar_withdraw_story(uuid), public.radar_review_story(uuid,text), public.radar_request_reference(jsonb), public.radar_close_reference(uuid,text), public.radar_moderator_contacts(), public.radar_requester_contact(uuid), public.radar_admin_story_names(), public.radar_withdraw_reference(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.radar_public_stories(), public.radar_aggregate_count(), public.radar_public_locations() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.radar_public_stories(), public.radar_aggregate_count(), public.radar_public_locations() TO anon, authenticated, service_role;
