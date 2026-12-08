-- =====================================================================
-- Veritas UniClass — FASE 2: questões, aulas, simulados e certificados
-- Cole TUDO no SQL Editor do Supabase e clique em Run. Pode rodar de novo
-- sem problema (atualiza o conteúdo, não apaga o histórico dos alunos).
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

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


-- ---------------------------------------------------------------------
-- Carga do acervo
-- ---------------------------------------------------------------------
insert into public.questions (subject_id, topic_id, kind, statement, board, year, difficulty, status, is_original, content_hash) values
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Coesão e coerência' limit 1), 'multipla_escolha', 'Em "O candidato estudou muito; contudo, não foi aprovado", o conectivo "contudo" estabelece relação de:', 'FCC', 2026, 1, 'publicado', true, 'q-001'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Concordância verbal e nominal' limit 1), 'multipla_escolha', 'Assinale a frase em que a concordância verbal está de acordo com a norma-padrão.', 'FCC', 2026, 2, 'publicado', true, 'q-002'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Concordância verbal e nominal' limit 1), 'multipla_escolha', 'Assinale a alternativa em que a concordância nominal está correta.', 'FCC', 2026, 2, 'publicado', true, 'q-003'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Interpretação de texto' limit 1), 'certo_errado', 'Em "Nem todo candidato que estuda muito é aprovado", infere-se que estudar muito é condição suficiente para a aprovação.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-004'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Pontuação' limit 1), 'certo_errado', 'Em "Os candidatos, que estudaram com constância, foram aprovados", as vírgulas indicam que todos os candidatos estudaram com constância.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-005'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Pontuação' limit 1), 'certo_errado', 'Em "Os aprovados no concurso, tomarão posse em março", o emprego da vírgula está correto.', 'Cebraspe', 2026, 1, 'publicado', true, 'q-006'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Regência e crase' limit 1), 'multipla_escolha', 'O acento grave está empregado corretamente em:', 'FCC', 2026, 3, 'publicado', true, 'q-007'),
('portugues', (select id from public.topics where subject_id = 'portugues' and name = 'Regência e crase' limit 1), 'certo_errado', 'A frase "Prefiro estudar do que dormir" está de acordo com a norma-padrão quanto à regência verbal.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-008'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Administração Pública na CF' limit 1), 'certo_errado', 'É vedada a acumulação remunerada de cargos públicos, salvo, havendo compatibilidade de horários, a de dois cargos de professor.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-009'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Direitos e garantias fundamentais' limit 1), 'certo_errado', 'A casa é asilo inviolável do indivíduo, mas nela se pode penetrar, durante a noite, por determinação judicial.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-010'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Direitos e garantias fundamentais' limit 1), 'multipla_escolha', 'Segundo a Constituição Federal, o mandado de segurança coletivo pode ser impetrado por:', 'FCC', 2026, 3, 'publicado', true, 'q-011'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Organização do Estado' limit 1), 'multipla_escolha', 'De acordo com o art. 18 da Constituição Federal, compreendem a organização político-administrativa da República Federativa do Brasil, todos autônomos:', 'FCC', 2026, 1, 'publicado', true, 'q-012'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Poder Judiciário' limit 1), 'certo_errado', 'O Supremo Tribunal Federal compõe-se de onze Ministros, escolhidos dentre cidadãos com mais de trinta e cinco e menos de setenta anos de idade, de notável saber jurídico e reputação ilibada.', 'Cebraspe', 2026, 1, 'publicado', true, 'q-013'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Princípios fundamentais' limit 1), 'multipla_escolha', 'Segundo o art. 1º da Constituição Federal, NÃO é fundamento da República Federativa do Brasil:', 'FCC', 2026, 1, 'publicado', true, 'q-014'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Remédios constitucionais' limit 1), 'multipla_escolha', 'O remédio constitucional adequado para assegurar o conhecimento de informações relativas à pessoa do impetrante, constantes de registros de entidades governamentais, é o:', 'FCC', 2026, 2, 'publicado', true, 'q-015'),
('direito-constitucional', (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Remédios constitucionais' limit 1), 'certo_errado', 'São gratuitas as ações de habeas corpus e habeas data e, na forma da lei, os atos necessários ao exercício da cidadania.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-016'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Agentes públicos' limit 1), 'certo_errado', 'São estáveis após três anos de efetivo exercício os servidores nomeados para cargo de provimento efetivo em virtude de concurso público.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-017'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Atos administrativos' limit 1), 'certo_errado', 'A revogação de ato administrativo ocorre por razões de conveniência e oportunidade e produz efeitos retroativos (ex tunc).', 'Cebraspe', 2026, 3, 'publicado', true, 'q-018'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Atos administrativos' limit 1), 'multipla_escolha', 'NÃO é atributo do ato administrativo:', 'FCC', 2026, 2, 'publicado', true, 'q-019'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Improbidade administrativa' limit 1), 'certo_errado', 'Após a Lei 14.230/2021, somente a conduta dolosa configura ato de improbidade administrativa.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-020'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Licitações (Lei 14.133/2021)' limit 1), 'certo_errado', 'A Lei 14.133/2021 extinguiu as modalidades tomada de preços e convite e criou o diálogo competitivo.', 'Cebraspe', 2026, 4, 'publicado', true, 'q-021'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Licitações (Lei 14.133/2021)' limit 1), 'multipla_escolha', 'Na Lei 14.133/2021, a modalidade de licitação para alienação de bens imóveis ou de bens móveis inservíveis ou legalmente apreendidos a quem oferecer o maior lance é o:', 'FCC', 2026, 2, 'publicado', true, 'q-022'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Poderes administrativos' limit 1), 'multipla_escolha', 'A aplicação de multa a estabelecimento comercial por descumprimento de normas sanitárias é manifestação do poder:', 'FCC', 2026, 2, 'publicado', true, 'q-023'),
('direito-administrativo', (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Princípios da Administração' limit 1), 'multipla_escolha', 'São princípios expressos no caput do art. 37 da Constituição Federal:', 'FCC', 2026, 1, 'publicado', true, 'q-024'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Análise combinatória' limit 1), 'multipla_escolha', 'De quantas maneiras se pode escolher 2 disciplinas, sem importar a ordem, entre 5 disponíveis?', 'FCC', 2026, 3, 'publicado', true, 'q-025'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Análise combinatória' limit 1), 'multipla_escolha', 'Quantos anagramas tem a palavra PROVA?', 'FCC', 2026, 2, 'publicado', true, 'q-026'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Equivalências lógicas' limit 1), 'multipla_escolha', 'A negação de "Se estudo, então sou aprovado" é:', 'FCC', 2026, 3, 'publicado', true, 'q-027'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Equivalências lógicas' limit 1), 'multipla_escolha', 'A proposição "Se chove, então a rua fica molhada" é logicamente equivalente a:', 'FCC', 2026, 2, 'publicado', true, 'q-028'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Porcentagem' limit 1), 'multipla_escolha', 'Um candidato acertou 60% das 50 questões de um simulado. No seguinte, de mesmo tamanho, acertou 6 questões a mais. Seu percentual de acerto passou a ser:', 'FCC', 2026, 2, 'publicado', true, 'q-029'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Porcentagem' limit 1), 'multipla_escolha', 'O preço de um curso subiu 20% e, no mês seguinte, teve desconto de 20%. Em relação ao preço inicial, o preço final:', 'FCC', 2026, 2, 'publicado', true, 'q-030'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Probabilidade' limit 1), 'certo_errado', 'Ao lançar duas moedas honestas, a probabilidade de obter ao menos uma cara é 3/4.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-031'),
('raciocinio-logico', (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Proposições e conectivos' limit 1), 'multipla_escolha', 'Qual das sentenças abaixo é uma proposição lógica?', 'FCC', 2026, 1, 'publicado', true, 'q-032'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Computação em nuvem' limit 1), 'certo_errado', 'No modelo SaaS, o cliente é responsável por gerenciar o sistema operacional dos servidores que executam a aplicação.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-033'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Planilhas eletrônicas' limit 1), 'multipla_escolha', 'Em uma planilha, a fórmula =MÉDIA(A1:A4) com A1=2, A2=4, A3 vazia e A4=6 retorna:', 'FCC', 2026, 3, 'publicado', true, 'q-034'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Planilhas eletrônicas' limit 1), 'multipla_escolha', 'Em uma planilha, a célula A1 contém 6,5. A fórmula =SE(A1>=7;"Aprovado";"Reprovado") retorna:', 'FCC', 2026, 2, 'publicado', true, 'q-035'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Redes e internet' limit 1), 'certo_errado', 'O protocolo HTTPS utiliza criptografia (TLS) para proteger os dados trafegados entre o navegador e o servidor.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-036'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Redes e internet' limit 1), 'multipla_escolha', 'O protocolo utilizado para o ENVIO de mensagens de correio eletrônico é o:', 'FCC', 2026, 2, 'publicado', true, 'q-037'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Segurança da informação' limit 1), 'multipla_escolha', 'O tipo de malware que criptografa os arquivos da vítima e exige pagamento para liberá-los é o:', 'FCC', 2026, 2, 'publicado', true, 'q-038'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Segurança da informação' limit 1), 'certo_errado', 'Phishing é a técnica pela qual o golpista, por meio de mensagens e páginas falsas, induz o usuário a fornecer dados como senhas e números de cartão.', 'Cebraspe', 2026, 1, 'publicado', true, 'q-039'),
('informatica', (select id from public.topics where subject_id = 'informatica' and name = 'Sistemas operacionais' limit 1), 'certo_errado', 'O backup incremental copia apenas os arquivos criados ou alterados desde o último backup, seja ele completo ou incremental.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-040'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Aplicação da lei penal' limit 1), 'certo_errado', 'A lei penal mais benéfica retroage para alcançar fatos anteriores, ainda que decididos por sentença transitada em julgado.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-041'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Aplicação da lei penal' limit 1), 'certo_errado', 'Considera-se praticado o crime no momento da ação ou omissão, ainda que outro seja o momento do resultado.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-042'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Crimes contra a Administração Pública' limit 1), 'certo_errado', 'Comete peculato o funcionário público que se apropria de bem móvel de que tem a posse em razão do cargo.', 'Cebraspe', 2026, 3, 'publicado', true, 'q-043'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Crimes contra a Administração Pública' limit 1), 'multipla_escolha', 'Exigir, para si ou para outrem, direta ou indiretamente, vantagem indevida, em razão da função, caracteriza o crime de:', 'FCC', 2026, 2, 'publicado', true, 'q-044'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Excludentes de ilicitude' limit 1), 'multipla_escolha', 'NÃO é causa excludente de ilicitude prevista no art. 23 do Código Penal:', 'FCC', 2026, 2, 'publicado', true, 'q-045'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Excludentes de ilicitude' limit 1), 'multipla_escolha', 'NÃO é requisito da legítima defesa (art. 25 do CP):', 'FCC', 2026, 3, 'publicado', true, 'q-046'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Teoria do crime' limit 1), 'multipla_escolha', 'Na teoria finalista adotada pelo Código Penal, dolo e culpa integram:', 'FCC', 2026, 4, 'publicado', true, 'q-047'),
('direito-penal', (select id from public.topics where subject_id = 'direito-penal' and name = 'Teoria do crime' limit 1), 'certo_errado', 'Salvo disposição em contrário, pune-se a tentativa com a pena correspondente ao crime consumado, diminuída de um a dois terços.', 'Cebraspe', 2026, 2, 'publicado', true, 'q-048')
on conflict (content_hash) do update set statement = excluded.statement, topic_id = excluded.topic_id, kind = excluded.kind, board = excluded.board, difficulty = excluded.difficulty, status = 'publicado';

