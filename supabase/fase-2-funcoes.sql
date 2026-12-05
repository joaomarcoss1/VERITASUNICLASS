-- ---------------------------------------------------------------------
-- Estrutura: código estável para módulos e aulas (liga o banco ao acervo)
-- ---------------------------------------------------------------------
alter table public.modules add column if not exists code text unique;
alter table public.lessons add column if not exists code text unique;

-- ---------------------------------------------------------------------
-- Responder questão: grava como o próprio aluno; o gabarito é conferido
-- pelo trigger grade_answer (o cliente nunca informa se acertou).
-- ---------------------------------------------------------------------
create or replace function public.registrar_resposta(p_codigo text, p_letra text, p_origem text default 'banco', p_tempo int default null)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid(); v_q uuid; v_o uuid; v_ok boolean; v_card public.srs_cards%rowtype;
begin
  if v_user is null then raise exception 'Sessão expirada' using errcode = '28000'; end if;
  if p_origem not in ('banco', 'aula', 'simulado', 'revisao', 'diagnostico') then p_origem := 'banco'; end if;
  select id into v_q from public.questions where content_hash = p_codigo and status = 'publicado';
  if v_q is null then raise exception 'Questão não encontrada' using errcode = 'P0002'; end if;
  select id into v_o from public.question_options where question_id = v_q and label = upper(p_letra);
  if v_o is null then raise exception 'Alternativa inválida' using errcode = '22023'; end if;
  insert into public.answers (user_id, question_id, option_id, time_seconds, origin)
  values (v_user, v_q, v_o, least(greatest(coalesce(p_tempo, 0), 0), 7200), p_origem)
  returning is_correct into v_ok;

  -- Fixação: acerto empurra a revisão (1, 3, 7, 15, 30 dias); erro volta para amanhã
  select * into v_card from public.srs_cards where user_id = v_user and question_id = v_q;
  if found and p_origem = 'revisao' then
    if v_ok then
      update public.srs_cards set reps = reps + 1, last_review_at = now(),
        due_at = now() + (array[1, 3, 7, 15, 30])[least(reps + 1, 5)] * interval '1 day'
      where id = v_card.id;
    else
      update public.srs_cards set lapses = lapses + 1, reps = 0, last_review_at = now(), due_at = now() + interval '1 day' where id = v_card.id;
    end if;
  end if;
  return v_ok;
end $$;

-- ---------------------------------------------------------------------
-- Concluir aula
-- ---------------------------------------------------------------------
create or replace function public.concluir_aula(p_codigo text) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid(); v_l uuid;
begin
  if v_user is null then raise exception 'Sessão expirada' using errcode = '28000'; end if;
  select id into v_l from public.lessons where code = p_codigo and status = 'publicado';
  if v_l is null then raise exception 'Aula não encontrada' using errcode = 'P0002'; end if;
  insert into public.lesson_progress (user_id, lesson_id, watched_ratio, completed_at)
  values (v_user, v_l, 1, now())
  on conflict (user_id, lesson_id) do update set watched_ratio = 1, completed_at = coalesce(public.lesson_progress.completed_at, now());
end $$;

