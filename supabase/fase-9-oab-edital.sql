-- Fase 9 — corrige "erro ao criar a rotina" no Modo OAB.
-- O edital oab-1-fase existia no site mas não no banco: o primeiro passo
-- falhava com 23503 (goals_exam_id_fkey). Pode rodar mais de uma vez.

insert into public.areas (id, name) values ('oab', 'OAB / Exame de Ordem'), ('inss', 'INSS e Previdência')
on conflict do nothing;

insert into public.exams_catalog (id, name, agency, board, area_id, level, status, reference_cutoff) values
  ('oab-1-fase', 'OAB — Exame de Ordem (1ª fase)', 'Ordem dos Advogados do Brasil', 'FGV', 'oab', 'superior', 'publicado', 50)
on conflict (id) do nothing;

insert into public.exam_subject_weights (exam_id, subject_id, questions)
select 'oab-1-fase', s.id, v.q
from (values ('etica-oab',8),('filosofia-direito',2),('direito-constitucional',7),('direitos-humanos',3),
             ('direito-internacional',2),('direito-tributario',5),('direito-administrativo',6),('direito-ambiental',2),
             ('direito-civil',7),('direito-eca',2),('direito-consumidor',2),('direito-empresarial',5),('processo-civil',6),
             ('direito-penal',6),('processo-penal',5),('direito-trabalho',6),('processo-trabalho',6)) as v(id, q)
join public.subjects s on s.id = v.id
on conflict do nothing;

-- Conferência: deve retornar 1 e 17
select (select count(*) from public.exams_catalog where id = 'oab-1-fase') as edital_oab,
       (select count(*) from public.exam_subject_weights where exam_id = 'oab-1-fase') as disciplinas;
