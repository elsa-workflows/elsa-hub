-- Regression tests run in a subtransaction; the temporary metadata is always rolled back.
DO $$
DECLARE
  fixture public.workspace_files%ROWTYPE;
  test_id uuid := gen_random_uuid();
  field_name text;
BEGIN
  SELECT * INTO fixture FROM public.workspace_files LIMIT 1;
  IF fixture.id IS NULL THEN
    RAISE EXCEPTION 'These tests require an existing workspace file fixture';
  END IF;
  BEGIN
    INSERT INTO public.workspace_files (id, workspace_id, storage_path, file_name, mime_type, size_bytes, uploaded_by)
    VALUES (test_id, fixture.workspace_id, fixture.workspace_id::text || '/security-regression-' || test_id::text,
      'regression.txt', 'text/plain', 1, fixture.uploaded_by);

    UPDATE public.workspace_files SET description = 'Allowed metadata edit' WHERE id = test_id;
    IF NOT EXISTS (SELECT 1 FROM public.workspace_files WHERE id = test_id AND description = 'Allowed metadata edit') THEN
      RAISE EXCEPTION 'Expected description edits to remain allowed';
    END IF;

    BEGIN
      UPDATE public.workspace_files SET storage_path = fixture.workspace_id::text || '/replacement.txt' WHERE id = test_id;
      RAISE EXCEPTION 'Storage location was mutable';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    FOREACH field_name IN ARRAY ARRAY['id', 'workspace_id', 'uploaded_by'] LOOP
      BEGIN
        EXECUTE format('UPDATE public.workspace_files SET %I = gen_random_uuid() WHERE id = $1', field_name) USING test_id;
        RAISE EXCEPTION 'File identity field % was mutable', field_name;
      EXCEPTION WHEN check_violation THEN NULL;
      END;
    END LOOP;

    BEGIN
      INSERT INTO public.workspace_files (workspace_id, storage_path, file_name, mime_type, size_bytes, uploaded_by)
      VALUES (fixture.workspace_id, gen_random_uuid()::text || '/secret.txt', 'bad.txt', 'text/plain', 1, fixture.uploaded_by);
      RAISE EXCEPTION 'Cross-workspace insertion was allowed';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    BEGIN
      UPDATE public.workspace_files SET session_id = gen_random_uuid() WHERE id = test_id;
      RAISE EXCEPTION 'Unbound session reference was allowed';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    RAISE EXCEPTION USING ERRCODE = 'ZX001', MESSAGE = 'Roll back successful regression fixtures';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM public.workspace_files WHERE id = test_id) THEN
    RAISE EXCEPTION 'Regression fixture was not rolled back';
  END IF;
END;
$$;