-- ---------------------------------------------------------------------
-- Simulado: corrigido no banco (regra comum ou Cebraspe: erro anula acerto)
-- p_respostas = {"q-001": "A", "q-002": "E", ...} (questão em branco fica fora)
-- ---------------------------------------------------------------------
create or replace function public.registrar_simulado(p_titulo text, p_regra text, p_duracao int, p_questoes text[], p_respostas jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid(); v_sim uuid; v_cod text; v_letra text; v_ok boolean;
        v_acertos int := 0; v_erros int := 0; v_brancos int := 0; v_nota numeric; v_det jsonb := '{}'::jsonb;
begin
  if v_user is null then raise exception 'Sessão expirada' using errcode = '28000'; end if;
  if coalesce(array_length(p_questoes, 1), 0) = 0 or array_length(p_questoes, 1) > 120 then raise exception 'Simulado inválido' using errcode = '22023'; end if;
  if p_regra not in ('sem_penalidade', 'cebraspe') then p_regra := 'sem_penalidade'; end if;

  insert into public.simulations (kind, title, user_id, duration_minutes, scoring_rule)
  values ('personalizado', left(coalesce(p_titulo, 'Simulado'), 120), v_user, greatest(coalesce(p_duracao, 0), 1), p_regra)
  returning id into v_sim;

  foreach v_cod in array p_questoes loop
    v_letra := p_respostas ->> v_cod;
    if v_letra is null or v_letra = '' then
      v_brancos := v_brancos + 1;
      v_det := v_det || jsonb_build_object(v_cod, jsonb_build_object('l', null, 'c', null));
    else
      v_ok := public.registrar_resposta(v_cod, v_letra, 'simulado', null);
      if v_ok then v_acertos := v_acertos + 1; else v_erros := v_erros + 1; end if;
      v_det := v_det || jsonb_build_object(v_cod, jsonb_build_object('l', v_letra, 'c', v_ok));
    end if;
  end loop;

  v_nota := case when p_regra = 'cebraspe' then v_acertos - v_erros else v_acertos end;
  insert into public.simulation_attempts (simulation_id, user_id, finished_at, score, details)
  values (v_sim, v_user, now(), v_nota, jsonb_build_object('questoes', p_questoes, 'respostas', v_det, 'acertos', v_acertos, 'erros', v_erros, 'brancos', v_brancos, 'regra', p_regra, 'titulo', p_titulo));
  return jsonb_build_object('id', v_sim, 'acertos', v_acertos, 'erros', v_erros, 'brancos', v_brancos, 'nota', v_nota);
end $$;

-- ---------------------------------------------------------------------
-- Certificado: só com todas as aulas do curso concluídas
-- ---------------------------------------------------------------------
create or replace function public.emitir_certificado(p_slug text) returns text
language plpgsql security definer set search_path = public as $$
declare v_user uuid := auth.uid(); v_c public.courses%rowtype; v_total int; v_feitas int; v_ini date; v_fim date; v_nome text; v_code text;
begin
  if v_user is null then raise exception 'Sessão expirada' using errcode = '28000'; end if;
  select * into v_c from public.courses where slug = p_slug and status = 'publicado';
  if not found then raise exception 'Curso não encontrado' using errcode = 'P0002'; end if;
  select code into v_code from public.certificates where user_id = v_user and course_id = v_c.id;
  if v_code is not null then return v_code; end if;

  select count(*), count(p.completed_at), min(p.completed_at)::date, max(p.completed_at)::date
    into v_total, v_feitas, v_ini, v_fim
  from public.lessons l join public.modules m on m.id = l.module_id
  left join public.lesson_progress p on p.lesson_id = l.id and p.user_id = v_user
  where m.course_id = v_c.id and l.code is not null and l.status = 'publicado';
  if v_total = 0 or v_feitas < v_total then
    raise exception 'Conclua todas as aulas para emitir o certificado (% de %)', v_feitas, v_total using errcode = 'P0001';
  end if;

  select coalesce(nullif(trim(full_name), ''), 'Aluno Veritas') into v_nome from public.profiles where id = v_user;
  insert into public.certificates (user_id, course_id, student_name, course_title, workload_hours, period_start, period_end, content_hash)
  values (v_user, v_c.id, coalesce(v_nome, 'Aluno Veritas'), v_c.title, v_c.workload_hours, v_ini, v_fim,
          md5(v_user::text || v_c.id::text || v_ini::text || v_fim::text))
  returning code into v_code;
  return v_code;
end $$;

-- ---------------------------------------------------------------------
-- Progresso do aluno numa única chamada (respostas, aulas, simulados,
-- certificados e revisões vencidas)
-- ---------------------------------------------------------------------
create or replace function public.meu_progresso() returns jsonb
language sql stable security definer set search_path = public as $$
  with u as (select auth.uid() as id),
  r as (
    select distinct on (q.content_hash) q.content_hash as cod, o.label, a.is_correct, a.answered_at,
           count(*) over (partition by q.content_hash) as n
    from public.answers a join public.questions q on q.id = a.question_id
    join public.question_options o on o.id = a.option_id, u
    where a.user_id = u.id and q.content_hash is not null
    order by q.content_hash, a.answered_at desc
  )
  select jsonb_build_object(
    'respostas', coalesce((select jsonb_object_agg(cod, jsonb_build_object('l', label, 'c', is_correct, 't', extract(epoch from answered_at)::bigint * 1000, 'n', n)) from r), '{}'::jsonb),
    'aulas', coalesce((select jsonb_agg(l.code) from public.lesson_progress p join public.lessons l on l.id = p.lesson_id, u where p.user_id = u.id and p.completed_at is not null and l.code is not null), '[]'::jsonb),
    'simulados', coalesce((select jsonb_agg(x order by x->>'data' desc) from (
        select jsonb_build_object('id', s.id, 'titulo', s.title, 'regra', s.scoring_rule, 'data', t.finished_at, 'nota', t.score, 'detalhes', t.details) as x
        from public.simulation_attempts t join public.simulations s on s.id = t.simulation_id, u
        where t.user_id = u.id and t.finished_at is not null order by t.finished_at desc limit 30) z), '[]'::jsonb),
    'certificados', coalesce((select jsonb_agg(jsonb_build_object('codigo', c.code, 'curso', co.slug, 'titulo', c.course_title, 'horas', c.workload_hours, 'nome', c.student_name, 'emitido', c.issued_at, 'inicio', c.period_start, 'fim', c.period_end))
        from public.certificates c join public.courses co on co.id = c.course_id, u where c.user_id = u.id and c.revoked_at is null), '[]'::jsonb),
    'revisar', coalesce((select jsonb_agg(q.content_hash) from public.srs_cards s join public.questions q on q.id = s.question_id, u
        where s.user_id = u.id and s.due_at <= now() and q.content_hash is not null), '[]'::jsonb)
  );
$$;

-- Estatística da comunidade por alternativa (sem revelar quem marcou)
create or replace function public.estatistica_questao(p_codigo text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(o.label, coalesce(t.n, 0)), '{}'::jsonb)
  from public.questions q join public.question_options o on o.question_id = q.id
  left join (select option_id, count(*) n from public.answers group by option_id) t on t.option_id = o.id
  where q.content_hash = p_codigo;
$$;

revoke execute on function public.registrar_resposta(text, text, text, int), public.concluir_aula(text),
  public.registrar_simulado(text, text, int, text[], jsonb), public.emitir_certificado(text),
  public.meu_progresso(), public.estatistica_questao(text) from public, anon;
grant execute on function public.registrar_resposta(text, text, text, int), public.concluir_aula(text),
  public.registrar_simulado(text, text, int, text[], jsonb), public.emitir_certificado(text),
  public.meu_progresso(), public.estatistica_questao(text) to authenticated;

-- Garante as permissões de tabela (projetos novos do Supabase não concedem por padrão)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to authenticated;
revoke select on public.question_options from authenticated;
grant select (id, question_id, label, body) on public.question_options to authenticated;

-- Conteúdo antigo de demonstração sai de cena (sem apagar histórico)
update public.questions set status = 'arquivado' where board = 'Veritas' and content_hash !~ '^q-[0-9]{3}$';
delete from public.modules m where m.code is null
  and not exists (select 1 from public.lessons l join public.lesson_progress p on p.lesson_id = l.id where l.module_id = m.id);
