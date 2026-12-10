-- =====================================================================
-- Veritas UniClass — FASE 8: ajustes de desempenho para produção
-- Rode depois das fases 2 a 7. Pode rodar mais de uma vez.
--
-- O que muda:
--  1. Estatística por alternativa ("quantos marcaram cada letra"): deixa de
--     varrer TODAS as respostas da plataforma a cada questão respondida.
--  2. Índices que faltavam para as consultas por aluno e para a rotina de
--     domínio por assunto (pg_cron, a cada minuto).
--  3. Atualiza as estatísticas do planejador de consultas.
-- Nenhum dado é alterado ou apagado.
-- =====================================================================

-- 1) Índices -----------------------------------------------------------
-- Contagem por alternativa (estatistica_questao) e chave estrangeira option_id
create index if not exists answers_option_idx on public.answers (option_id);
-- Rotina de domínio por assunto: "respostas dos últimos 2 minutos"
create index if not exists answers_answered_at_idx on public.answers (answered_at);
-- Trigger de revisão: "este aluno já tem cartão desta questão?"
create index if not exists srs_user_question_idx on public.srs_cards (user_id, question_id);
-- Progresso do aluno (meu_progresso): simulados feitos
create index if not exists attempts_user_idx on public.simulation_attempts (user_id, finished_at desc);
-- Sessões de estudo e notificações por aluno
create index if not exists study_sessions_user_idx on public.study_sessions (user_id, started_at desc);
create index if not exists notifications_user_idx on public.notifications (user_id);

-- 2) Estatística por alternativa, contando só as respostas desta questão ---
create or replace function public.estatistica_questao(p_codigo text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(o.label, (select count(*) from public.answers a where a.option_id = o.id)), '{}'::jsonb)
  from public.questions q join public.question_options o on o.question_id = q.id
  where q.content_hash = p_codigo;
$$;
revoke execute on function public.estatistica_questao(text) from public, anon;
grant execute on function public.estatistica_questao(text) to authenticated;

-- 3) Estatísticas do planejador ----------------------------------------
analyze public.answers;
analyze public.srs_cards;
analyze public.questions;
analyze public.question_options;

select 'fase 8 instalada' as status,
  (select count(*) from pg_indexes where schemaname = 'public' and indexname in
    ('answers_option_idx', 'answers_answered_at_idx', 'srs_user_question_idx', 'attempts_user_idx', 'study_sessions_user_idx', 'notifications_user_idx')) as indices_criados;

-- 4) LGPD: exclusão de conta ------------------------------------------
-- As tabelas de histórico (respostas, XP, eventos, certificados) são protegidas
-- contra alteração. A proteção passa a liberar só a exclusão em cascata que
-- acontece quando a própria conta do aluno é apagada.
create or replace function public.forbid_mutation() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare v_dono text;
begin
  if tg_op = 'DELETE' then
    v_dono := to_jsonb(old) ->> 'user_id';
    if v_dono is not null and not exists (select 1 from auth.users u where u.id = v_dono::uuid) then
      return old;
    end if;
  end if;
  -- Log de auditoria: só anonimiza o autor quando a conta dele é apagada (on delete set null)
  if tg_op = 'UPDATE' and tg_table_name = 'audit_logs' and (to_jsonb(old) ->> 'actor_id') is not null
     and (to_jsonb(new) ->> 'actor_id') is null and (to_jsonb(old) - 'actor_id') = (to_jsonb(new) - 'actor_id')
     and not exists (select 1 from auth.users u where u.id = (to_jsonb(old) ->> 'actor_id')::uuid) then
    return new;
  end if;
  raise exception 'Tabela % é append-only', tg_table_name using errcode = '42501';
end $$;

-- O aluno apaga a própria conta (e, em cascata, todos os dados de estudo).
create or replace function public.excluir_minha_conta() returns void
language plpgsql security definer set search_path = public, auth as $$
declare v_id uuid := auth.uid();
begin
  if v_id is null then
    raise exception 'Sessão expirada' using errcode = '28000';
  end if;
  delete from auth.users where id = v_id;
end $$;
revoke execute on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
