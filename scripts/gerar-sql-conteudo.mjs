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

for (const cu of c) {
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
