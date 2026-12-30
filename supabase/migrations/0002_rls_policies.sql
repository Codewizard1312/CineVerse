-- CineVerse Row-Level Security (RLS) Policies
-- Version: 0002_rls_policies

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE account_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.owns_profile(pid UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = pid AND account_id = auth.uid()
  );
$$;

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'accounts','user_roles','profiles','genres','titles','title_genres',
    'seasons','episodes','media_assets','playback_sources',
    'watch_history','playback_progress','watchlists','user_ratings',
    'user_preferences','recommendation_cache','notifications',
    'search_history','content_reports','analytics_events','admin_audit_logs'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

CREATE POLICY genres_public_read ON public.genres FOR SELECT USING (TRUE);
CREATE POLICY genres_admin_write ON public.genres FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY titles_public_read ON public.titles FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY titles_admin_write ON public.titles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY title_genres_public_read ON public.title_genres FOR SELECT USING (TRUE);
CREATE POLICY title_genres_admin_write ON public.title_genres FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY seasons_public_read ON public.seasons FOR SELECT USING (TRUE);
CREATE POLICY seasons_admin_write ON public.seasons FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY episodes_public_read ON public.episodes FOR SELECT USING (TRUE);
CREATE POLICY episodes_admin_write ON public.episodes FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY media_assets_public_read ON public.media_assets FOR SELECT USING (TRUE);
CREATE POLICY media_assets_admin_write ON public.media_assets FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY playback_sources_public_read ON public.playback_sources FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY playback_sources_admin_write ON public.playback_sources FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY accounts_self_select ON public.accounts FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY accounts_self_update ON public.accounts FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY accounts_self_insert ON public.accounts FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY user_roles_read ON public.user_roles FOR SELECT USING (account_id = auth.uid() OR public.is_admin());
CREATE POLICY user_roles_admin_only ON public.user_roles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY profiles_owner_all ON public.profiles FOR ALL
  USING (account_id = auth.uid() OR public.is_admin())
  WITH CHECK (account_id = auth.uid() OR public.is_admin());

CREATE POLICY watch_history_owner ON public.watch_history FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY playback_progress_owner ON public.playback_progress FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY watchlists_owner ON public.watchlists FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY user_ratings_owner ON public.user_ratings FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY user_preferences_owner ON public.user_preferences FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY rec_cache_owner ON public.recommendation_cache FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY notifications_owner ON public.notifications FOR SELECT
  USING (profile_id IS NULL OR public.owns_profile(profile_id) OR public.is_admin());
CREATE POLICY notifications_owner_update ON public.notifications FOR UPDATE
  USING (public.owns_profile(profile_id)) WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY notifications_admin_write ON public.notifications FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY search_history_owner ON public.search_history FOR ALL
  USING (public.owns_profile(profile_id) OR public.is_admin())
  WITH CHECK (public.owns_profile(profile_id));
CREATE POLICY content_reports_insert ON public.content_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND (profile_id IS NULL OR public.owns_profile(profile_id)));
CREATE POLICY content_reports_read ON public.content_reports FOR SELECT
  USING (public.owns_profile(profile_id) OR public.is_admin());
CREATE POLICY content_reports_admin_update ON public.content_reports FOR UPDATE
  USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY analytics_insert ON public.analytics_events FOR INSERT
  WITH CHECK (account_id IS NULL OR account_id = auth.uid());
CREATE POLICY analytics_read ON public.analytics_events FOR SELECT
  USING (account_id = auth.uid() OR public.is_admin());
CREATE POLICY audit_logs_admin_only ON public.admin_audit_logs FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());
