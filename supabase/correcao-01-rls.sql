-- Correção: o FORCE ROW LEVEL SECURITY bloqueava o próprio dono do banco
-- (postgres no SQL Editor e as funções internas, como a criação do perfil
-- no cadastro). Mantém a RLS ativa para alunos e visitantes.
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I no force row level security', t.tablename);
  end loop;
end $$;
