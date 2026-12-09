// Gera supabase/fase-2.sql a partir do acervo (src/conteudo/dados/*.json).
// Uso: node scripts/gerar-sql-conteudo.mjs
import { readFileSync, writeFileSync } from "node:fs";

const q = JSON.parse(readFileSync("src/conteudo/dados/questoes.json", "utf8"));
const c = JSON.parse(readFileSync("src/conteudo/dados/cursos.json", "utf8"));
const lit = (s) => (s == null ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const funcoes = readFileSync("supabase/fase-2-funcoes.sql", "utf8");

let out = `-- =====================================================================
-- Veritas UniClass — FASE 2: questões, aulas, simulados e certificados
-- Cole TUDO no SQL Editor do Supabase e clique em Run. Pode rodar de novo
-- sem problema (atualiza o conteúdo, não apaga o histórico dos alunos).
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

${funcoes}

-- ---------------------------------------------------------------------
-- Carga do acervo
-- ---------------------------------------------------------------------
`;

out += "insert into public.questions (subject_id, topic_id, kind, statement, board, year, difficulty, status, is_original, content_hash) values\n";
out += q
  .map((x) => `(${lit(x.disciplina)}, (select id from public.topics where subject_id = ${lit(x.disciplina)} and name = ${lit(x.assunto)} limit 1), ${lit(x.tipo)}, ${lit(x.enunciado)}, ${lit(x.banca)}, ${x.ano}, ${x.dificuldade}, 'publicado', true, ${lit(x.id)})`)
  .join(",\n");
out += "\non conflict (content_hash) do update set statement = excluded.statement, topic_id = excluded.topic_id, kind = excluded.kind, board = excluded.board, difficulty = excluded.difficulty, status = 'publicado';\n\n";

out += "insert into public.question_options (question_id, label, body, is_correct)\nselect q.id, v.label, v.body, v.ok from (values\n";
const ops = [];
for (const x of q) {
  const labels = x.tipo === "certo_errado" ? ["C", "E"] : x.alternativas.map((_, i) => String.fromCharCode(65 + i));
  labels.forEach((l, i) => ops.push(`(${lit(x.id)}, ${lit(l)}, ${lit(x.alternativas[i])}, ${l === x.correta})`));
}
out += ops.join(",\n");
out += "\n) as v(code, label, body, ok) join public.questions q on q.content_hash = v.code\non conflict (question_id, label) do update set body = excluded.body, is_correct = excluded.is_correct;\n\n";

out += "insert into public.question_comments (question_id, body, status)\nselect q.id, v.body, 'publicado' from (values\n";
out += q.map((x) => `(${lit(x.id)}, ${lit(x.comentario)})`).join(",\n");
out += "\n) as v(code, body) join public.questions q on q.content_hash = v.code\non conflict (question_id) do update set body = excluded.body, status = 'publicado';\n\n";

for (const cu of c.filter((x) => x.area !== "oab" && x.area !== "inss" && !x.categoria)) {
  out += `insert into public.courses (slug, title, description, area_id, workload_hours, status) values (${lit(cu.slug)}, ${lit(cu.titulo)}, ${lit(cu.descricao)}, ${lit(cu.area)}, ${cu.horas}, 'publicado')\non conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';\n`;
  cu.modulos.forEach((m, mi) => {
    out += `insert into public.modules (course_id, title, position, code) select id, ${lit(m.titulo)}, ${mi + 1}, ${lit(m.id)} from public.courses where slug = ${lit(cu.slug)}\non conflict (code) do update set title = excluded.title, position = excluded.position;\n`;
    m.aulas.forEach((a, ai) => {
      out += `insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, (select id from public.topics where subject_id = ${lit(a.disciplina)} and name = ${lit(a.assunto)} limit 1), ${lit(a.titulo)}, ${ai + 1}, ${a.min}, 'publicado', ${lit(a.id)} from public.modules m where m.code = ${lit(m.id)}\non conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';\n`;
    });
  });
  out += "\n";
}
out += "select 'Fase 2 instalada: ' || (select count(*) from public.questions where status = 'publicado') || ' questões, ' || (select count(*) from public.lessons where code is not null) || ' aulas.' as resultado;\n";
writeFileSync("supabase/fase-2.sql", out);
console.log("supabase/fase-2.sql", out.length, "bytes");

// ---------------------------------------------------------------------
// FASE 3: funções + índice das provas do ENEM → supabase/fase-3.sql
// ---------------------------------------------------------------------
const enem = JSON.parse(readFileSync("src/conteudo/dados/enem.json", "utf8"));
const indice = JSON.stringify(enem.map((x) => [x.id, x.disciplina, x.assunto, x.ano, x.alternativas.length, x.correta]));
if (indice.includes("$ENEM$")) throw new Error("delimitador em conflito");
const fase3 = readFileSync("supabase/fase-3-funcoes.sql", "utf8").replace("__INDICE_ENEM__", indice);
writeFileSync(
  "supabase/fase-3.sql",
  `-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão (edite supabase/fase-3-funcoes.sql).\n${fase3}`,
);
console.log(`fase-3.sql: ${enem.length} questões do ENEM no índice (${(fase3.length / 1024).toFixed(0)} KB)`);

// ---------------------------------------------------------------------
// FASE 4: trilhas OAB e INSS (disciplinas, questões e cursos) → supabase/fase-4.sql
// Requer a fase 3 (usa public._gravar_questao e public._topico).
// ---------------------------------------------------------------------
{
  const oab = JSON.parse(readFileSync("src/conteudo/dados/oab.json", "utf8"));
  const inss = JSON.parse(readFileSync("src/conteudo/dados/inss.json", "utf8"));
  const cat = readFileSync("src/lib/catalog.ts", "utf8");
  const css = readFileSync("src/app/globals.css", "utf8");
  const novas = ["etica-oab", "filosofia-direito", "direitos-humanos", "direito-internacional", "direito-tributario", "direito-ambiental", "direito-civil", "direito-eca", "direito-consumidor", "direito-empresarial", "processo-civil", "processo-penal", "direito-trabalho", "processo-trabalho", "direito-previdenciario", "etica-servico-publico"];
  const subj = novas.map((id) => {
    const m = cat.match(new RegExp(`id: "${id}", nome: "([^"]+)", curto: "([^"]+)"`));
    const cor = css.match(new RegExp(`--disc-${id}: (#[0-9A-Fa-f]{6})`));
    if (!m || !cor) throw new Error(`disciplina sem catálogo/cor: ${id}`);
    return `  (${lit(id)}, ${lit(m[1])}, ${lit(m[2])}, ${lit(cor[1])})`;
  });
  const itens = [...oab, ...inss].filter((x) => /^(oab|inss)-\d{3}$/.test(x.id)).map((x) => ({ codigo: x.id, disciplina: x.disciplina, assunto: x.assunto, tipo: x.tipo, banca: x.banca, orgao: x.orgao, ano: x.ano, dificuldade: x.dificuldade, enunciado: x.enunciado, alternativas: x.alternativas, correta: x.correta, comentario: x.comentario, inedita: true }));
  const DELIM = "$" + "ACERVO" + "$";
  const js = JSON.stringify(itens);
  if (js.includes(DELIM)) throw new Error("delimitador em conflito");
  let f4 = `-- =====================================================================
-- Academia Veritas UniClass — FASE 4: trilhas OAB (1ª fase) e INSS (Técnico)
-- Rode DEPOIS das fases 2 e 3. Pode rodar mais de uma vez (atualiza sem apagar histórico).
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

insert into public.areas (id, name) values ('oab', 'OAB / Exame de Ordem'), ('inss', 'INSS e Previdência') on conflict do nothing;

insert into public.subjects (id, name, short_name, color) values
${subj.join(",\n")}
on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, color = excluded.color;

-- ${itens.length} questões inéditas comentadas (escritas à mão; a ampliação está na fase 5)
do $f4$
declare r jsonb;
begin
  for r in select * from jsonb_array_elements(${DELIM}${js}${DELIM}::jsonb) loop
    perform public._gravar_questao(r);
  end loop;
end $f4$;

`;
  for (const cu of c.filter((x) => (x.area === "oab" || x.area === "inss") && x.slug !== "oab-segunda-fase")) {
    f4 += `insert into public.courses (slug, title, description, area_id, workload_hours, status) values (${lit(cu.slug)}, ${lit(cu.titulo)}, ${lit(cu.descricao)}, ${lit(cu.area)}, ${cu.horas}, 'publicado')\non conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';\n`;
    cu.modulos.forEach((m, mi) => {
      f4 += `insert into public.modules (course_id, title, position, code) select id, ${lit(m.titulo)}, ${mi + 1}, ${lit(m.id)} from public.courses where slug = ${lit(cu.slug)}\non conflict (code) do update set title = excluded.title, position = excluded.position;\n`;
      m.aulas.forEach((a, ai) => {
        f4 += `insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, public._topico(${lit(a.disciplina)}, ${lit(a.assunto)}), ${lit(a.titulo)}, ${ai + 1}, ${a.min}, 'publicado', ${lit(a.id)} from public.modules m where m.code = ${lit(m.id)}\non conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';\n`;
      });
    });
    f4 += "\n";
  }
  f4 += `select 'Fase 4 instalada' as status,
  (select count(*) from public.questions where content_hash ~ '^(oab|inss)-') as questoes_oab_inss,
  (select count(*) from public.lessons where code ~ '^(oab|inss)-') as aulas;\n`;
  writeFileSync("supabase/fase-4.sql", f4);
  console.log(`fase-4.sql: ${itens.length} questões, ${(f4.length / 1024).toFixed(0)} KB`);
}

// ---------------------------------------------------------------------
// FASE 5: ampliação OAB/INSS (1000 + 1000) e OAB 2ª fase → supabase/fase-5a.sql (OAB) e fase-5b.sql (INSS + curso)
// Requer as fases 3 e 4. Dividido em dois arquivos para caber no SQL Editor.
// ---------------------------------------------------------------------
{
  const oab = JSON.parse(readFileSync("src/conteudo/dados/oab.json", "utf8"));
  const inss = JSON.parse(readFileSync("src/conteudo/dados/inss.json", "utf8"));
  const novos = (lista) => lista.filter((x) => !/^(oab|inss)-\d{3}$/.test(x.id)).map((x) => ({ codigo: x.id, disciplina: x.disciplina, assunto: x.assunto, tipo: x.tipo, banca: x.banca, orgao: x.orgao, ano: x.ano, dificuldade: x.dificuldade, enunciado: x.enunciado, alternativas: x.alternativas, correta: x.correta, comentario: x.comentario, inedita: true }));
  const DELIM = "$" + "ACERVO" + "$";
  const carga = (itens) => {
    const js = JSON.stringify(itens);
    if (js.includes(DELIM)) throw new Error("delimitador em conflito");
    return `do $f5$\ndeclare r jsonb;\nbegin\n  for r in select * from jsonb_array_elements(${DELIM}${js}${DELIM}::jsonb) loop\n    perform public._gravar_questao(r);\n  end loop;\nend $f5$;\n\n`;
  };
  const cab = (t) => `-- =====================================================================
-- Academia Veritas UniClass — FASE 5${t}
-- Rode DEPOIS das fases 3 e 4. Pode rodar mais de uma vez (atualiza sem apagar histórico).
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

`;
  const qa = novos(oab), qb = novos(inss);
  let a = cab(`A: ampliação OAB (${qa.length} questões: letra de lei + prática da 2ª fase)`) + carga(qa);
  a += "select 'Fase 5A instalada' as status, (select count(*) from public.questions where content_hash ~ '^oab-') as questoes_oab;\n";
  let b = cab(`B: ampliação INSS (${qb.length} questões) e curso OAB 2ª fase`) + carga(qb);
  for (const cu of c.filter((x) => x.slug === "oab-segunda-fase")) {
    b += `insert into public.courses (slug, title, description, area_id, workload_hours, status) values (${lit(cu.slug)}, ${lit(cu.titulo)}, ${lit(cu.descricao)}, ${lit(cu.area)}, ${cu.horas}, 'publicado')\non conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';\n`;
    cu.modulos.forEach((m, mi) => {
      b += `insert into public.modules (course_id, title, position, code) select id, ${lit(m.titulo)}, ${mi + 1}, ${lit(m.id)} from public.courses where slug = ${lit(cu.slug)}\non conflict (code) do update set title = excluded.title, position = excluded.position;\n`;
      m.aulas.forEach((au, ai) => {
        b += `insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, public._topico(${lit(au.disciplina)}, ${lit(au.assunto)}), ${lit(au.titulo)}, ${ai + 1}, ${au.min}, 'publicado', ${lit(au.id)} from public.modules m where m.code = ${lit(m.id)}\non conflict (code) do update set title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';\n`;
      });
    });
  }
  b += "\nselect 'Fase 5B instalada' as status, (select count(*) from public.questions where content_hash ~ '^inss-') as questoes_inss, (select count(*) from public.lessons where code like 'oab-segunda-fase/%') as aulas_2a_fase;\n";
  writeFileSync("supabase/fase-5a.sql", a);
  writeFileSync("supabase/fase-5b.sql", b);
  console.log(`fase-5a.sql: ${qa.length} questões, ${(a.length / 1024).toFixed(0)} KB; fase-5b.sql: ${qb.length} questões, ${(b.length / 1024).toFixed(0)} KB`);
}

// ---------------------------------------------------------------------
// FASE 6: ampliação 2 (src/conteudo/dados/ampliacao.json, códigos vx-*),
// em lotes por etapa e dividida em partes que cabem no SQL Editor.
// Requer as fases 3 a 5. Pode rodar mais de uma vez.
// ---------------------------------------------------------------------
{
  const amp = JSON.parse(readFileSync("src/conteudo/dados/ampliacao.json", "utf8"));
  const LOTES = [
    { id: "a", titulo: "leis novas da Lei Seca (letra de lei)", re: /^vx-[le]\d/ },
    { id: "b", titulo: "questões comentadas de OAB, Português e Informática", re: /^vx-[opi]\d/ },
  ];
  const DELIM = "$" + "ACERVO" + "$";
  const MAX = 550 * 1024;
  const item = (x) => ({ codigo: x.id, disciplina: x.disciplina, assunto: x.assunto, tipo: x.tipo, banca: x.banca, orgao: x.orgao, ano: x.ano, dificuldade: x.dificuldade, enunciado: x.enunciado, alternativas: x.alternativas, correta: x.correta, comentario: x.comentario, inedita: true });
  const usados = new Set();
  for (const l of LOTES) {
    const qs = amp.filter((x) => l.re.test(x.id)).map(item);
    qs.forEach((x) => usados.add(x.codigo));
    const partes = [];
    let atual = [];
    for (const x of qs) {
      if (atual.length && JSON.stringify([...atual, x]).length > MAX) { partes.push(atual); atual = []; }
      atual.push(x);
    }
    if (atual.length) partes.push(atual);
    partes.forEach((p, i) => {
      const js = JSON.stringify(p);
      if (js.includes(DELIM)) throw new Error("delimitador em conflito");
      const nome = `fase-6${l.id}-parte-${i + 1}-de-${partes.length}`;
      const sql = `-- =====================================================================
-- Academia Veritas UniClass — FASE 6${l.id.toUpperCase()} (${l.titulo}) — parte ${i + 1} de ${partes.length}
-- Rode DEPOIS das fases 3 a 5. Pode rodar mais de uma vez.
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

do $f6$
declare r jsonb;
begin
  for r in select * from jsonb_array_elements(${DELIM}${js}${DELIM}::jsonb) loop
    perform public._gravar_questao(r);
  end loop;
end $f6$;

select '${nome} instalada' as status, (select count(*) from public.questions where content_hash like 'vx-%') as questoes_ampliacao;
`;
      writeFileSync(`supabase/${nome}.sql`, sql);
      console.log(`${nome}.sql: ${p.length} questões, ${(sql.length / 1024).toFixed(0)} KB`);
    });
  }
  const fora = amp.filter((x) => !usados.has(x.id));
  if (fora.length) throw new Error(`questões vx-* sem lote: ${fora.slice(0, 3).map((x) => x.id)}`);
}

// ---------------------------------------------------------------------
// FASE 6C: cursos, módulos e aulas (todas as trilhas) → supabase/fase-6c-aulas.sql
// Atualiza títulos, posições e cargas horárias e cria as aulas novas.
// Os códigos das aulas antigas não mudam, então o progresso dos alunos é mantido.
// Requer as fases 2 a 5. Pode rodar mais de uma vez.
// ---------------------------------------------------------------------
{
  let s = `-- =====================================================================
-- Academia Veritas UniClass — FASE 6C (cursos, módulos e aulas)
-- Rode DEPOIS das fases 2 a 5. Pode rodar mais de uma vez.
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

begin;
`;
  let n = 0;
  for (const cu of c.filter((x) => !x.categoria)) {
    s += `\n-- ${cu.titulo}\ninsert into public.courses (slug, title, description, area_id, workload_hours, status) values (${lit(cu.slug)}, ${lit(cu.titulo)}, ${lit(cu.descricao)}, ${lit(cu.area)}, ${cu.horas}, 'publicado')\non conflict (slug) do update set title = excluded.title, description = excluded.description, workload_hours = excluded.workload_hours, status = 'publicado';\n`;
    cu.modulos.forEach((m, mi) => {
      s += `insert into public.modules (course_id, title, position, code) select id, ${lit(m.titulo)}, ${mi + 1}, ${lit(m.id)} from public.courses where slug = ${lit(cu.slug)}\non conflict (code) do update set title = excluded.title, position = excluded.position;\n`;
      m.aulas.forEach((a, ai) => {
        n++;
        s += `insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, public._topico(${lit(a.disciplina)}, ${lit(a.assunto)}), ${lit(a.titulo)}, ${ai + 1}, ${a.min}, 'publicado', ${lit(a.id)} from public.modules m where m.code = ${lit(m.id)}\non conflict (code) do update set module_id = excluded.module_id, title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';\n`;
      });
    });
  }
  s += `\ncommit;\n\nselect 'Fase 6C instalada' as status, (select count(*) from public.courses) as cursos, (select count(*) from public.lessons where code is not null) as aulas;\n`;
  writeFileSync("supabase/fase-6c-aulas.sql", s);
  console.log(`fase-6c-aulas.sql: ${c.filter((x) => !x.categoria).length} cursos, ${n} aulas, ${(s.length / 1024).toFixed(0)} KB`);
}

// ---------------------------------------------------------------------
// FASE 6D: assuntos do ENEM e rebalanceamento de dificuldade → supabase/fase-6d-parte-N-de-2.sql
// Atualiza apenas assunto (tópico) e dificuldade das questões já gravadas.
// Requer as fases 3 a 6B. Pode rodar mais de uma vez.
// ---------------------------------------------------------------------
{
  const ler = (f) => JSON.parse(readFileSync(`src/conteudo/dados/${f}.json`, "utf8"));
  const grupos = [
    ["provas do ENEM (assunto e dificuldade estimada)", ler("enem")],
    ["questões Veritas OAB, INSS e ampliação (dificuldade)", [...ler("oab"), ...ler("inss"), ...ler("ampliacao")]],
  ];
  const D = "$" + "AJUSTE" + "$";
  grupos.forEach(([titulo, qs], i) => {
    const js = JSON.stringify(qs.map((x) => [x.id, x.disciplina, x.assunto, x.dificuldade]));
    if (js.includes(D)) throw new Error("delimitador em conflito");
    const nome = `fase-6d-parte-${i + 1}-de-${grupos.length}`;
    const sql = `-- =====================================================================
-- Academia Veritas UniClass — FASE 6D (${titulo}) — parte ${i + 1} de ${grupos.length}
-- Rode DEPOIS das fases 3 a 6B. Pode rodar mais de uma vez.
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

with v as (
  select x->>0 as codigo, x->>1 as disciplina, x->>2 as assunto, (x->>3)::smallint as dificuldade
  from jsonb_array_elements(${D}${js}${D}::jsonb) x
)
update public.questions q
   set topic_id = public._topico(v.disciplina, v.assunto), difficulty = v.dificuldade, updated_at = now()
  from v
 where q.content_hash = v.codigo;

select '${nome} instalada' as status, difficulty as dificuldade, count(*) as questoes
  from public.questions where content_hash is not null group by difficulty order by difficulty;
`;
    writeFileSync(`supabase/${nome}.sql`, sql);
    console.log(`${nome}.sql: ${qs.length} questões, ${(sql.length / 1024).toFixed(0)} KB`);
  });
}

// ---------------------------------------------------------------------
// FASE 7: Ciclo Veritas (confiança, revisão 1-3-7-21-60, meu_ciclo) e cursos
// profissionalizantes (disciplinas, questões vf-* e aulas) → supabase/fase-7.sql
// Requer as fases 2 a 6. Pode rodar mais de uma vez.
// ---------------------------------------------------------------------
{
  const prof = JSON.parse(readFileSync("src/conteudo/dados/profissional.json", "utf8"));
  const cursos = c.filter((x) => x.categoria === "profissionalizante");
  const cat = readFileSync("src/lib/catalog.ts", "utf8");
  const css = readFileSync("src/app/globals.css", "utf8");
  const ids = [...new Set(prof.map((x) => x.disciplina))];
  const subj = ids.map((id) => {
    const m = cat.match(new RegExp(`id: "${id}", nome: "([^"]+)", curto: "([^"]+)"`));
    const cor = css.match(new RegExp(`--disc-${id}: (#[0-9A-Fa-f]{6})`));
    if (!m || !cor) throw new Error(`disciplina sem catálogo/cor: ${id}`);
    return `  (${lit(id)}, ${lit(m[1])}, ${lit(m[2])}, ${lit(cor[1])})`;
  });
  const itens = prof.map((x) => ({ codigo: x.id, disciplina: x.disciplina, assunto: x.assunto, tipo: x.tipo, banca: x.banca, orgao: x.orgao, ano: x.ano, dificuldade: x.dificuldade, enunciado: x.enunciado, alternativas: x.alternativas, correta: x.correta, comentario: x.comentario, inedita: true }));
  const DELIM = "$" + "ACERVO" + "$";
  const js = JSON.stringify(itens);
  if (js.includes(DELIM)) throw new Error("delimitador em conflito");
  let s = `-- =====================================================================
-- Academia Veritas UniClass — FASE 7: Ciclo Veritas e cursos profissionalizantes
-- Rode DEPOIS das fases 2 a 6. Pode rodar mais de uma vez (atualiza sem apagar histórico).
-- Atenção: não rode a fase 2 de novo depois desta (ela recria a versão antiga de registrar_resposta).
-- Arquivo gerado por scripts/gerar-sql-conteudo.mjs — não edite à mão.
-- =====================================================================

${readFileSync("supabase/fase-7-funcoes.sql", "utf8")}
-- ---------------------------------------------------------------------
-- Área e disciplinas da qualificação profissional
-- ---------------------------------------------------------------------
insert into public.areas (id, name) values ('profissional', 'Qualificação profissional') on conflict do nothing;

insert into public.subjects (id, name, short_name, color) values
${subj.join(",\n")}
on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, color = excluded.color;

-- ${itens.length} questões inéditas comentadas dos cursos profissionalizantes
do $f7$
declare r jsonb;
begin
  for r in select * from jsonb_array_elements(${DELIM}${js}${DELIM}::jsonb) loop
    perform public._gravar_questao(r);
  end loop;
end $f7$;
`;
  let n = 0;
  for (const cu of cursos) {
    s += `\n-- ${cu.titulo}\ninsert into public.courses (slug, title, description, area_id, workload_hours, status) values (${lit(cu.slug)}, ${lit(cu.titulo)}, ${lit(cu.descricao)}, ${lit(cu.area)}, ${cu.horas}, 'publicado')\non conflict (slug) do update set title = excluded.title, description = excluded.description, area_id = excluded.area_id, workload_hours = excluded.workload_hours, status = 'publicado';\n`;
    cu.modulos.forEach((m, mi) => {
      s += `insert into public.modules (course_id, title, position, code) select id, ${lit(m.titulo)}, ${mi + 1}, ${lit(m.id)} from public.courses where slug = ${lit(cu.slug)}\non conflict (code) do update set title = excluded.title, position = excluded.position;\n`;
      m.aulas.forEach((a, ai) => {
        n++;
        s += `insert into public.lessons (module_id, topic_id, title, position, duration_minutes, status, code) select m.id, public._topico(${lit(a.disciplina)}, ${lit(a.assunto)}), ${lit(a.titulo)}, ${ai + 1}, ${a.min}, 'publicado', ${lit(a.id)} from public.modules m where m.code = ${lit(m.id)}\non conflict (code) do update set module_id = excluded.module_id, title = excluded.title, position = excluded.position, duration_minutes = excluded.duration_minutes, topic_id = excluded.topic_id, status = 'publicado';\n`;
      });
    });
  }
  s += `\nselect 'Fase 7 instalada' as status, (select count(*) from public.questions where content_hash like 'vf-%') as questoes_profissionais, (select count(*) from public.courses where area_id = 'profissional') as cursos_profissionais;\n`;
  writeFileSync("supabase/fase-7.sql", s);
  console.log(`fase-7.sql: ${itens.length} questões, ${cursos.length} cursos, ${n} aulas, ${(s.length / 1024).toFixed(0)} KB`);
}