insert into public.question_options (question_id, label, body, is_correct)
select q.id, v.label, v.body, v.ok from (values
('q-001', 'A', 'conclusão', false),
('q-001', 'B', 'adversidade', true),
('q-001', 'C', 'causa', false),
('q-001', 'D', 'explicação', false),
('q-002', 'A', 'Fazem dois anos que o edital foi publicado.', false),
('q-002', 'B', 'Houveram muitas inscrições no último dia.', false),
('q-002', 'C', 'Faz dois anos que o edital foi publicado.', true),
('q-002', 'D', 'Existe, na fila, muitos candidatos.', false),
('q-003', 'A', 'É proibido a entrada de pessoas estranhas.', false),
('q-003', 'B', 'É proibida entrada de pessoas estranhas.', false),
('q-003', 'C', 'É proibida a entrada de pessoas estranhas.', true),
('q-003', 'D', 'São proibido a entrada de pessoas estranhas.', false),
('q-004', 'C', 'Certo', false),
('q-004', 'E', 'Errado', true),
('q-005', 'C', 'Certo', true),
('q-005', 'E', 'Errado', false),
('q-006', 'C', 'Certo', false),
('q-006', 'E', 'Errado', true),
('q-007', 'A', 'Ele começou à estudar cedo.', false),
('q-007', 'B', 'Entreguei o recurso à banca examinadora.', true),
('q-007', 'C', 'Fiquei frente à frente com o examinador.', false),
('q-007', 'D', 'Refiro-me à esta questão.', false),
('q-008', 'C', 'Certo', false),
('q-008', 'E', 'Errado', true),
('q-009', 'C', 'Certo', true),
('q-009', 'E', 'Errado', false),
('q-010', 'C', 'Certo', false),
('q-010', 'E', 'Errado', true),
('q-011', 'A', 'qualquer cidadão', false),
('q-011', 'B', 'partido político com representação no Congresso Nacional', true),
('q-011', 'C', 'Ministério Público, exclusivamente', false),
('q-011', 'D', 'qualquer pessoa jurídica de direito privado', false),
('q-012', 'A', 'a União, os Estados, o Distrito Federal e os Municípios', true),
('q-012', 'B', 'a União, os Estados e os Territórios', false),
('q-012', 'C', 'a União, os Estados, o Distrito Federal, os Municípios e os Territórios', false),
('q-012', 'D', 'apenas a União e os Estados', false),
('q-013', 'C', 'Certo', true),
('q-013', 'E', 'Errado', false),
('q-014', 'A', 'a soberania', false),
('q-014', 'B', 'a cidadania', false),
('q-014', 'C', 'a dignidade da pessoa humana', false),
('q-014', 'D', 'a erradicação da pobreza', true),
('q-014', 'E', 'o pluralismo político', false),
('q-015', 'A', 'mandado de segurança', false),
('q-015', 'B', 'habeas data', true),
('q-015', 'C', 'mandado de injunção', false),
('q-015', 'D', 'habeas corpus', false),
('q-015', 'E', 'ação popular', false),
('q-016', 'C', 'Certo', true),
('q-016', 'E', 'Errado', false),
('q-017', 'C', 'Certo', true),
('q-017', 'E', 'Errado', false),
('q-018', 'C', 'Certo', false),
('q-018', 'E', 'Errado', true),
('q-019', 'A', 'presunção de legitimidade', false),
('q-019', 'B', 'imperatividade', false),
('q-019', 'C', 'autoexecutoriedade', false),
('q-019', 'D', 'competência', true),
('q-020', 'C', 'Certo', true),
('q-020', 'E', 'Errado', false),
('q-021', 'C', 'Certo', true),
('q-021', 'E', 'Errado', false),
('q-022', 'A', 'pregão', false),
('q-022', 'B', 'concurso', false),
('q-022', 'C', 'leilão', true),
('q-022', 'D', 'diálogo competitivo', false),
('q-023', 'A', 'hierárquico', false),
('q-023', 'B', 'disciplinar', false),
('q-023', 'C', 'de polícia', true),
('q-023', 'D', 'regulamentar', false),
('q-024', 'A', 'legalidade, impessoalidade, moralidade, publicidade e eficiência', true),
('q-024', 'B', 'legalidade, razoabilidade, moralidade, publicidade e eficiência', false),
('q-024', 'C', 'supremacia do interesse público, legalidade e eficiência', false),
('q-024', 'D', 'legalidade, impessoalidade, motivação e publicidade', false),
('q-025', 'A', '10', true),
('q-025', 'B', '20', false),
('q-025', 'C', '25', false),
('q-025', 'D', '120', false),
('q-026', 'A', '24', false),
('q-026', 'B', '60', false),
('q-026', 'C', '120', true),
('q-026', 'D', '720', false),
('q-027', 'A', 'Se não estudo, então não sou aprovado.', false),
('q-027', 'B', 'Estudo e não sou aprovado.', true),
('q-027', 'C', 'Não estudo ou sou aprovado.', false),
('q-027', 'D', 'Não estudo e não sou aprovado.', false),
('q-028', 'A', 'Se a rua fica molhada, então chove.', false),
('q-028', 'B', 'Se a rua não fica molhada, então não chove.', true),
('q-028', 'C', 'Chove e a rua não fica molhada.', false),
('q-028', 'D', 'Se não chove, então a rua não fica molhada.', false),
('q-029', 'A', '66%', false),
('q-029', 'B', '70%', false),
('q-029', 'C', '72%', true),
('q-029', 'D', '75%', false),
('q-030', 'A', 'ficou igual', false),
('q-030', 'B', 'caiu 4%', true),
('q-030', 'C', 'subiu 4%', false),
('q-030', 'D', 'caiu 2%', false),
('q-031', 'C', 'Certo', true),
('q-031', 'E', 'Errado', false),
('q-032', 'A', 'Que dia lindo!', false),
('q-032', 'B', 'Estude todos os dias.', false),
('q-032', 'C', 'Brasília é a capital do Brasil.', true),
('q-032', 'D', 'Será que vai chover?', false),
('q-033', 'C', 'Certo', false),
('q-033', 'E', 'Errado', true),
('q-034', 'A', '3', false),
('q-034', 'B', '4', true),
('q-034', 'C', '6', false),
('q-034', 'D', '12', false),
('q-035', 'A', 'Aprovado', false),
('q-035', 'B', 'Reprovado', true),
('q-035', 'C', '6,5', false),
('q-035', 'D', '#VALOR!', false),
('q-036', 'C', 'Certo', true),
('q-036', 'E', 'Errado', false),
('q-037', 'A', 'POP3', false),
('q-037', 'B', 'IMAP', false),
('q-037', 'C', 'SMTP', true),
('q-037', 'D', 'FTP', false),
('q-038', 'A', 'spyware', false),
('q-038', 'B', 'ransomware', true),
('q-038', 'C', 'worm', false),
('q-038', 'D', 'adware', false),
('q-039', 'C', 'Certo', true),
('q-039', 'E', 'Errado', false),
('q-040', 'C', 'Certo', true),
('q-040', 'E', 'Errado', false),
('q-041', 'C', 'Certo', true),
('q-041', 'E', 'Errado', false),
('q-042', 'C', 'Certo', true),
('q-042', 'E', 'Errado', false),
('q-043', 'C', 'Certo', true),
('q-043', 'E', 'Errado', false),
('q-044', 'A', 'corrupção passiva', false),
('q-044', 'B', 'concussão', true),
('q-044', 'C', 'prevaricação', false),
('q-044', 'D', 'peculato', false),
('q-045', 'A', 'estado de necessidade', false),
('q-045', 'B', 'legítima defesa', false),
('q-045', 'C', 'estrito cumprimento de dever legal', false),
('q-045', 'D', 'coação moral irresistível', true),
('q-046', 'A', 'agressão injusta', false),
('q-046', 'B', 'agressão atual ou iminente', false),
('q-046', 'C', 'uso moderado dos meios necessários', false),
('q-046', 'D', 'perigo atual que o agente não provocou por sua vontade', true),
('q-047', 'A', 'a culpabilidade', false),
('q-047', 'B', 'a tipicidade (conduta)', true),
('q-047', 'C', 'a ilicitude', false),
('q-047', 'D', 'a punibilidade', false),
('q-048', 'C', 'Certo', true),
('q-048', 'E', 'Errado', false)
) as v(code, label, body, ok) join public.questions q on q.content_hash = v.code
on conflict (question_id, label) do update set body = excluded.body, is_correct = excluded.is_correct;

