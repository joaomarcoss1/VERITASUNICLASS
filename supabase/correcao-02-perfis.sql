-- Correção 02: contas criadas antes da instalação do banco ficaram sem perfil,
-- o que prendia o aluno nos "primeiros passos". (1) cria o que falta para
-- essas contas; (2) a função do onboarding passa a garantir o perfil.

insert into public.profiles (id, full_name, phone)
select u.id,
       coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), nullif(trim(u.raw_user_meta_data->>'name'), ''), split_part(u.email, '@', 1)),
       nullif(regexp_replace(coalesce(u.raw_user_meta_data->>'phone', ''), '\D', '', 'g'), '')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

insert into public.user_roles (user_id, role)
select u.id, 'aluno' from auth.users u
where not exists (select 1 from public.user_roles r where r.user_id = u.id)
on conflict do nothing;

insert into public.streaks (user_id)
select u.id from auth.users u
where not exists (select 1 from public.streaks s where s.user_id = u.id)
on conflict do nothing;

create or replace function public.complete_onboarding(
  p_exam_id text, p_area_id text, p_exam_date date, p_weekdays smallint[], p_minutes_per_day int, p_self_levels jsonb, p_plan jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid();
        v_goal uuid;
        v_week date := date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;
begin
  if v_user is null then raise exception 'não autenticado' using errcode = '42501'; end if;
  if p_exam_date is not null and p_exam_date < current_date then raise exception 'data da prova no passado' using errcode = '22023'; end if;
  if jsonb_typeof(p_plan) <> 'array' or jsonb_array_length(p_plan) > 7 then raise exception 'plano inválido' using errcode = '22023'; end if;

  -- Garante perfil, papel e sequência (contas criadas antes da instalação do banco)
  insert into public.profiles (id, full_name)
  select u.id, coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), split_part(u.email, '@', 1))
  from auth.users u where u.id = v_user
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (v_user, 'aluno') on conflict do nothing;
  insert into public.streaks (user_id) values (v_user) on conflict do nothing;

  update public.goals set active = false where user_id = v_user and active;
  insert into public.goals (user_id, exam_id, area_id, exam_date, weekdays, minutes_per_day, self_levels)
  values (v_user, p_exam_id, p_area_id, p_exam_date, p_weekdays, p_minutes_per_day, coalesce(p_self_levels, '{}'))
  returning id into v_goal;

  insert into public.study_plans (user_id, goal_id, week_start, plan) values (v_user, v_goal, v_week, p_plan)
  on conflict (user_id, week_start) do update set goal_id = excluded.goal_id, plan = excluded.plan, generated_at = now();

  update public.profiles set onboarding_completed_at = coalesce(onboarding_completed_at, now()) where id = v_user;
  insert into public.study_events (user_id, kind, payload) values (v_user, 'onboarding_concluido', jsonb_build_object('exam_id', p_exam_id, 'area_id', p_area_id));
  return v_goal;
end $$;

grant execute on function public.complete_onboarding(text, text, date, smallint[], int, jsonb, jsonb) to authenticated;
