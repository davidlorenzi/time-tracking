-- Restrict all app tables to signed-in users.
-- Before this migration the policies were created by hand in the dashboard,
-- so every existing policy on these tables is dropped by name lookup first.
-- Apply only after the login works: afterwards the anon key alone reads nothing.

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('clients', 'projects', 'time_entries', 'app_settings')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END $$;

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY clients_authenticated_all ON public.clients
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY projects_authenticated_all ON public.projects
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY time_entries_authenticated_all ON public.time_entries
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY app_settings_authenticated_all ON public.app_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
