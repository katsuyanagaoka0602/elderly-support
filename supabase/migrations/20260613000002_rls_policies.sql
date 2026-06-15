-- ============================================================
-- Row Level Security ポリシー
-- ============================================================

-- ---- users ----
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_admin_all" ON public.users
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "users_self_select" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_self_update" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ---- clients ----
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clients_admin_all" ON public.clients
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "clients_staff_assigned" ON public.clients
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'staff' AND
    id IN (SELECT client_id FROM public.staff_assignments WHERE staff_id = auth.uid())
  );

CREATE POLICY "clients_family_own" ON public.clients
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'family' AND
    id IN (SELECT client_id FROM public.family_members WHERE user_id = auth.uid())
  );

-- ---- family_members ----
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "family_members_admin_all" ON public.family_members
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "family_members_staff_select" ON public.family_members
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'staff' AND
    client_id IN (SELECT client_id FROM public.staff_assignments WHERE staff_id = auth.uid())
  );

CREATE POLICY "family_members_family_own" ON public.family_members
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- ---- staff_assignments ----
ALTER TABLE public.staff_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff_assignments_admin_all" ON public.staff_assignments
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "staff_assignments_staff_self" ON public.staff_assignments
  FOR SELECT TO authenticated
  USING (staff_id = auth.uid());

-- ---- schedules ----
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "schedules_admin_all" ON public.schedules
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "schedules_staff_select" ON public.schedules
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'staff' AND (
      staff_id = auth.uid() OR
      client_id IN (SELECT client_id FROM public.staff_assignments WHERE staff_id = auth.uid())
    )
  );

CREATE POLICY "schedules_staff_update" ON public.schedules
  FOR UPDATE TO authenticated
  USING (public.get_user_role() = 'staff' AND staff_id = auth.uid())
  WITH CHECK (public.get_user_role() = 'staff' AND staff_id = auth.uid());

CREATE POLICY "schedules_family_select" ON public.schedules
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'family' AND
    client_id IN (SELECT client_id FROM public.family_members WHERE user_id = auth.uid())
  );

-- ---- visit_records ----
ALTER TABLE public.visit_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "visit_records_admin_all" ON public.visit_records
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "visit_records_staff_select" ON public.visit_records
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'staff' AND
    client_id IN (SELECT client_id FROM public.staff_assignments WHERE staff_id = auth.uid())
  );

CREATE POLICY "visit_records_staff_insert" ON public.visit_records
  FOR INSERT TO authenticated
  WITH CHECK (public.get_user_role() = 'staff' AND staff_id = auth.uid());

CREATE POLICY "visit_records_staff_update" ON public.visit_records
  FOR UPDATE TO authenticated
  USING (public.get_user_role() = 'staff' AND staff_id = auth.uid())
  WITH CHECK (public.get_user_role() = 'staff' AND staff_id = auth.uid());

CREATE POLICY "visit_records_family_select" ON public.visit_records
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'family' AND
    client_id IN (SELECT client_id FROM public.family_members WHERE user_id = auth.uid())
  );

-- ---- invoices ----
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "invoices_admin_all" ON public.invoices
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "invoices_family_select" ON public.invoices
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'family' AND
    client_id IN (SELECT client_id FROM public.family_members WHERE user_id = auth.uid())
  );

ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "invoice_items_admin_all" ON public.invoice_items
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "invoice_items_family_select" ON public.invoice_items
  FOR SELECT TO authenticated
  USING (
    invoice_id IN (
      SELECT i.id FROM public.invoices i
      JOIN public.family_members fm ON fm.client_id = i.client_id
      WHERE fm.user_id = auth.uid()
    )
  );

-- ---- notifications ----
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notifications_admin_all" ON public.notifications
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "notifications_own" ON public.notifications
  FOR SELECT TO authenticated
  USING (recipient_id = auth.uid());

CREATE POLICY "notifications_own_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING (recipient_id = auth.uid())
  WITH CHECK (recipient_id = auth.uid());

-- ---- emergency_logs ----
ALTER TABLE public.emergency_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "emergency_logs_admin_all" ON public.emergency_logs
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'admin')
  WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "emergency_logs_staff_select" ON public.emergency_logs
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'staff' AND
    client_id IN (SELECT client_id FROM public.staff_assignments WHERE staff_id = auth.uid())
  );

CREATE POLICY "emergency_logs_staff_insert" ON public.emergency_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.get_user_role() = 'staff' AND reporter_id = auth.uid());

CREATE POLICY "emergency_logs_family_select" ON public.emergency_logs
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'family' AND
    client_id IN (SELECT client_id FROM public.family_members WHERE user_id = auth.uid())
  );