insert into public.question_comments (question_id, body, status)
select q.id, v.body, 'publicado' from (values
('q-001', '"Contudo" é conjunção adversativa (como mas, porém, todavia, entretanto): introduz ideia que contraria a expectativa criada pela oração anterior.'),
('q-002', 'O verbo "fazer" indicando tempo decorrido é impessoal e fica no singular: "Faz dois anos". "Haver" no sentido de existir também é impessoal ("Houve muitas inscrições"), e "existir" concorda com o sujeito: "Existem muitos candidatos".'),
('q-003', 'Expressões como "é proibido", "é necessário" e "é bom" ficam invariáveis quando o substantivo vem sem determinante ("É proibido entrada"). Havendo artigo, o adjetivo concorda com o substantivo: "É proibida a entrada".'),
('q-004', '"Nem todo" nega a universalidade: existe ao menos um candidato que estuda muito e não é aprovado. Logo, estudar muito não é condição suficiente.'),
('q-005', 'A oração adjetiva entre vírgulas é explicativa: atribui a característica a todo o conjunto. Sem as vírgulas, seria restritiva — só os que estudaram com constância teriam sido aprovados.'),
('q-006', 'Não se separa o sujeito ("Os aprovados no concurso") do verbo ("tomarão") por vírgula, ainda que o sujeito seja longo. A vírgula é incorreta.'),
('q-007', 'Há crase quando a preposição "a" (exigida por "entregar algo a alguém") encontra o artigo "a" de "a banca". Não há crase antes de verbo (à estudar), em expressões com palavras repetidas (frente a frente) nem antes de pronome demonstrativo "esta".'),
('q-008', 'O verbo "preferir" rege a preposição "a": prefere-se uma coisa A outra. Forma correta: "Prefiro estudar a dormir". Também não se usa "mais" nem "do que" com esse verbo.'),
('q-009', 'Art. 37, XVI: a regra é a vedação, com exceções para dois cargos de professor; um de professor com outro técnico ou científico; e dois cargos ou empregos privativos de profissionais de saúde com profissões regulamentadas — sempre com compatibilidade de horários.'),
('q-010', 'Pelo art. 5º, XI, sem consentimento do morador só se entra em caso de flagrante delito, desastre ou para prestar socorro (a qualquer hora) ou, durante o DIA, por determinação judicial. À noite, ordem judicial não autoriza a entrada.'),
('q-011', 'Art. 5º, LXX: podem impetrar o MS coletivo (a) partido político com representação no Congresso Nacional e (b) organização sindical, entidade de classe ou associação legalmente constituída e em funcionamento há pelo menos um ano, em defesa dos interesses de seus membros ou associados.'),
('q-012', 'São entes federativos autônomos a União, os Estados, o DF e os Municípios (art. 18, caput). Os Territórios Federais integram a União e não são entes federativos (art. 18, § 2º).'),
('q-013', 'Literalidade do art. 101 da CF (redação da EC 122/2022, que elevou o limite para menos de 70 anos). Os Ministros são nomeados pelo Presidente da República após aprovação da escolha pela maioria absoluta do Senado.'),
('q-014', 'Erradicar a pobreza e a marginalização é OBJETIVO fundamental (art. 3º, III). Os fundamentos (art. 1º) são: soberania, cidadania, dignidade da pessoa humana, valores sociais do trabalho e da livre iniciativa e pluralismo político (mnemônico SO-CI-DI-VA-PLU).'),
('q-015', 'O habeas data (art. 5º, LXXII) garante acesso e retificação de dados da própria pessoa em registros de entidades governamentais ou de caráter público.'),
('q-016', 'Literalidade do art. 5º, LXXVII, da CF. Atenção: a ação popular é isenta de custas e do ônus da sucumbência, salvo comprovada má-fé (art. 5º, LXXIII) — regra diferente.'),
('q-017', 'Art. 41 da CF, com redação da EC 19/1998. Como condição para a aquisição da estabilidade, é obrigatória a avaliação especial de desempenho por comissão instituída para essa finalidade (§ 4º).'),
('q-018', 'A revogação atinge ato válido por conveniência e oportunidade e produz efeitos prospectivos (ex nunc). Quem retroage é, em regra, a anulação de ato ilegal.'),
('q-019', 'Competência é ELEMENTO (requisito) do ato, ao lado de finalidade, forma, motivo e objeto. Atributos são características: presunção de legitimidade e veracidade, imperatividade, autoexecutoriedade e tipicidade.'),
('q-020', 'A Lei 14.230/2021 alterou a Lei 8.429/1992 e passou a exigir dolo para todas as modalidades de improbidade (art. 1º, §§ 1º a 3º). A modalidade culposa, antes prevista para dano ao erário, deixou de existir.'),
('q-021', 'As modalidades da Lei 14.133/2021 são pregão, concorrência, concurso, leilão e diálogo competitivo. Tomada de preços e convite deixaram de existir.'),
('q-022', 'Leilão (art. 6º, XL). Pregão é para bens e serviços comuns; concurso, para trabalho técnico, científico ou artístico; diálogo competitivo, para contratações inovadoras em que a Administração dialoga com licitantes previamente selecionados.'),
('q-023', 'O poder de polícia limita a liberdade e a propriedade em favor do interesse público e alcança particulares em geral. O poder disciplinar alcança quem tem vínculo especial com a Administração (servidores, contratados).'),
('q-024', 'O caput do art. 37 traz o LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência (esta incluída pela EC 19/1998). Razoabilidade, motivação e supremacia do interesse público são princípios implícitos ou de outras leis.'),
('q-025', 'Combinação C(5,2) = 5!/(2!·3!) = 10. A ordem não importa, então não é arranjo (que daria 20).'),
('q-026', 'PROVA tem 5 letras distintas: permutação simples P5 = 5! = 5 × 4 × 3 × 2 × 1 = 120.'),
('q-027', 'A negação de "p → q" é "p ∧ ¬q": basta que o antecedente ocorra e o consequente não. Logo: "Estudo e não sou aprovado".'),
('q-028', 'Contrapositiva: p → q equivale a ¬q → ¬p. As alternativas A e D são a recíproca e a inversa, que NÃO são equivalentes; C é a negação.'),
('q-029', '60% de 50 = 30 acertos. Com 6 a mais: 36/50 = 0,72 = 72%.'),
('q-030', 'Aumentos e descontos sucessivos se multiplicam: 1,20 × 0,80 = 0,96. O preço final é 96% do inicial, ou seja, caiu 4%.'),
('q-031', 'Espaço amostral: CC, CK, KC, KK. Só KK não tem cara: 1 − 1/4 = 3/4.'),
('q-032', 'Proposição é sentença declarativa à qual se pode atribuir um valor lógico (V ou F). Exclamações, ordens e perguntas não são proposições.'),
('q-033', 'No SaaS o provedor gerencia toda a pilha; o cliente apenas usa o software. Gerenciar o SO é responsabilidade do cliente no IaaS.'),
('q-034', 'MÉDIA ignora células vazias: (2+4+6)/3 = 4. Se A3 contivesse 0, o resultado seria 3.'),
('q-035', 'A função SE testa a condição (A1>=7). Como 6,5 não é maior ou igual a 7, o teste é falso e a função retorna o terceiro argumento: "Reprovado".'),
('q-036', 'HTTPS é o HTTP sobre TLS: garante confidencialidade e integridade no transporte e autentica o servidor por certificado digital.'),
('q-037', 'SMTP envia mensagens. POP3 e IMAP são usados para RECEBER/acessar as mensagens (o IMAP mantém no servidor). FTP transfere arquivos.'),
('q-038', 'Ransomware sequestra os dados (criptografia) e cobra resgate. Backups offline e atualizações são a principal defesa.'),
('q-039', 'Phishing explora a engenharia social: o usuário acredita estar em um site ou falando com instituição legítima. Desconfie de links recebidos e confira o endereço antes de digitar dados.'),
('q-040', 'Incremental: desde o último backup de qualquer tipo. Diferencial: tudo o que mudou desde o último backup COMPLETO. O incremental é mais rápido de fazer; o diferencial, mais rápido de restaurar.'),
('q-041', 'Art. 5º, XL, da CF e art. 2º, parágrafo único, do CP: a lei posterior que favorece o agente aplica-se aos fatos anteriores, mesmo após o trânsito em julgado.'),
('q-042', 'Art. 4º do CP: teoria da atividade quanto ao TEMPO do crime. Quanto ao LUGAR, o CP adota a teoria da ubiquidade (art. 6º). Mnemônico: LUTA — Lugar: Ubiquidade; Tempo: Atividade.'),
('q-043', 'É o peculato-apropriação (art. 312, caput, do CP).'),
('q-044', 'Concussão (art. 316): o verbo é EXIGIR. Na corrupção passiva (art. 317) o funcionário SOLICITA, RECEBE ou ACEITA promessa de vantagem. Prevaricação é retardar ou deixar de praticar ato para satisfazer interesse pessoal.'),
('q-045', 'A coação moral irresistível exclui a CULPABILIDADE (inexigibilidade de conduta diversa, art. 22). As excludentes de ilicitude do art. 23 são estado de necessidade, legítima defesa, estrito cumprimento de dever legal e exercício regular de direito.'),
('q-046', '"Perigo atual que não provocou por sua vontade" é requisito do ESTADO DE NECESSIDADE (art. 24). A legítima defesa exige agressão injusta, atual ou iminente, a direito próprio ou alheio, repelida com uso moderado dos meios necessários.'),
('q-047', 'No finalismo, dolo e culpa migram da culpabilidade para a conduta, elemento do fato típico. A culpabilidade fica com imputabilidade, potencial consciência da ilicitude e exigibilidade de conduta diversa.'),
('q-048', 'Art. 14, parágrafo único, do CP. Quanto mais perto da consumação o agente chegou, menor a redução.')
) as v(code, body) join public.questions q on q.content_hash = v.code
on conflict (question_id) do update set body = excluded.body, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('constitucional-tribunais', 'Direito Constitucional para Tribunais', 'Dos princípios fundamentais aos remédios constitucionais, no padrão FCC e Cebraspe.', 'tribunais', 15, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Fundamentos', 1, 'constitucional-tribunais/m1' from public.courses where slug = 'constitucional-tribunais'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Princípios fundamentais' limit 1), 'Princípios fundamentais', 1, 18, 'publicado', 'constitucional-tribunais/a1' from public.modules m where m.code = 'constitucional-tribunais/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Administração Pública na CF' limit 1), 'Administração Pública na Constituição', 2, 20, 'publicado', 'constitucional-tribunais/a2' from public.modules m where m.code = 'constitucional-tribunais/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Direitos e garantias', 2, 'constitucional-tribunais/m2' from public.courses where slug = 'constitucional-tribunais'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Direitos e garantias fundamentais' limit 1), 'Direitos e garantias fundamentais', 1, 22, 'publicado', 'constitucional-tribunais/a3' from public.modules m where m.code = 'constitucional-tribunais/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Remédios constitucionais' limit 1), 'Remédios constitucionais', 2, 20, 'publicado', 'constitucional-tribunais/a4' from public.modules m where m.code = 'constitucional-tribunais/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Estado, Poderes e nacionalidade', 3, 'constitucional-tribunais/m3' from public.courses where slug = 'constitucional-tribunais'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Organização do Estado' limit 1), 'Organização do Estado e repartição de competências', 1, 22, 'publicado', 'constitucional-tribunais/a5' from public.modules m where m.code = 'constitucional-tribunais/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Poder Judiciário' limit 1), 'Poder Judiciário e funções essenciais à Justiça', 2, 20, 'publicado', 'constitucional-tribunais/a6' from public.modules m where m.code = 'constitucional-tribunais/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-constitucional' and name = 'Nacionalidade e direitos políticos' limit 1), 'Nacionalidade e direitos políticos', 3, 20, 'publicado', 'constitucional-tribunais/a7' from public.modules m where m.code = 'constitucional-tribunais/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('portugues-concursos', 'Português para Concursos', 'Gramática aplicada e interpretação: o que mais cai, com as pegadinhas das bancas.', 'tribunais', 14, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Gramática essencial', 1, 'portugues-concursos/m1' from public.courses where slug = 'portugues-concursos'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Concordância verbal e nominal' limit 1), 'Concordância verbal e nominal', 1, 20, 'publicado', 'portugues-concursos/a1' from public.modules m where m.code = 'portugues-concursos/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Regência e crase' limit 1), 'Regência e crase', 2, 22, 'publicado', 'portugues-concursos/a2' from public.modules m where m.code = 'portugues-concursos/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Texto', 2, 'portugues-concursos/m2' from public.courses where slug = 'portugues-concursos'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Pontuação' limit 1), 'Pontuação', 1, 16, 'publicado', 'portugues-concursos/a3' from public.modules m where m.code = 'portugues-concursos/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Coesão e coerência' limit 1), 'Interpretação e coesão', 2, 18, 'publicado', 'portugues-concursos/a4' from public.modules m where m.code = 'portugues-concursos/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Gramática avançada e reescrita', 3, 'portugues-concursos/m3' from public.courses where slug = 'portugues-concursos'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Interpretação de texto' limit 1), 'Interpretação e reescrita no estilo Cebraspe', 1, 22, 'publicado', 'portugues-concursos/a5' from public.modules m where m.code = 'portugues-concursos/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Colocação pronominal' limit 1), 'Classes de palavras e colocação pronominal', 2, 20, 'publicado', 'portugues-concursos/a6' from public.modules m where m.code = 'portugues-concursos/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Ortografia e acentuação' limit 1), 'Ortografia, acentuação e hífen', 3, 18, 'publicado', 'portugues-concursos/a7' from public.modules m where m.code = 'portugues-concursos/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'portugues' and name = 'Sintaxe da oração e do período' limit 1), 'Sintaxe do período e semântica', 4, 22, 'publicado', 'portugues-concursos/a8' from public.modules m where m.code = 'portugues-concursos/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('administrativo-essencial', 'Direito Administrativo Essencial', 'Princípios, atos, poderes e a nova Lei de Licitações, direto ao ponto.', 'tribunais', 13, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Base', 1, 'administrativo-essencial/m1' from public.courses where slug = 'administrativo-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Princípios da Administração' limit 1), 'Princípios da Administração', 1, 16, 'publicado', 'administrativo-essencial/a1' from public.modules m where m.code = 'administrativo-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Atos administrativos' limit 1), 'Atos administrativos', 2, 22, 'publicado', 'administrativo-essencial/a2' from public.modules m where m.code = 'administrativo-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Atuação', 2, 'administrativo-essencial/m2' from public.courses where slug = 'administrativo-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Poderes administrativos' limit 1), 'Poderes administrativos', 1, 18, 'publicado', 'administrativo-essencial/a3' from public.modules m where m.code = 'administrativo-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Licitações (Lei 14.133/2021)' limit 1), 'Licitações — Lei 14.133/2021', 2, 24, 'publicado', 'administrativo-essencial/a4' from public.modules m where m.code = 'administrativo-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Agentes, responsabilidade e processo', 3, 'administrativo-essencial/m3' from public.courses where slug = 'administrativo-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Improbidade administrativa' limit 1), 'Agentes públicos e improbidade administrativa', 1, 22, 'publicado', 'administrativo-essencial/a5' from public.modules m where m.code = 'administrativo-essencial/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Responsabilidade civil do Estado' limit 1), 'Responsabilidade civil do Estado e serviços públicos', 2, 22, 'publicado', 'administrativo-essencial/a6' from public.modules m where m.code = 'administrativo-essencial/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-administrativo' and name = 'Processo administrativo (Lei 9.784/1999)' limit 1), 'Processo administrativo federal (Lei 9.784/1999)', 3, 22, 'publicado', 'administrativo-essencial/a7' from public.modules m where m.code = 'administrativo-essencial/m3'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('raciocinio-logico-essencial', 'Raciocínio Lógico Essencial', 'Lógica proposicional e matemática básica para quem tem medo de exatas.', 'tribunais', 10, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Lógica', 1, 'raciocinio-logico-essencial/m1' from public.courses where slug = 'raciocinio-logico-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Proposições e conectivos' limit 1), 'Proposições e conectivos', 1, 18, 'publicado', 'raciocinio-logico-essencial/a1' from public.modules m where m.code = 'raciocinio-logico-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Equivalências lógicas' limit 1), 'Equivalências e negações', 2, 20, 'publicado', 'raciocinio-logico-essencial/a2' from public.modules m where m.code = 'raciocinio-logico-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Matemática', 2, 'raciocinio-logico-essencial/m2' from public.courses where slug = 'raciocinio-logico-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Porcentagem' limit 1), 'Porcentagem', 1, 16, 'publicado', 'raciocinio-logico-essencial/a3' from public.modules m where m.code = 'raciocinio-logico-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Probabilidade' limit 1), 'Contagem e probabilidade', 2, 22, 'publicado', 'raciocinio-logico-essencial/a4' from public.modules m where m.code = 'raciocinio-logico-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Análise combinatória' limit 1), 'Análise combinatória', 3, 22, 'publicado', 'raciocinio-logico-essencial/a5' from public.modules m where m.code = 'raciocinio-logico-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'raciocinio-logico' and name = 'Porcentagem' limit 1), 'Razão, proporção, regra de três e porcentagem', 4, 20, 'publicado', 'raciocinio-logico-essencial/a6' from public.modules m where m.code = 'raciocinio-logico-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('informatica-concursos', 'Informática para Concursos', 'Segurança, redes, nuvem e sistemas operacionais sem decoreba.', 'policial', 9, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Essencial', 1, 'informatica-concursos/m1' from public.courses where slug = 'informatica-concursos'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'informatica' and name = 'Segurança da informação' limit 1), 'Segurança da informação', 1, 20, 'publicado', 'informatica-concursos/a1' from public.modules m where m.code = 'informatica-concursos/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'informatica' and name = 'Redes e internet' limit 1), 'Redes, internet e nuvem', 2, 18, 'publicado', 'informatica-concursos/a2' from public.modules m where m.code = 'informatica-concursos/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Aplicativos e ferramentas', 2, 'informatica-concursos/m2' from public.courses where slug = 'informatica-concursos'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'informatica' and name = 'Planilhas eletrônicas' limit 1), 'Planilhas eletrônicas: fórmulas e funções', 1, 22, 'publicado', 'informatica-concursos/a3' from public.modules m where m.code = 'informatica-concursos/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'informatica' and name = 'Sistemas operacionais' limit 1), 'Sistemas operacionais e editores de texto', 2, 22, 'publicado', 'informatica-concursos/a4' from public.modules m where m.code = 'informatica-concursos/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'informatica' and name = 'Correio eletrônico e navegadores' limit 1), 'Correio eletrônico, navegadores e backup', 3, 20, 'publicado', 'informatica-concursos/a5' from public.modules m where m.code = 'informatica-concursos/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('penal-essencial', 'Direito Penal Essencial', 'Aplicação da lei penal, crime e excludentes para carreiras policiais.', 'policial', 9, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Parte geral', 1, 'penal-essencial/m1' from public.courses where slug = 'penal-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-penal' and name = 'Aplicação da lei penal' limit 1), 'Aplicação da lei penal', 1, 18, 'publicado', 'penal-essencial/a1' from public.modules m where m.code = 'penal-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-penal' and name = 'Excludentes de ilicitude' limit 1), 'Teoria do crime e excludentes', 2, 22, 'publicado', 'penal-essencial/a2' from public.modules m where m.code = 'penal-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Punibilidade e crimes em espécie', 2, 'penal-essencial/m2' from public.courses where slug = 'penal-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-penal' and name = 'Extinção da punibilidade' limit 1), 'Extinção da punibilidade e prescrição', 1, 22, 'publicado', 'penal-essencial/a3' from public.modules m where m.code = 'penal-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-penal' and name = 'Crimes contra a pessoa' limit 1), 'Crimes contra a pessoa', 2, 22, 'publicado', 'penal-essencial/a4' from public.modules m where m.code = 'penal-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'direito-penal' and name = 'Crimes contra o patrimônio' limit 1), 'Crimes contra o patrimônio e contra a Administração Pública', 3, 22, 'publicado', 'penal-essencial/a5' from public.modules m where m.code = 'penal-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('enem-matematica-essencial', 'ENEM — Matemática e suas Tecnologias', 'Os temas que mais caem na prova de Matemática do ENEM, com estratégia de leitura e treino com questões oficiais do INEP.', 'enem', 5, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Números, proporção e estatística', 1, 'enem-matematica-essencial/m1' from public.courses where slug = 'enem-matematica-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-matematica' and name = 'Razão, proporção e porcentagem' limit 1), 'Razão, proporção, porcentagem e escala', 1, 25, 'publicado', 'enem-matematica-essencial/a1' from public.modules m where m.code = 'enem-matematica-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-matematica' and name = 'Estatística: médias e gráficos' limit 1), 'Estatística: médias, mediana, moda e gráficos', 2, 22, 'publicado', 'enem-matematica-essencial/a2' from public.modules m where m.code = 'enem-matematica-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Geometria, contagem e probabilidade', 2, 'enem-matematica-essencial/m2' from public.courses where slug = 'enem-matematica-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-matematica' and name = 'Geometria plana' limit 1), 'Geometria plana e espacial no cotidiano', 1, 25, 'publicado', 'enem-matematica-essencial/a3' from public.modules m where m.code = 'enem-matematica-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-matematica' and name = 'Probabilidade e contagem' limit 1), 'Contagem e probabilidade', 2, 22, 'publicado', 'enem-matematica-essencial/a4' from public.modules m where m.code = 'enem-matematica-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('enem-natureza-essencial', 'ENEM — Ciências da Natureza', 'Biologia, Física e Química nos temas mais recorrentes do ENEM, com foco em interpretação de situações reais e treino com questões oficiais.', 'enem', 5, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Biologia', 1, 'enem-natureza-essencial/m1' from public.courses where slug = 'enem-natureza-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-natureza' and name = 'Ecologia e meio ambiente' limit 1), 'Ecologia e problemas ambientais', 1, 25, 'publicado', 'enem-natureza-essencial/a1' from public.modules m where m.code = 'enem-natureza-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-natureza' and name = 'Genética, evolução e biotecnologia' limit 1), 'Genética, evolução e biotecnologia', 2, 25, 'publicado', 'enem-natureza-essencial/a2' from public.modules m where m.code = 'enem-natureza-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Física e Química', 2, 'enem-natureza-essencial/m2' from public.courses where slug = 'enem-natureza-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-natureza' and name = 'Física: eletricidade, ondas e óptica' limit 1), 'Física: energia, eletricidade e ondas', 1, 25, 'publicado', 'enem-natureza-essencial/a3' from public.modules m where m.code = 'enem-natureza-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-natureza' and name = 'Química: substâncias e reações' limit 1), 'Química: reações, soluções e química orgânica', 2, 25, 'publicado', 'enem-natureza-essencial/a4' from public.modules m where m.code = 'enem-natureza-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('enem-humanas-essencial', 'ENEM — Ciências Humanas', 'História, Geografia, Filosofia e Sociologia nos eixos mais cobrados do ENEM, com leitura de documentos e treino com questões oficiais.', 'enem', 5, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'História', 1, 'enem-humanas-essencial/m1' from public.courses where slug = 'enem-humanas-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-humanas' and name = 'História do Brasil' limit 1), 'História do Brasil: da Colônia à redemocratização', 1, 25, 'publicado', 'enem-humanas-essencial/a1' from public.modules m where m.code = 'enem-humanas-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-humanas' and name = 'História geral' limit 1), 'História geral: Antiguidade ao mundo contemporâneo', 2, 25, 'publicado', 'enem-humanas-essencial/a2' from public.modules m where m.code = 'enem-humanas-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Geografia, Filosofia e Sociologia', 2, 'enem-humanas-essencial/m2' from public.courses where slug = 'enem-humanas-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-humanas' and name = 'Geografia física e ambiental' limit 1), 'Geografia: natureza, espaço e sociedade', 1, 25, 'publicado', 'enem-humanas-essencial/a3' from public.modules m where m.code = 'enem-humanas-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-humanas' and name = 'Filosofia' limit 1), 'Filosofia e Sociologia para o ENEM', 2, 25, 'publicado', 'enem-humanas-essencial/a4' from public.modules m where m.code = 'enem-humanas-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

