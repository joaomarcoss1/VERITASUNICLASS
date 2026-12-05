-- =====================================================================
-- Academia Veritas UniClass — FASE 3
-- ENEM oficial no banco, importador de questões e vídeos das aulas.
--
-- Rode DEPOIS da fase 2 (supabase/fase-2.sql). Pode rodar mais de uma vez.
-- Este arquivo-fonte é combinado com o índice do ENEM por
-- scripts/gerar-sql-conteudo.mjs → supabase/fase-3.sql (cole esse no SQL Editor).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Disciplinas do ENEM
-- ---------------------------------------------------------------------
insert into public.areas (id, name) values ('enem', 'ENEM / Vestibular') on conflict do nothing;

insert into public.subjects (id, name, short_name, color) values
  ('enem-linguagens', 'ENEM · Linguagens e Códigos', 'Linguagens', '#C0622F'),
  ('enem-humanas', 'ENEM · Ciências Humanas', 'Humanas', '#8C5BA8'),
  ('enem-natureza', 'ENEM · Ciências da Natureza', 'Natureza', '#2A8C72'),
  ('enem-matematica', 'ENEM · Matemática', 'Matemática', '#3657B0')
on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, color = excluded.color;

-- Assunto (tópico) por nome, criado sob demanda
create or replace function public._topico(p_disciplina text, p_nome text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if coalesce(trim(p_nome), '') = '' then return null; end if;
  select id into v from public.topics where subject_id = p_disciplina and name = trim(p_nome) and parent_id is null limit 1;
  if v is null then
    insert into public.topics (subject_id, name, position)
    values (p_disciplina, trim(p_nome), (select coalesce(max(position), 0) + 1 from public.topics where subject_id = p_disciplina))
    returning id into v;
  end if;
  return v;
end $$;
revoke all on function public._topico(text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Grava/atualiza UMA questão (usado pela carga do ENEM e pelo importador)
--    p: {codigo, disciplina, assunto, tipo, banca, orgao, ano, dificuldade,
--        enunciado, alternativas[], correta, comentario}
-- ---------------------------------------------------------------------
create or replace function public._gravar_questao(p jsonb, p_autor uuid default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_cod text := p->>'codigo';
  v_tipo public.question_type := coalesce(nullif(p->>'tipo', ''), 'multipla_escolha')::public.question_type;
  v_alts jsonb := coalesce(p->'alternativas', '[]'::jsonb);
  v_corr text := upper(p->>'correta');
  v_q uuid; v_novo boolean; v_n int; v_lbl text; i int;
begin
  if v_cod is null or v_cod !~ '^[a-z0-9]{2,12}-[a-z0-9-]{1,40}$' then raise exception 'Código inválido: %', v_cod using errcode = '22023'; end if;
  if not exists (select 1 from public.subjects where id = p->>'disciplina') then raise exception 'Disciplina inexistente: %', p->>'disciplina' using errcode = '22023'; end if;
  if coalesce(trim(p->>'enunciado'), '') = '' then raise exception 'Enunciado vazio (%).', v_cod using errcode = '22023'; end if;
  v_n := case when v_tipo = 'certo_errado' then 2 else jsonb_array_length(v_alts) end;
  if v_n < 2 or v_n > 6 then raise exception 'Número de alternativas inválido (%).', v_cod using errcode = '22023'; end if;
  if v_corr is null or (v_tipo = 'certo_errado' and v_corr not in ('C', 'E'))
     or (v_tipo <> 'certo_errado' and (ascii(v_corr) - 65 not between 0 and v_n - 1 or length(v_corr) <> 1)) then
    raise exception 'Gabarito inválido (%).', v_cod using errcode = '22023';
  end if;

  select id into v_q from public.questions where content_hash = v_cod;
  v_novo := v_q is null;
  if v_novo then
    insert into public.questions (subject_id, topic_id, kind, statement, board, agency, year, difficulty, status, is_original, content_hash, created_by)
    values (p->>'disciplina', public._topico(p->>'disciplina', p->>'assunto'), v_tipo, p->>'enunciado', nullif(p->>'banca', ''), nullif(p->>'orgao', ''),
            nullif(p->>'ano', '')::smallint, coalesce(nullif(p->>'dificuldade', '')::smallint, 3), 'publicado', coalesce((p->>'inedita')::boolean, false), v_cod, p_autor)
    returning id into v_q;
  else
    update public.questions set subject_id = p->>'disciplina', topic_id = public._topico(p->>'disciplina', p->>'assunto'), kind = v_tipo,
      statement = p->>'enunciado', board = nullif(p->>'banca', ''), agency = nullif(p->>'orgao', ''), year = nullif(p->>'ano', '')::smallint,
      difficulty = coalesce(nullif(p->>'dificuldade', '')::smallint, 3), status = 'publicado'
    where id = v_q;
  end if;

  for i in 0 .. v_n - 1 loop
    v_lbl := case when v_tipo = 'certo_errado' then (array['C', 'E'])[i + 1] else chr(65 + i) end;
    insert into public.question_options (question_id, label, body, is_correct)
    values (v_q, v_lbl, coalesce(case when v_tipo = 'certo_errado' then (array['Certo', 'Errado'])[i + 1] else v_alts->>i end, v_lbl), v_lbl = v_corr)
    on conflict (question_id, label) do update set body = excluded.body, is_correct = excluded.is_correct;
  end loop;
  delete from public.question_options o where o.question_id = v_q and o.label not in (
    select case when v_tipo = 'certo_errado' then (array['C', 'E'])[g + 1] else chr(65 + g) end from generate_series(0, v_n - 1) g)
    and not exists (select 1 from public.answers a where a.option_id = o.id);

  if coalesce(trim(p->>'comentario'), '') <> '' then
    insert into public.question_comments (question_id, body, author_id, status)
    values (v_q, p->>'comentario', p_autor, 'publicado')
    on conflict (question_id) do update set body = excluded.body, status = 'publicado', updated_at = now();
  end if;
  return case when v_novo then 'nova' else 'atualizada' end;
end $$;
revoke all on function public._gravar_questao(jsonb, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Importador (painel /admin/questoes) — professor, revisor ou admin
-- ---------------------------------------------------------------------
create or replace function public.importar_questoes(p_itens jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_item jsonb; v_res text; v_novas int := 0; v_atual int := 0; v_erros jsonb := '[]'::jsonb; v_pos int := 0;
begin
  if not (public.has_role('professor') or public.has_role('revisor')) then
    raise exception 'Apenas professores, revisores ou administradores podem importar questões.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) > 500 then
    raise exception 'Envie uma lista com até 500 questões por vez.' using errcode = '22023';
  end if;
  for v_item in select * from jsonb_array_elements(p_itens) loop
    v_pos := v_pos + 1;
    begin
      v_res := public._gravar_questao(v_item, auth.uid());
      if v_res = 'nova' then v_novas := v_novas + 1; else v_atual := v_atual + 1; end if;
    exception when others then
      v_erros := v_erros || jsonb_build_object('item', v_pos, 'codigo', v_item->>'codigo', 'erro', sqlerrm);
    end;
  end loop;
  insert into public.audit_logs (actor_id, action, entity, details)
  values (auth.uid(), 'importar_questoes', 'questions', jsonb_build_object('novas', v_novas, 'atualizadas', v_atual, 'erros', jsonb_array_length(v_erros)));
  return jsonb_build_object('novas', v_novas, 'atualizadas', v_atual, 'erros', v_erros);
end $$;

-- ---------------------------------------------------------------------
-- 4. Questões importadas (fora do acervo do app) — sem gabarito
-- ---------------------------------------------------------------------
create or replace function public.questoes_extras() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.content_hash, 'disciplina', q.subject_id, 'assunto', coalesce(t.name, 'Geral'), 'tipo', q.kind,
    'banca', coalesce(q.board, 'Veritas'), 'orgao', q.agency, 'ano', coalesce(q.year, extract(year from q.created_at)::int),
    'dificuldade', q.difficulty, 'enunciado', q.statement,
    'alternativas', (select coalesce(jsonb_agg(o.body order by o.label), '[]'::jsonb) from public.question_options o where o.question_id = q.id)
  ) order by q.created_at desc), '[]'::jsonb)
  from public.questions q left join public.topics t on t.id = q.topic_id
  where auth.uid() is not null and q.status = 'publicado' and not q.is_annulled
    and q.content_hash is not null and q.content_hash !~ '^(q-[0-9]{3}|enem-[0-9]{4}-)'
  limit 5000;
$$;

-- Gabarito + comentário: só depois que o próprio aluno respondeu
create or replace function public.correcao_questao(p_codigo text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'gabarito', (select o.label from public.question_options o where o.question_id = q.id and o.is_correct limit 1),
    'comentario', coalesce((select c.body from public.question_comments c where c.question_id = q.id and c.status = 'publicado'), ''))
  from public.questions q
  where q.content_hash = p_codigo
    and exists (select 1 from public.answers a where a.question_id = q.id and a.user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 5. Vídeos das aulas (YouTube) — definidos no painel /admin/videos
-- ---------------------------------------------------------------------
create or replace function public.definir_video_aula(p_codigo text, p_youtube text) returns void
language plpgsql security definer set search_path = public as $$
declare v_l uuid;
begin
  if not public.has_role('professor') then
    raise exception 'Apenas professores ou administradores podem definir vídeos.' using errcode = '42501';
  end if;
  select id into v_l from public.lessons where code = p_codigo;
  if v_l is null then raise exception 'Aula não encontrada (rode a fase 2).' using errcode = 'P0002'; end if;
  delete from public.lesson_assets where lesson_id = v_l and kind = 'video' and provider_ref like 'youtube:%';
  if coalesce(p_youtube, '') = '' then return; end if;
  if p_youtube !~ '^[A-Za-z0-9_-]{11}$' then raise exception 'ID de vídeo do YouTube inválido.' using errcode = '22023'; end if;
  insert into public.lesson_assets (lesson_id, kind, provider_ref) values (v_l, 'video', 'youtube:' || p_youtube);
end $$;

create or replace function public.videos_das_aulas() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(l.code, substr(a.provider_ref, 9)), '{}'::jsonb)
  from public.lesson_assets a join public.lessons l on l.id = a.lesson_id
  where auth.uid() is not null and a.kind = 'video' and a.provider_ref like 'youtube:%' and l.code is not null;
$$;

-- Diagnóstico para o painel
create or replace function public.situacao_acervo() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'veritas', (select count(*) from public.questions where content_hash ~ '^q-[0-9]{3}$' and status = 'publicado'),
    'enem', (select count(*) from public.questions where content_hash ~ '^enem-' and status = 'publicado'),
    'importadas', (select count(*) from public.questions where content_hash !~ '^(q-[0-9]{3}|enem-[0-9]{4}-)' and status = 'publicado'),
    'videos', (select count(*) from public.lesson_assets where kind = 'video' and provider_ref like 'youtube:%'),
    'papeis', (select coalesce(jsonb_agg(role), '[]'::jsonb) from public.user_roles where user_id = auth.uid()))
  where auth.uid() is not null;
$$;

grant execute on function public.importar_questoes(jsonb), public.questoes_extras(), public.correcao_questao(text),
  public.definir_video_aula(text, text), public.videos_das_aulas(), public.situacao_acervo() to authenticated;
revoke execute on function public.importar_questoes(jsonb), public.questoes_extras(), public.correcao_questao(text),
  public.definir_video_aula(text, text), public.videos_das_aulas(), public.situacao_acervo() from anon, public;

-- ---------------------------------------------------------------------
-- 6. Índice das provas do ENEM (INEP, 2009–2023)
--    O texto completo, as imagens e as alternativas ficam no app; o banco guarda
--    código, área, ano e gabarito oficial — o suficiente para corrigir, registrar
--    respostas, estatísticas, simulados e a fixação.
--    Cada item: [codigo, disciplina, assunto, ano, nº de alternativas, gabarito]
-- ---------------------------------------------------------------------
do $$
declare v jsonb; r jsonb;
begin
  v := $ENEM$__INDICE_ENEM__$ENEM$::jsonb;
  for r in select * from jsonb_array_elements(v) loop
    perform public._gravar_questao(jsonb_build_object(
      'codigo', r->>0, 'disciplina', r->>1, 'assunto', r->>2, 'ano', r->>3, 'banca', 'INEP', 'orgao', 'ENEM',
      'enunciado', format('ENEM %s — questão %s (texto completo no acervo do app).', r->>3, split_part(r->>0, '-', 3)),
      'alternativas', (select jsonb_agg('Alternativa ' || chr(65 + g)) from generate_series(0, (r->>4)::int - 1) g),
      'correta', r->>5,
      'comentario', format('Gabarito oficial do INEP: alternativa %s.', r->>5)));
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 7. Tornar-se administrador (rode UMA vez, trocando o e-mail pelo seu):
--
--   insert into public.user_roles (user_id, role)
--   select id, 'admin' from auth.users where email = 'SEU-EMAIL-AQUI'
--   on conflict do nothing;
--
-- Depois, no app: Conta → Segurança → ativar verificação em duas etapas,
-- e acesse /admin.
-- ---------------------------------------------------------------------
select 'Fase 3 instalada' as status,
  (select count(*) from public.questions where content_hash ~ '^enem-') as questoes_enem;
