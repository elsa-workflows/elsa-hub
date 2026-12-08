CREATE OR REPLACE FUNCTION public.validate_workspace_file_reference()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (
    NEW.id IS DISTINCT FROM OLD.id OR
    NEW.workspace_id IS DISTINCT FROM OLD.workspace_id OR
    NEW.storage_path IS DISTINCT FROM OLD.storage_path OR
    NEW.uploaded_by IS DISTINCT FROM OLD.uploaded_by
  ) THEN
    RAISE EXCEPTION 'File location and ownership cannot be changed' USING ERRCODE = '23514';
  END IF;
  IF split_part(NEW.storage_path, '/', 1) IS DISTINCT FROM NEW.workspace_id::text
     OR position('/' in NEW.storage_path) = 0
     OR NEW.storage_path ~ '(^|/)[.]{1,2}(/|$)'
     OR position(chr(92) in NEW.storage_path) > 0
     OR NEW.storage_path ~ '(^/|/$|//|%)' THEN
    RAISE EXCEPTION 'File location must be inside its workspace' USING ERRCODE = '23514';
  END IF;
  IF NEW.session_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.workspace_sessions s
    WHERE s.id = NEW.session_id AND s.workspace_id = NEW.workspace_id
  ) THEN
    RAISE EXCEPTION 'File session must belong to the same workspace' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_workspace_file_reference() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_workspace_file_reference
BEFORE INSERT OR UPDATE ON public.workspace_files
FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_file_reference();