insert into public.courses (slug, title, description, area_id, workload_hours, status) values ('enem-linguagens-essencial', 'ENEM — Linguagens e Códigos', 'Interpretação, gêneros textuais, variação linguística, literatura e artes, com estratégia de leitura e treino com questões oficiais.', 'enem', 4, 'publicado')
on conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Leitura e língua', 1, 'enem-linguagens-essencial/m1' from public.courses where slug = 'enem-linguagens-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-linguagens' and name = 'Gêneros textuais e comunicação' limit 1), 'Gêneros textuais e funções da linguagem', 1, 22, 'publicado', 'enem-linguagens-essencial/a1' from public.modules m where m.code = 'enem-linguagens-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-linguagens' and name = 'Variação linguística e gramática' limit 1), 'Variação linguística e recursos expressivos', 2, 20, 'publicado', 'enem-linguagens-essencial/a2' from public.modules m where m.code = 'enem-linguagens-essencial/m1'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.modules (course_id, title, position, code) select id, 'Literatura e artes', 2, 'enem-linguagens-essencial/m2' from public.courses where slug = 'enem-linguagens-essencial'
on conflict (code) do update set title = excluded.title, position = excluded.position;
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-linguagens' and name = 'Literatura' limit 1), 'Literatura brasileira: escolas e autores', 1, 25, 'publicado', 'enem-linguagens-essencial/a3' from public.modules m where m.code = 'enem-linguagens-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';
insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = 'enem-linguagens' and name = 'Artes, corpo e cultura' limit 1), 'Artes, corpo e cultura', 2, 20, 'publicado', 'enem-linguagens-essencial/a4' from public.modules m where m.code = 'enem-linguagens-essencial/m2'
on conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';

select 'Fase 2 instalada: ' || (select count(*) from public.questions where status = 'publicado') || ' questões, ' || (select count(*) from public.lessons where code is not null) || ' aulas.' as resultado;
