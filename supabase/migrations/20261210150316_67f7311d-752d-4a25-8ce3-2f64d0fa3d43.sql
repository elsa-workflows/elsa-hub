CREATE OR REPLACE FUNCTION public.update_work_log(
  p_work_log_id uuid, p_performed_at timestamptz, p_category work_category, p_description text, p_minutes integer)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _uid uuid := auth.uid();
  _log work_logs%ROWTYPE;
  _delta integer;
  _remaining integer;
  _lot record;
  _c record;
  _take integer;
  _desc text := btrim(coalesce(p_description, ''));
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _log FROM work_logs WHERE id = p_work_log_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Work log not found'; END IF;
  IF NOT (is_provider_admin(_log.service_provider_id)
          OR (is_provider_member(_log.service_provider_id) AND (_log.performed_by = _uid OR _log.created_by = _uid))) THEN
    RAISE EXCEPTION 'You are not allowed to edit this work log';
  END IF;
  IF p_minutes IS NULL OR p_minutes <= 0 OR p_minutes > 24*60 THEN RAISE EXCEPTION 'Minutes must be between 1 and 1440'; END IF;
  IF length(_desc) < 5 OR length(_desc) > 10000 THEN RAISE EXCEPTION 'Description must be between 5 and 10000 characters'; END IF;
  IF p_performed_at IS NULL OR p_performed_at > now() + interval '1 day' THEN RAISE EXCEPTION 'Invalid date'; END IF;

  PERFORM pg_advisory_xact_lock(hashtext(_log.service_provider_id::text || ':' || _log.organization_id::text));
  _delta := p_minutes - _log.minutes_spent;

  IF _delta > 0 THEN
    INSERT INTO credit_ledger_entries (service_provider_id, organization_id, entry_type, minutes_delta, reason_code, notes, related_work_log_id, actor_type, actor_user_id)
    VALUES (_log.service_provider_id, _log.organization_id, 'debit', -_delta, 'usage', 'Work log correction', _log.id, 'user', _uid);
    _remaining := _delta;
    FOR _lot IN SELECT id, minutes_remaining FROM credit_lots
      WHERE service_provider_id = _log.service_provider_id AND organization_id = _log.organization_id
        AND status = 'active' AND minutes_remaining > 0 ORDER BY expires_at ASC FOR UPDATE
    LOOP
      EXIT WHEN _remaining <= 0;
      _take := LEAST(_lot.minutes_remaining, _remaining);
      INSERT INTO lot_consumptions (credit_lot_id, work_log_id, minutes_consumed) VALUES (_lot.id, _log.id, _take);
      UPDATE credit_lots SET minutes_remaining = minutes_remaining - _take,
        status = CASE WHEN minutes_remaining - _take <= 0 THEN 'exhausted'::credit_lot_status ELSE status END
      WHERE id = _lot.id;
      _remaining := _remaining - _take;
    END LOOP;
  ELSIF _delta < 0 THEN
    INSERT INTO credit_ledger_entries (service_provider_id, organization_id, entry_type, minutes_delta, reason_code, notes, related_work_log_id, actor_type, actor_user_id)
    VALUES (_log.service_provider_id, _log.organization_id, 'credit', -_delta, 'adjustment', 'Work log correction', _log.id, 'user', _uid);
    _remaining := -_delta;
    FOR _c IN SELECT lc.id, lc.minutes_consumed, cl.id AS lot_id FROM lot_consumptions lc
      JOIN credit_lots cl ON cl.id = lc.credit_lot_id
      WHERE lc.work_log_id = _log.id AND cl.status IN ('active','exhausted') AND cl.expires_at > now()
      ORDER BY cl.expires_at DESC, lc.created_at DESC FOR UPDATE OF lc, cl
    LOOP
      EXIT WHEN _remaining <= 0;
      _take := LEAST(_c.minutes_consumed, _remaining);
      IF _take = _c.minutes_consumed THEN DELETE FROM lot_consumptions WHERE id = _c.id;
      ELSE UPDATE lot_consumptions SET minutes_consumed = minutes_consumed - _take WHERE id = _c.id; END IF;
      UPDATE credit_lots SET minutes_remaining = minutes_remaining + _take, status = 'active' WHERE id = _c.lot_id;
      _remaining := _remaining - _take;
    END LOOP;
  END IF;

  UPDATE work_logs SET performed_at = p_performed_at, category = p_category, description = _desc, minutes_spent = p_minutes
  WHERE id = _log.id;

  INSERT INTO audit_events (service_provider_id, organization_id, actor_type, actor_user_id, entity_type, entity_id, action, before_json, after_json)
  VALUES (_log.service_provider_id, _log.organization_id, 'user', _uid, 'work_log', _log.id, 'updated',
    jsonb_build_object('performed_at', _log.performed_at, 'category', _log.category, 'minutes_spent', _log.minutes_spent, 'description', _log.description),
    jsonb_build_object('performed_at', p_performed_at, 'category', p_category, 'minutes_spent', p_minutes, 'description', _desc));
  RETURN _log.id;
END; $$;
REVOKE ALL ON FUNCTION public.update_work_log(uuid, timestamptz, work_category, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_work_log(uuid, timestamptz, work_category, text, integer) TO authenticated;