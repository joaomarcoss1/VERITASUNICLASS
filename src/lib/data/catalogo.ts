/**
 * Catálogo de preparatórios (demonstração). Em produção vem de `courses`
 * agrupados por `exams_catalog`. Os órgãos aparecem com brasão-monograma
 * próprio — nunca com o logotipo oficial da instituição.
 */
export type Aba = "procurados" | "publicado" | "iminente" | "longo";
export type Carreira = "tribunais" | "policial" | "fiscal" | "saude" | "educacao" | "controle" | "legislativo";

export type Preparatorio = {
  id: string;
  sigla: string;
  nome: string;
  carreira: Carreira;
  abas: Aba[];
  cursos: number;
  banca?: string;
  vagas?: number;
};

export const CARREIRAS: { v: Carreira | "todas"; t: string }[] = [
  { v: "todas", t: "Todas as carreiras" },
  { v: "tribunais", t: "Tribunais" },
  { v: "policial", t: "Policial" },
  { v: "fiscal", t: "Fiscal" },
  { v: "controle", t: "Controle e gestão" },
  { v: "legislativo", t: "Legislativo" },
  { v: "saude", t: "Saúde" },
  { v: "educacao", t: "Educação" },
];

export const ABAS: { v: Aba; t: string }[] = [
  { v: "procurados", t: "Mais procurados" },
  { v: "publicado", t: "Edital publicado" },
  { v: "iminente", t: "Edital iminente" },
  { v: "longo", t: "Médio e longo prazo" },
];

export const PREPARATORIOS: Preparatorio[] = [
  { id: "senado", sigla: "SF", nome: "Senado Federal", carreira: "legislativo", abas: ["procurados", "iminente"], cursos: 14, banca: "FGV" },
  { id: "pcdf", sigla: "PCDF", nome: "Polícia Civil do Distrito Federal", carreira: "policial", abas: ["procurados", "publicado"], cursos: 11, banca: "Cebraspe", vagas: 1800 },
  { id: "tjpa", sigla: "TJPA", nome: "Tribunal de Justiça do Estado do Pará", carreira: "tribunais", abas: ["procurados", "publicado"], cursos: 9, banca: "FGV", vagas: 120 },
  { id: "sefaz-df", sigla: "SEFAZ", nome: "Secretaria de Estado de Fazenda do Distrito Federal", carreira: "fiscal", abas: ["procurados", "longo"], cursos: 8 },
  { id: "sprev", sigla: "SPPREV", nome: "São Paulo Previdência", carreira: "controle", abas: ["procurados", "publicado"], cursos: 6, banca: "Vunesp" },
  { id: "oab", sigla: "OAB", nome: "Exame de Ordem", carreira: "tribunais", abas: ["procurados", "longo"], cursos: 12, banca: "FGV" },
  { id: "trf3", sigla: "TRF3", nome: "Tribunal Regional Federal da 3ª Região", carreira: "tribunais", abas: ["procurados", "iminente"], cursos: 10 },
  { id: "ebserh", sigla: "EBSERH", nome: "Empresa Brasileira de Serviços Hospitalares", carreira: "saude", abas: ["procurados", "publicado"], cursos: 15, banca: "IBFC" },
  { id: "tjdft", sigla: "TJDFT", nome: "Tribunal de Justiça do Distrito Federal e Territórios", carreira: "tribunais", abas: ["procurados", "iminente"], cursos: 9 },
  { id: "deap-sc", sigla: "DEAP", nome: "Administração Prisional e Socioeducativa de Santa Catarina", carreira: "policial", abas: ["publicado"], cursos: 5 },
  { id: "tjrj", sigla: "TJRJ", nome: "Tribunal de Justiça do Estado do Rio de Janeiro", carreira: "tribunais", abas: ["procurados", "longo"], cursos: 7 },
  { id: "mprj", sigla: "MPRJ", nome: "Ministério Público do Estado do Rio de Janeiro", carreira: "tribunais", abas: ["iminente"], cursos: 6 },
  { id: "tre-pa", sigla: "TRE", nome: "Tribunal Regional Eleitoral do Pará", carreira: "tribunais", abas: ["publicado"], cursos: 5 },
  { id: "pmba", sigla: "PMBA", nome: "Polícia Militar do Estado da Bahia", carreira: "policial", abas: ["procurados", "iminente"], cursos: 8 },
  { id: "pgdf", sigla: "PGDF", nome: "Procuradoria-Geral do Distrito Federal", carreira: "controle", abas: ["longo"], cursos: 4 },
  { id: "alap", sigla: "ALAP", nome: "Assembleia Legislativa do Estado do Amapá", carreira: "legislativo", abas: ["publicado"], cursos: 4 },
  { id: "pf", sigla: "PF", nome: "Polícia Federal — Agente", carreira: "policial", abas: ["procurados", "iminente"], cursos: 16, banca: "Cebraspe" },
  { id: "inss", sigla: "INSS", nome: "Instituto Nacional do Seguro Social", carreira: "controle", abas: ["procurados", "longo"], cursos: 10, banca: "Cebraspe" },
  { id: "see-sp", sigla: "SEDUC", nome: "Secretaria da Educação de São Paulo — Professor", carreira: "educacao", abas: ["longo"], cursos: 7 },
  { id: "receita", sigla: "RFB", nome: "Receita Federal — Auditor-Fiscal", carreira: "fiscal", abas: ["longo"], cursos: 13 },
];

/** Cor do brasão por carreira (tons da marca + paleta validada). */
export const COR_CARREIRA: Record<Carreira, string> = {
  tribunais: "#0E1B2E",
  policial: "#5E1A28",
  fiscal: "#14968A",
  controle: "#2F6FDB",
  legislativo: "#7A5C2B",
  saude: "#3A9A4A",
  educacao: "#7357D6",
};

/** Disciplinas cobradas por carreira (base comum dos editais da área). */
export const DISCIPLINAS_CARREIRA: Record<Carreira, string[]> = {
  tribunais: ["portugues", "direito-constitucional", "direito-administrativo", "raciocinio-logico", "informatica"],
  policial: ["portugues", "direito-constitucional", "direito-administrativo", "direito-penal", "informatica", "raciocinio-logico"],
  fiscal: ["portugues", "raciocinio-logico", "direito-constitucional", "direito-administrativo", "informatica"],
  controle: ["portugues", "direito-constitucional", "direito-administrativo", "raciocinio-logico", "informatica"],
  legislativo: ["portugues", "direito-constitucional", "direito-administrativo", "raciocinio-logico"],
  saude: ["portugues", "raciocinio-logico", "informatica", "direito-administrativo"],
  educacao: ["portugues", "raciocinio-logico", "informatica", "direito-constitucional"],
};

export const preparatorioPorId = (id: string) => PREPARATORIOS.find((p) => p.id === id);
