-- Correção 03: projetos Supabase recentes não concedem acesso automático às
-- tabelas novas para usuários logados. Concede o acesso básico (a RLS continua
-- decidindo QUAIS linhas cada aluno vê) e reaplica as restrições finas.

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant select on public.plans, public.plan_prices, public.plan_entitlements to anon;

-- Restrições: tabelas só de acréscimo e colunas protegidas
revoke update, delete on public.answers, public.study_events, public.xp_ledger, public.audit_logs,
  public.consents, public.study_sessions, public.daily_stats, public.daily_subject_stats, public.topic_mastery,
  public.certificates, public.webhook_events from authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name, phone, avatar_url, timezone, daily_goal_minutes, daily_goal_questions, review_daily_limit, rankings_enabled, notification_hour) on public.profiles to authenticated;
revoke select on public.question_options from authenticated;
grant select (id, question_id, label, body) on public.question_options to authenticated;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke update on public.lesson_progress from authenticated;
grant update (watched_ratio, last_position_seconds, rating) on public.lesson_progress to authenticated;
revoke update on public.simulation_attempts from authenticated;
grant update (answers_draft) on public.simulation_attempts to authenticated;
