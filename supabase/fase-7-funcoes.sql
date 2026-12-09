-- ---------------------------------------------------------------------
-- Ciclo Veritas: confiança na resposta e revisão espaçada 1-3-7-21-60
-- ---------------------------------------------------------------------
alter table public.answers add column if not exists confidence smallint check (confidence between 1 and 3);

-- A versão antiga (4 parâmetros) sai para não haver duas funções com o mesmo nome
drop function if exists public.registrar_resposta(text, text, text, int);

create or replace function public.registrar_resposta(p_codigo text, p_letra text, p_origem text default 'banco', p_tempo int default null, p_confianca int default null)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid(); v_q uuid; v_o uuid; v_ok boolean; v_card public.srs_cards%rowtype;
        v_conf smallint := case when p_confianca between 1 and 3 then p_confianca::smallint end;
begin
  if v_user is null then raise exception 'Sessão expirada' using errcode = '28000'; end if;
  if p_origem not in ('banco', 'aula', 'simulado', 'revisao', 'diagnostico') then p_origem := 'banco'; end if;
  select id into v_q from public.questions where content_hash = p_codigo and status = 'publicado';
  if v_q is null then raise exception 'Questão não encontrada' using errcode = 'P0002'; end if;
  select id into v_o from public.question_options where question_id = v_q and label = upper(p_letra);
  if v_o is null then raise exception 'Alternativa inválida' using errcode = '22023'; end if;
  insert into public.answers (user_id, question_id, option_id, time_seconds, origin, confidence)
  values (v_user, v_q, v_o, least(greatest(coalesce(p_tempo, 0), 0), 7200), p_origem, v_conf)
  returning is_correct into v_ok;

  -- Erro: o gatilho aggregate_answer já coloca a questão na revisão (amanhã).
  select * into v_card from public.srs_cards where user_id = v_user and question_id = v_q;
  if found and p_origem = 'revisao' then
    if v_ok and coalesce(v_conf, 3) >= 2 then
      -- acerto seguro: próximo intervalo (1, 3, 7, 21, 60 dias)
      update public.srs_cards set reps = reps + 1, last_review_at = now(),
        due_at = now() + (array[1, 3, 7, 21, 60])[least(reps + 1, 5)] * interval '1 day'
      where id = v_card.id;
    elsif v_ok then
      -- acerto no chute: não avança o intervalo
      update public.srs_cards set last_review_at = now(), due_at = now() + interval '1 day' where id = v_card.id;
    else
      update public.srs_cards set lapses = lapses + 1, reps = 0, last_review_at = now(), due_at = now() + interval '1 day' where id = v_card.id;
    end if;
  elsif not found and v_ok and v_conf is not null and v_conf <= 2 then
    -- acerto sem certeza também entra na revisão (chute: amanhã; "acho que sei": em 3 dias)
    insert into public.srs_cards (user_id, question_id, due_at)
    values (v_user, v_q, now() + case when v_conf = 1 then interval '1 day' else interval '3 days' end);
  end if;
  return v_ok;
end $$;

-- ---------------------------------------------------------------------
-- O dia do aluno no ciclo: aulas e revisões de hoje e calibração (30 dias)
-- ---------------------------------------------------------------------
create or replace function public.meu_ciclo() returns jsonb
language sql stable security definer set search_path = public as $$
  with u as (select auth.uid() as id, public.user_day(auth.uid(), now()) as hoje)
  select jsonb_build_object(
    'aulas_hoje', (select count(*) from public.lesson_progress p, u
                   where p.user_id = u.id and p.completed_at > now() - interval '2 days' and public.user_day(u.id, p.completed_at) = u.hoje),
    'revisoes_hoje', (select count(*) from public.answers a, u
                      where a.user_id = u.id and a.origin = 'revisao' and a.answered_at > now() - interval '2 days' and public.user_day(u.id, a.answered_at) = u.hoje),
    'calibracao', coalesce((select jsonb_object_agg(t.confidence::text, jsonb_build_object('n', t.n, 'c', t.c))
                   from (select a.confidence, count(*) as n, sum(a.is_correct::int) as c from public.answers a, u
                         where a.user_id = u.id and a.confidence is not null and a.answered_at > now() - interval '30 days'
                         group by a.confidence) t), '{}'::jsonb)
  );
$$;

revoke execute on function public.registrar_resposta(text, text, text, int, int), public.meu_ciclo() from public, anon;
grant execute on function public.registrar_resposta(text, text, text, int, int), public.meu_ciclo() to authenticated;
