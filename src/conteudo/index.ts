/**
 * Acervo Veritas — fonte única do conteúdo didático (questões, cursos,
 * aulas, apostilas e mapas mentais). O mesmo JSON alimenta o app e a carga
 * do banco (scripts/gerar-sql-conteudo.mjs → supabase/fase-2.sql).
 *
 * O gabarito e o comentário só saem do servidor depois que o aluno responde:
 * componentes de cliente recebem `QuestaoPublica`.
 */
import questoesJson from "./dados/questoes.json";
import cursosJson from "./dados/cursos.json";
import aprofundamentoJson from "./dados/aprofundamento.json";
import enemJson from "./dados/enem.json";
import oabJson from "./dados/oab.json";
import inssJson from "./dados/inss.json";
import ampliacaoJson from "./dados/ampliacao.json";
import profissionalJson from "./dados/profissional.json";

export type Letra = string;
export type Questao = {
  id: string;
  disciplina: string;
  assunto: string;
  tipo: "multipla_escolha" | "certo_errado";
  banca: string;
  ano: number;
  dificuldade: number;
  enunciado: string;
  alternativas: string[];
  correta: Letra;
  comentario: string;
  /** Órgão/prova de origem (ex.: "ENEM"). */
  orgao?: string;
  /** Crédito da fonte oficial, exibido junto da questão. */
  fonte?: string;
};
export type QuestaoPublica = Omit<Questao, "correta" | "comentario">;


export type Aula = { id: string; titulo: string; assunto: string; disciplina: string; min: number; apostila: string; mapa: string; video: string; /** Lei da seção Lei Seca relacionada (slug). */ lei?: string };
export type Modulo = { id: string; titulo: string; aulas: Aula[] };
/** Preparatórios (provas e concursos), profissionalizantes (qualificação, cursos livres) e técnicos (diploma de escola credenciada). */
export type Categoria = "preparatorio" | "profissionalizante" | "tecnico";
export type Curso = { slug: string; titulo: string; descricao: string; area: string; horas: number; modulos: Modulo[]; categoria?: Categoria };
export const CATEGORIAS: { id: Categoria; titulo: string; descricao: string }[] = [
  { id: "preparatorio", titulo: "Preparatórios", descricao: "OAB, INSS, concursos e ENEM, com questões no padrão de cada banca." },
  { id: "profissionalizante", titulo: "Profissionalizantes", descricao: "Qualificação para o mercado de trabalho, com projeto prático no final de cada curso." },
  { id: "tecnico", titulo: "Técnicos", descricao: "Cursos técnicos de nível médio com diploma, oferecidos com escola credenciada." },
];
export const categoriaDoCurso = (c: Curso): Categoria => c.categoria ?? "preparatorio";

/** Questões inéditas Veritas (comentadas, inclusive as trilhas OAB e INSS) + provas oficiais do ENEM (INEP, 2009–2023). */
export const QUESTOES_VERITAS = [...(questoesJson as Questao[]), ...(oabJson as Questao[]), ...(inssJson as Questao[]), ...(ampliacaoJson as Questao[]), ...(profissionalJson as Questao[])];
export const QUESTOES_ENEM = enemJson as Questao[];
export const QUESTOES: Questao[] = [...QUESTOES_VERITAS, ...QUESTOES_ENEM];
const POR_ID = new Map(QUESTOES.map((q) => [q.id, q]));
/** Formato dos códigos de questão aceitos pelas ações do servidor. */
export const CODIGO_QUESTAO = /^(q-\d{3}|enem-\d{4}-\d{3}(-[a-z]{1,2})?|[a-z0-9]{2,12}-[a-z0-9-]{1,40})$/;
/** Aprofundamentos (como a banca cobra, exemplos comentados, pegadinhas) anexados às apostilas. */
const APROFUNDAMENTO = aprofundamentoJson as Record<string, string>;
export const CURSOS = (cursosJson as Curso[]).map((c) => ({
  ...c,
  modulos: c.modulos.map((m) => ({ ...m, aulas: m.aulas.map((a) => (APROFUNDAMENTO[a.id] ? { ...a, apostila: `${a.apostila.trim()}\n\n${APROFUNDAMENTO[a.id].trim()}` } : a)) })),
}));

export function letras(q: Pick<Questao, "tipo" | "alternativas">): string[] {
  return q.tipo === "certo_errado" ? ["C", "E"] : q.alternativas.map((_, i) => String.fromCharCode(65 + i));
}

export function publica(q: Questao): QuestaoPublica {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { correta, comentario, ...resto } = q;
  return resto;
}

export const questaoPorId = (id: string) => POR_ID.get(id);
export const cursoPorSlug = (slug: string) => CURSOS.find((c) => c.slug === slug);
export const aulasDoCurso = (c: Curso) => c.modulos.flatMap((m) => m.aulas);

export function localizarAula(id: string) {
  for (const c of CURSOS) {
    const aulas = aulasDoCurso(c);
    const i = aulas.findIndex((a) => a.id === id);
    if (i >= 0) return { curso: c, aula: aulas[i], indice: i, anterior: aulas[i - 1], proxima: aulas[i + 1], total: aulas.length };
  }
  return null;
}

export function questoesDoAssunto(disciplina: string, assunto: string) {
  return QUESTOES.filter((q) => q.disciplina === disciplina && q.assunto === assunto);
}

export function questoesDoCurso(c: Curso) {
  const chaves = new Set(aulasDoCurso(c).map((a) => `${a.disciplina}|${a.assunto}`));
  return QUESTOES.filter((q) => chaves.has(`${q.disciplina}|${q.assunto}`));
}

/** Embaralhamento determinístico (mulberry32) — o mesmo simulado para a mesma semente. */
export function embaralhar<T>(lista: T[], semente: number): T[] {
  let s = semente >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Mapa mental: texto indentado (2 espaços por nível) → árvore. */
export type NoMapa = { t: string; f: NoMapa[] };
export function parseMapa(txt: string): NoMapa {
  const raiz: NoMapa = { t: "", f: [] };
  const pilha: { n: NoMapa; nivel: number }[] = [{ n: raiz, nivel: -1 }];
  for (const linha of txt.split("\n")) {
    if (!linha.trim()) continue;
    const nivel = (linha.length - linha.trimStart().length) / 2;
    const no: NoMapa = { t: linha.trim(), f: [] };
    while (pilha.length > 1 && pilha[pilha.length - 1].nivel >= nivel) pilha.pop();
    pilha[pilha.length - 1].n.f.push(no);
    pilha.push({ n: no, nivel });
  }
  return raiz.f[0] ?? { t: "", f: [] };
}

export { ROTULO_TIPO, ROTULO_DIFICULDADE, ehOficial } from "./rotulos";
