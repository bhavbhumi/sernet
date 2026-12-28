DROP POLICY "Admins can manage permissions" ON public.staff_permissions;
CREATE POLICY "Super administrators manage permissions" ON public.staff_permissions FOR ALL TO authenticated USING(public.is_super_admin(auth.uid())) WITH CHECK(public.is_super_admin(auth.uid()));
DROP POLICY "Admins can manage employee loans" ON public.employee_loans;
CREATE POLICY "Payroll staff manage employee loans" ON public.employee_loans FOR ALL TO authenticated USING(public.is_admin(auth.uid()) AND public.can_work_leads('hr/payroll')) WITH CHECK(public.is_admin(auth.uid()) AND public.can_work_leads('hr/payroll'));
DROP POLICY "Admins can manage payroll_entries" ON public.payroll_entries;
CREATE POLICY "Payroll staff manage payroll entries" ON public.payroll_entries FOR ALL TO authenticated USING(public.is_admin(auth.uid()) AND public.can_work_leads('hr/payroll')) WITH CHECK(public.is_admin(auth.uid()) AND public.can_work_leads('hr/payroll'));
CREATE OR REPLACE FUNCTION public.guard_independent_payroll_entry() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role()='service_role' THEN IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF; END IF;
 IF TG_OP IN ('UPDATE','DELETE') AND EXISTS(SELECT 1 FROM public.employees WHERE id=OLD.employee_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Another authorised payroll administrator must process your salary'; END IF;
 IF TG_OP IN ('INSERT','UPDATE') AND EXISTS(SELECT 1 FROM public.employees WHERE id=NEW.employee_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Another authorised payroll administrator must process your salary'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END $$;
REVOKE ALL ON FUNCTION public.guard_independent_payroll_entry() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER independent_payroll_entry BEFORE INSERT OR UPDATE OR DELETE ON public.payroll_entries FOR EACH ROW EXECUTE FUNCTION public.guard_independent_payroll_entry();
ALTER POLICY "Clients read own ticket feedback" ON public.ticket_feedback USING(user_id=auth.uid() AND public.portal_access_status()->>'status'='active');
ALTER POLICY "Clients rate own closed tickets" ON public.ticket_feedback WITH CHECK(user_id=auth.uid() AND public.portal_access_status()->>'status'='active' AND follow_up_status=CASE WHEN rating<=3 THEN 'pending' ELSE 'none' END AND EXISTS(SELECT 1 FROM public.support_tickets t WHERE t.id=ticket_feedback.ticket_id AND t.created_by=auth.uid() AND t.status IN ('resolved','closed')));
REVOKE SELECT ON public.article_shares FROM PUBLIC,anon,authenticated;
CREATE VIEW public.article_share_totals AS SELECT article_id,count(*)::integer AS share_count FROM public.article_shares WHERE public.is_admin(auth.uid()) GROUP BY article_id;
REVOKE ALL ON public.article_share_totals FROM PUBLIC,anon;
GRANT SELECT ON public.article_share_totals TO authenticated,service_role;
COMMENT ON VIEW public.article_share_totals IS 'Admin-only aggregate counts; never expose visitor fingerprints.';