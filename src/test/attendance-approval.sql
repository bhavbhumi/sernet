-- Isolated trigger contract checks. No real employee or attendance record is changed.
DO $$
DECLARE
  fixture uuid := gen_random_uuid();
  caller uuid := gen_random_uuid();
  rejected boolean;
  old_claims text := current_setting('request.jwt.claims', true);
  old_role text := current_setting('request.jwt.claim.role', true);
  old_sub text := current_setting('request.jwt.claim.sub', true);
BEGIN
  CREATE TEMP TABLE attendance_approval_fixture (LIKE public.attendance_logs INCLUDING DEFAULTS) ON COMMIT DROP;
  CREATE TRIGGER approval_fixture BEFORE INSERT OR UPDATE ON attendance_approval_fixture
    FOR EACH ROW EXECUTE FUNCTION public.guard_attendance_approval();
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',caller)::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);
  PERFORM set_config('request.jwt.claim.sub', caller::text, true);

  INSERT INTO attendance_approval_fixture(id,employee_id,log_date,status)
    VALUES(fixture,gen_random_uuid(),current_date,'present');
  IF (SELECT status FROM attendance_approval_fixture WHERE id=fixture)<>'absent' THEN
    RAISE EXCEPTION 'Unfinished self check-in earned pay';
  END IF;
  rejected:=false;
  BEGIN
    UPDATE attendance_approval_fixture SET hr_approved=true WHERE id=fixture;
  EXCEPTION WHEN raise_exception THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'Employee forged HR approval'; END IF;
  rejected:=false;
  BEGIN
    INSERT INTO attendance_approval_fixture(id,employee_id,log_date,hr_approved)
      VALUES(gen_random_uuid(),gen_random_uuid(),current_date,true);
  EXCEPTION WHEN raise_exception THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'Employee inserted HR approval'; END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('role','service_role','sub',caller)::text, true);
  PERFORM set_config('request.jwt.claim.role', 'service_role', true);
  INSERT INTO attendance_approval_fixture(id,employee_id,log_date,status)
    VALUES(gen_random_uuid(),gen_random_uuid(),current_date,'on_leave'),
          (gen_random_uuid(),gen_random_uuid(),current_date,'field');
  IF (SELECT count(*) FROM attendance_approval_fixture WHERE status IN ('on_leave','field'))<>2 THEN
    RAISE EXCEPTION 'HR leave or field status was silently changed';
  END IF;
  rejected:=false;
  BEGIN
    UPDATE attendance_approval_fixture SET hr_approved=true WHERE id=fixture;
  EXCEPTION WHEN raise_exception THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'HR approval accepted without a reason'; END IF;
  UPDATE attendance_approval_fixture SET hr_approved=true,status='half_day',notes='Isolated HR exception test' WHERE id=fixture;
  IF NOT EXISTS(SELECT 1 FROM attendance_approval_fixture WHERE id=fixture AND status='half_day'
      AND hr_approved AND hr_approved_by=caller AND hr_approved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Approved exception missing recorded actor, time or weight';
  END IF;
  PERFORM set_config('request.jwt.claims', coalesce(old_claims,''), true);
  PERFORM set_config('request.jwt.claim.role', coalesce(old_role,''), true);
  PERFORM set_config('request.jwt.claim.sub', coalesce(old_sub,''), true);
END $$;