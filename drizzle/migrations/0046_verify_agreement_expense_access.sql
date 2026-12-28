-- Run with lov_database migration source_path. All fixture changes roll back.
DO $$
DECLARE
  caller uuid;
  fixture uuid := gen_random_uuid();
  denied boolean;
BEGIN
  SELECT user_id INTO caller FROM public.user_roles ORDER BY created_at LIMIT 1;
  IF caller IS NULL THEN RAISE EXCEPTION 'An existing account is required for access tests'; END IF;
  BEGIN
    PERFORM set_config('request.jwt.claims', json_build_object('role','service_role','sub',caller)::text,true);
    PERFORM set_config('request.jwt.claim.role','service_role',true);
    PERFORM set_config('request.jwt.claim.sub',caller::text,true);
    UPDATE public.user_roles SET role='admin' WHERE user_id=caller;
    DELETE FROM public.staff_permissions WHERE user_id=caller;
    INSERT INTO public.staff_permissions(user_id,allowed_modules) VALUES(caller,ARRAY['hr/expenses']);
    PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',caller)::text,true);
    PERFORM set_config('request.jwt.claim.role','authenticated',true);
    IF public.can_access_agreements() THEN RAISE EXCEPTION 'Restricted admin accessed agreements'; END IF;
    denied:=false;
    BEGIN
      UPDATE public.staff_permissions SET allowed_modules=ARRAY['legal/agreements'] WHERE user_id=caller;
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Restricted admin granted themselves agreement access'; END IF;
    denied:=false;
    BEGIN DELETE FROM public.staff_permissions WHERE user_id=caller;
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Restricted admin deleted their restriction'; END IF;
    UPDATE public.user_roles SET role='super_admin' WHERE user_id=caller;
    IF NOT public.can_access_agreements() THEN RAISE EXCEPTION 'Owner lost agreement access'; END IF;
    UPDATE public.staff_permissions SET allowed_modules=ARRAY['legal/agreements'] WHERE user_id=caller;
    UPDATE public.user_roles SET role='admin' WHERE user_id=caller;
    IF NOT public.can_access_agreements() THEN RAISE EXCEPTION 'Authorised staff lost agreement access'; END IF;

    CREATE TEMP TABLE expense_security_fixture (LIKE public.expense_claims INCLUDING DEFAULTS) ON COMMIT DROP;
    ALTER TABLE expense_security_fixture ALTER COLUMN description SET DEFAULT 'Isolated security check';
    CREATE TRIGGER expense_fixture BEFORE INSERT OR UPDATE ON expense_security_fixture
      FOR EACH ROW EXECUTE FUNCTION public.guard_expense_approval();
    -- No real claim is created. Independent admin review records server-derived time.
    INSERT INTO expense_security_fixture(id,employee_id,status,amount) VALUES(fixture,gen_random_uuid(),'pending',10);
    UPDATE expense_security_fixture SET status='approved',approved_at='2000-01-01' WHERE id=fixture;
    IF NOT EXISTS(SELECT 1 FROM expense_security_fixture WHERE id=fixture AND status='approved' AND approved_at>='2026-01-01') THEN
      RAISE EXCEPTION 'Independent approval did not record server time'; END IF;
    UPDATE expense_security_fixture SET status='reimbursed' WHERE id=fixture;
    denied:=false;
    BEGIN UPDATE expense_security_fixture SET status='pending' WHERE id=fixture;
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Reimbursed claim was reset'; END IF;
    -- Link an isolated employee identity to the caller to exercise admin self-approval.
    INSERT INTO public.employees(employee_code,full_name,user_id,status) VALUES('SEC-'||fixture::text,'Isolated security fixture',caller,'active') RETURNING id INTO fixture;
    denied:=false;
    BEGIN INSERT INTO expense_security_fixture(employee_id,status,amount) VALUES(fixture,'approved',10);
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Admin approved their own expense on insert'; END IF;
    INSERT INTO expense_security_fixture(employee_id,status,amount) VALUES(fixture,'pending',10);
    denied:=false;
    BEGIN UPDATE expense_security_fixture SET status='approved' WHERE employee_id=fixture;
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Admin approved their own expense on update'; END IF;
    DELETE FROM public.user_roles WHERE user_id=caller;
    denied:=false;
    BEGIN INSERT INTO expense_security_fixture(employee_id,status,amount) VALUES(fixture,'approved',10);
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Employee submitted pre-approved expense'; END IF;
    denied:=false;
    BEGIN INSERT INTO expense_security_fixture(employee_id,status,approved_at,amount) VALUES(fixture,'pending',now(),10);
    EXCEPTION WHEN raise_exception THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Employee forged approval metadata'; END IF;
    INSERT INTO expense_security_fixture(employee_id,status,amount) VALUES(fixture,'pending',10);
    RAISE SQLSTATE 'ZX001' USING MESSAGE='All agreement and expense access assertions passed';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    RAISE NOTICE 'Agreement restrictions, permission bypass rejection, independent approval, admin self-approval rejection and employee submission checks passed; fixtures rolled back';
  END;
END $$;