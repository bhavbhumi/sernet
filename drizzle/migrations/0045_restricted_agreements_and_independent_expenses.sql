CREATE OR REPLACE FUNCTION public.can_access_agreements() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND public.is_admin(auth.uid()) AND (public.is_super_admin(auth.uid()) OR NOT EXISTS(SELECT 1 FROM public.staff_permissions p WHERE p.user_id=auth.uid() AND cardinality(p.allowed_modules)>0 AND NOT ('legal/agreements'=ANY(p.allowed_modules))))
$$;
REVOKE ALL ON FUNCTION public.can_access_agreements() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_agreements() TO authenticated, service_role;
DROP POLICY "Admins can manage agreements" ON public.agreements;
CREATE POLICY "Authorised staff manage agreements" ON public.agreements FOR ALL TO authenticated USING (public.can_access_agreements()) WITH CHECK (public.can_access_agreements());
-- Preserve the existing no-custom-permissions default, but block removing a restriction to bypass it.
CREATE OR REPLACE FUNCTION public.guard_agreement_permission_grant() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role()='service_role' OR public.is_super_admin(auth.uid()) THEN IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF; END IF;
 IF TG_OP IN ('UPDATE','DELETE') AND cardinality(OLD.allowed_modules)>0 AND NOT ('legal/agreements'=ANY(OLD.allowed_modules)) THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Only a super administrator can restore agreement access'; END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id OR cardinality(NEW.allowed_modules)=0 OR 'legal/agreements'=ANY(NEW.allowed_modules) THEN RAISE EXCEPTION 'Only a super administrator can restore agreement access'; END IF;
 END IF;
 IF TG_OP='UPDATE' AND NEW.user_id IS DISTINCT FROM OLD.user_id AND NOT public.can_access_agreements() THEN RAISE EXCEPTION 'Cannot transfer agreement permissions'; END IF;
 IF TG_OP='INSERT' AND (cardinality(NEW.allowed_modules)=0 OR 'legal/agreements'=ANY(NEW.allowed_modules)) AND NOT public.can_access_agreements() THEN RAISE EXCEPTION 'Cannot grant agreement access'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END $$;
CREATE TRIGGER protect_agreement_permissions BEFORE INSERT OR UPDATE OR DELETE ON public.staff_permissions FOR EACH ROW EXECUTE FUNCTION public.guard_agreement_permission_grant();
REVOKE ALL ON FUNCTION public.guard_agreement_permission_grant() FROM PUBLIC, anon, authenticated;
DROP POLICY "Employees can insert own expense claims" ON public.expense_claims;
CREATE POLICY "Employees submit pending own claims" ON public.expense_claims FOR INSERT TO authenticated WITH CHECK(employee_id=public.get_employee_id_for_user(auth.uid()) AND status='pending' AND approved_by IS NULL AND approved_at IS NULL);
CREATE OR REPLACE FUNCTION public.guard_expense_approval() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE actor_employee uuid; own_claim boolean;
BEGIN
 IF auth.role()='service_role' THEN RETURN NEW; END IF;
 IF NOT public.is_admin(auth.uid()) THEN
  IF TG_OP<>'INSERT' OR NEW.status IS DISTINCT FROM 'pending' OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL THEN RAISE EXCEPTION 'Employees may submit pending claims only'; END IF;
  RETURN NEW;
 END IF;
 SELECT EXISTS(SELECT 1 FROM public.employees WHERE id=NEW.employee_id AND user_id=auth.uid()) INTO own_claim;
 IF TG_OP='UPDATE' AND NEW.employee_id IS DISTINCT FROM OLD.employee_id THEN RAISE EXCEPTION 'Claim ownership cannot be changed'; END IF;
 IF own_claim AND (NEW.status IS DISTINCT FROM 'pending' OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL) THEN RAISE EXCEPTION 'You cannot decide or reimburse your own claim'; END IF;
 IF TG_OP='UPDATE' AND (NEW.status IS DISTINCT FROM OLD.status) AND NOT ((OLD.status='pending' AND NEW.status IN ('approved','rejected')) OR (OLD.status='approved' AND NEW.status='reimbursed')) THEN RAISE EXCEPTION 'Invalid claim status transition'; END IF;
 IF NEW.status IN ('approved','rejected') AND (TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status) THEN
  SELECT id INTO actor_employee FROM public.employees WHERE user_id=auth.uid() AND status='active' ORDER BY id LIMIT 1;
  NEW.approved_by:=actor_employee; NEW.approved_at:=now();
 ELSIF TG_OP='UPDATE' THEN
  NEW.approved_by:=OLD.approved_by; NEW.approved_at:=OLD.approved_at;
 ELSIF NEW.status='pending' THEN NEW.approved_by:=NULL; NEW.approved_at:=NULL;
 ELSE RAISE EXCEPTION 'New claims must be pending or reviewed before reimbursement'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER expense_approval_guard BEFORE INSERT OR UPDATE ON public.expense_claims FOR EACH ROW EXECUTE FUNCTION public.guard_expense_approval();
REVOKE ALL ON FUNCTION public.guard_expense_approval() FROM PUBLIC, anon, authenticated;