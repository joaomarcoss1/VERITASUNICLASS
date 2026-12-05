/**
 * Catálogo inicial (espelha supabase/seed.sql). Em produção, o onboarding lê
 * estes dados das tabelas `areas`, `subjects` e `exams_catalog`.
 */
export type Area = { id: string; nome: string; descricao: string };
export type Edital = {
  id: string;
  nome: string;
  orgao: string;
  banca: "Cebraspe" | "FGV" | "FCC" | "Vunesp" | "Cesgranrio";
  areaId: string;
  nivel: "médio" | "superior";
  status: "publicado" | "previsto" | "autorizado";
  /** disciplina → peso (nº de questões na prova). */
  pesos: Record<string, number>;
  notaCorte: number;
};

export const AREAS: Area[] = [
  { id: "tribunais", nome: "Tribunais", descricao: "TJs, TRTs, TREs e TRFs" },
  { id: "policial", nome: "Policial", descricao: "PF, PRF, PC e PM" },
  { id: "fiscal", nome: "Fiscal", descricao: "Receita, SEFAZ e auditorias" },
  { id: "saude", nome: "Saúde", descricao: "EBSERH, secretarias e hospitais" },
  { id: "educacao", nome: "Educação", descricao: "Professores e técnicos" },
  { id: "enem", nome: "ENEM / Vestibular", descricao: "Ensino médio e acesso à universidade" },
];

export const DISCIPLINAS = [
  { id: "portugues", nome: "Língua Portuguesa", curto: "Português" },
  { id: "direito-constitucional", nome: "Direito Constitucional", curto: "Constitucional" },
  { id: "direito-administrativo", nome: "Direito Administrativo", curto: "Administrativo" },
  { id: "raciocinio-logico", nome: "Raciocínio Lógico", curto: "Rac. Lógico" },
  { id: "informatica", nome: "Informática", curto: "Informática" },
  { id: "direito-penal", nome: "Direito Penal", curto: "Penal" },
  { id: "enem-linguagens", nome: "ENEM · Linguagens e Códigos", curto: "Linguagens" },
  { id: "enem-humanas", nome: "ENEM · Ciências Humanas", curto: "Humanas" },
  { id: "enem-natureza", nome: "ENEM · Ciências da Natureza", curto: "Natureza" },
  { id: "enem-matematica", nome: "ENEM · Matemática", curto: "Matemática" },
] as const;

/** Disciplinas das provas do ENEM (questões oficiais do INEP). */
export const DISCIPLINAS_ENEM = ["enem-linguagens", "enem-humanas", "enem-natureza", "enem-matematica"] as const;

export const CONTEUDOS: Record<string, string[]> = {
  portugues: ["Interpretação de texto", "Concordância verbal e nominal", "Regência e crase", "Pontuação", "Classes de palavras", "Coesão e coerência"],
  "direito-constitucional": ["Princípios fundamentais", "Direitos e garantias fundamentais", "Remédios constitucionais", "Organização do Estado", "Poder Judiciário", "Administração Pública na CF"],
  "direito-administrativo": ["Princípios da Administração", "Atos administrativos", "Poderes administrativos", "Licitações (Lei 14.133/2021)", "Agentes públicos", "Improbidade administrativa"],
  "raciocinio-logico": ["Proposições e conectivos", "Equivalências lógicas", "Porcentagem", "Análise combinatória", "Probabilidade"],
  informatica: ["Segurança da informação", "Redes e internet", "Planilhas eletrônicas", "Sistemas operacionais", "Computação em nuvem"],
  "direito-penal": ["Aplicação da lei penal", "Teoria do crime", "Excludentes de ilicitude", "Crimes contra a Administração Pública"],
  "enem-linguagens": ["Linguagens e Códigos", "Língua inglesa", "Língua espanhola"],
  "enem-humanas": ["Ciências Humanas"],
  "enem-natureza": ["Ciências da Natureza"],
  "enem-matematica": ["Matemática"],
};

export type DisciplinaId = (typeof DISCIPLINAS)[number]["id"];

export function nomeDisciplina(id: string, curto = false) {
  const d = DISCIPLINAS.find((x) => x.id === id);
  return d ? (curto ? d.curto : d.nome) : id;
}

export const EDITAIS: Edital[] = [
  {
    id: "trt-tecnico-2027",
    nome: "TRT — Técnico Judiciário (Área Administrativa)",
    orgao: "Tribunal Regional do Trabalho",
    banca: "FCC",
    areaId: "tribunais",
    nivel: "médio",
    status: "previsto",
    pesos: { portugues: 15, "direito-constitucional": 10, "direito-administrativo": 10, "raciocinio-logico": 5, informatica: 5 },
    notaCorte: 68,
  },
  {
    id: "pf-agente-2027",
    nome: "Polícia Federal — Agente",
    orgao: "Polícia Federal",
    banca: "Cebraspe",
    areaId: "policial",
    nivel: "superior",
    status: "autorizado",
    pesos: { portugues: 24, "direito-constitucional": 12, "direito-administrativo": 12, "direito-penal": 18, informatica: 14, "raciocinio-logico": 10 },
    notaCorte: 72,
  },
  {
    id: "inss-tecnico-2027",
    nome: "INSS — Técnico do Seguro Social",
    orgao: "INSS",
    banca: "Cebraspe",
    areaId: "tribunais",
    nivel: "médio",
    status: "previsto",
    pesos: { portugues: 20, "direito-constitucional": 10, "direito-administrativo": 10, "raciocinio-logico": 10, informatica: 10 },
    notaCorte: 70,
  },
];

/** Pesos padrão quando o aluno ainda não escolheu edital ("ainda não sei"). */
export function pesosPorArea(areaId: string): Record<string, number> {
  if (areaId === "enem") return { "enem-linguagens": 45, "enem-humanas": 45, "enem-natureza": 45, "enem-matematica": 45 };
  const e = EDITAIS.find((x) => x.areaId === areaId);
  if (e) return e.pesos;
  return Object.fromEntries(DISCIPLINAS.slice(0, 5).map((d) => [d.id, 1]));
}
