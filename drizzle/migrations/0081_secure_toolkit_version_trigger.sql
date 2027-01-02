CREATE OR REPLACE FUNCTION public.validate_toolkit_current_version()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF NEW.current_version_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.toolkit_versions v
    WHERE v.id = NEW.current_version_id
      AND v.toolkit_id = NEW.id
  ) THEN
    RAISE EXCEPTION 'Current version must belong to the toolkit';
  END IF;
  RETURN NEW;
END;
$function$;