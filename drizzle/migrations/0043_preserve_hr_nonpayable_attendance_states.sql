CREATE OR REPLACE FUNCTION public.guard_attendance_approval() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE privileged boolean := auth.role()='service_role' OR (auth.uid() IS NULL AND coalesce(auth.role(),'') NOT IN ('anon','authenticated')) OR public.is_admin(auth.uid());
BEGIN
 IF privileged THEN
  IF NEW.hr_approved AND (TG_OP='INSERT' OR NOT OLD.hr_approved) THEN
   IF nullif(btrim(NEW.notes),'') IS NULL THEN RAISE EXCEPTION 'Record a reason for HR approval'; END IF;
   NEW.hr_approved_by:=auth.uid(); NEW.hr_approved_at:=clock_timestamp();
  ELSIF NOT NEW.hr_approved THEN NEW.hr_approved_by:=NULL; NEW.hr_approved_at:=NULL;
  ELSE NEW.hr_approved_by:=OLD.hr_approved_by; NEW.hr_approved_at:=OLD.hr_approved_at; END IF;
 ELSE
  IF TG_OP='INSERT' THEN
   IF NEW.hr_approved OR NEW.hr_approved_by IS NOT NULL OR NEW.hr_approved_at IS NOT NULL THEN RAISE EXCEPTION 'Only HR can approve attendance'; END IF;
  ELSIF NEW.hr_approved IS DISTINCT FROM OLD.hr_approved OR NEW.hr_approved_by IS DISTINCT FROM OLD.hr_approved_by OR NEW.hr_approved_at IS DISTINCT FROM OLD.hr_approved_at THEN RAISE EXCEPTION 'Only HR can approve attendance'; END IF;
 END IF;
 IF NEW.check_out IS NULL AND NOT NEW.hr_approved AND NEW.status IN ('present','half_day') THEN NEW.status:='absent'; END IF;
 RETURN NEW;
END $$;