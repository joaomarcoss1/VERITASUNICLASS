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
  /** Prova completa: nº de questões, minutos e regra de correção. */
  prova?: { questoes: number; minutos: number; regra: "cebraspe" | "sem_penalidade" };
};

export const AREAS: Area[] = [
  { id: "tribunais", nome: "Tribunais", descricao: "TJs, TRTs, TREs e TRFs" },
  { id: "policial", nome: "Policial", descricao: "PF, PRF, PC e PM" },
  { id: "fiscal", nome: "Fiscal", descricao: "Receita, SEFAZ e auditorias" },
  { id: "saude", nome: "Saúde", descricao: "EBSERH, secretarias e hospitais" },
  { id: "educacao", nome: "Educação", descricao: "Professores e técnicos" },
  { id: "enem", nome: "ENEM / Vestibular", descricao: "Ensino médio e acesso à universidade" },
  { id: "oab", nome: "OAB / Exame de Ordem", descricao: "1ª fase do Exame da Ordem dos Advogados" },
  { id: "inss", nome: "INSS e Previdência", descricao: "Técnico e Analista do Seguro Social" },
  { id: "profissional", nome: "Qualificação profissional", descricao: "Cursos livres para o mercado de trabalho" },
];

export const DISCIPLINAS = [
  { id: "portugues", nome: "Língua Portuguesa", curto: "Português" },
  { id: "direito-constitucional", nome: "Direito Constitucional", curto: "Constitucional" },
  { id: "direito-administrativo", nome: "Direito Administrativo", curto: "Administrativo" },
  { id: "raciocinio-logico", nome: "Raciocínio Lógico", curto: "Rac. Lógico" },
  { id: "informatica", nome: "Informática", curto: "Informática" },
  { id: "direito-penal", nome: "Direito Penal", curto: "Penal" },
  { id: "etica-oab", nome: "Ética Profissional (OAB)", curto: "Ética OAB" },
  { id: "filosofia-direito", nome: "Filosofia do Direito", curto: "Filosofia" },
  { id: "direitos-humanos", nome: "Direitos Humanos", curto: "Dir. Humanos" },
  { id: "direito-internacional", nome: "Direito Internacional", curto: "Internacional" },
  { id: "direito-tributario", nome: "Direito Tributário", curto: "Tributário" },
  { id: "direito-ambiental", nome: "Direito Ambiental", curto: "Ambiental" },
  { id: "direito-civil", nome: "Direito Civil", curto: "Civil" },
  { id: "direito-eca", nome: "Estatuto da Criança e do Adolescente", curto: "ECA" },
  { id: "direito-consumidor", nome: "Direito do Consumidor", curto: "Consumidor" },
  { id: "direito-empresarial", nome: "Direito Empresarial", curto: "Empresarial" },
  { id: "processo-civil", nome: "Direito Processual Civil", curto: "Proc. Civil" },
  { id: "processo-penal", nome: "Direito Processual Penal", curto: "Proc. Penal" },
  { id: "direito-trabalho", nome: "Direito do Trabalho", curto: "Trabalho" },
  { id: "processo-trabalho", nome: "Direito Processual do Trabalho", curto: "Proc. Trabalho" },
  { id: "direito-previdenciario", nome: "Direito Previdenciário", curto: "Previdenciário" },
  { id: "etica-servico-publico", nome: "Ética no Serviço Público", curto: "Ética" },
  { id: "enem-linguagens", nome: "ENEM · Linguagens e Códigos", curto: "Linguagens" },
  { id: "enem-humanas", nome: "ENEM · Ciências Humanas", curto: "Humanas" },
  { id: "enem-natureza", nome: "ENEM · Ciências da Natureza", curto: "Natureza" },
  { id: "enem-matematica", nome: "ENEM · Matemática", curto: "Matemática" },
  { id: "rotinas-administrativas", nome: "Rotinas Administrativas", curto: "Administrativo" },
  { id: "excel-profissional", nome: "Excel e Planilhas", curto: "Excel" },
  { id: "departamento-pessoal", nome: "Departamento Pessoal", curto: "DP" },
  { id: "atendimento-vendas", nome: "Atendimento e Vendas", curto: "Vendas" },
  { id: "financas-empreendedorismo", nome: "Finanças e Empreendedorismo", curto: "Finanças" },
] as const;

/** Disciplinas das provas do ENEM (questões oficiais do INEP). */
export const DISCIPLINAS_ENEM = ["enem-linguagens", "enem-humanas", "enem-natureza", "enem-matematica"] as const;

export const CONTEUDOS: Record<string, string[]> = {
  portugues: ["Interpretação de texto", "Concordância verbal e nominal", "Regência e crase", "Pontuação", "Classes de palavras", "Coesão e coerência", "Ortografia e acentuação", "Colocação pronominal", "Semântica e reescrita", "Sintaxe da oração e do período"],
  "direito-constitucional": ["Princípios fundamentais", "Direitos e garantias fundamentais", "Remédios constitucionais", "Organização do Estado", "Poder Judiciário", "Administração Pública na CF", "Controle de constitucionalidade", "Processo legislativo", "Nacionalidade e direitos políticos", "Poderes Legislativo e Executivo", "Defesa do Estado e ordem social", "Prática profissional (2ª fase)"],
  "direito-administrativo": ["Princípios da Administração", "Atos administrativos", "Poderes administrativos", "Licitações (Lei 14.133/2021)", "Agentes públicos", "Improbidade administrativa", "Responsabilidade civil do Estado", "Serviços públicos e concessões", "Lei 8.112/1990", "Processo administrativo (Lei 9.784/1999)", "Prática profissional (2ª fase)"],
  "raciocinio-logico": ["Proposições e conectivos", "Equivalências lógicas", "Porcentagem", "Análise combinatória", "Probabilidade"],
  informatica: ["Segurança da informação", "Redes e internet", "Planilhas eletrônicas", "Sistemas operacionais", "Computação em nuvem", "Editores de texto", "Correio eletrônico e navegadores", "Hardware e armazenamento", "Proteção de dados e backup"],
  "direito-penal": ["Aplicação da lei penal", "Teoria do crime", "Excludentes de ilicitude", "Crimes contra a Administração Pública", "Aplicação da pena", "Extinção da punibilidade", "Crimes contra o patrimônio", "Crimes contra a pessoa", "Prática profissional (2ª fase)"],
  "enem-linguagens": ["Linguagens e Códigos", "Língua inglesa", "Língua espanhola", "Gêneros textuais e comunicação", "Variação linguística e gramática", "Literatura", "Artes, corpo e cultura"],
  "enem-humanas": ["Ciências Humanas", "História do Brasil", "História geral", "Geografia física e ambiental", "Geografia humana e econômica", "Filosofia", "Sociologia, política e cidadania"],
  "enem-natureza": ["Ciências da Natureza", "Ecologia e meio ambiente", "Genética, evolução e biotecnologia", "Corpo humano e saúde", "Citologia, botânica e fisiologia", "Física: mecânica e energia", "Física: eletricidade, ondas e óptica", "Química: substâncias e reações", "Química orgânica e ambiental"],
  "enem-matematica": ["Matemática", "Razão, proporção e porcentagem", "Estatística: médias e gráficos", "Probabilidade e contagem", "Geometria plana", "Geometria espacial", "Funções e gráficos", "Álgebra e equações", "Números e operações"],
  "etica-oab": ["Inscrição e Exame de Ordem", "Incompatibilidades e impedimentos", "Direitos e prerrogativas do advogado", "Sanções disciplinares", "Honorários advocatícios", "Sociedade de advogados e mandato", "Sigilo profissional e publicidade", "Atividade de advocacia e advogado empregado", "Ética do advogado", "Organização da OAB e processo disciplinar"],
  "filosofia-direito": ["Teorias do Direito", "Teorias da Justiça", "Hermenêutica e argumentação jurídica"],
  "direitos-humanos": ["Sistema interamericano", "Tratados de direitos humanos no Brasil", "Sistema global (ONU)", "Direitos humanos no direito interno"],
  "direito-internacional": ["Tratados e Direito Internacional Público", "Direito Internacional Privado (LINDB)", "Nacionalidade, migração e cooperação jurídica"],
  "direito-tributario": ["Limitações ao poder de tributar", "Espécies tributárias", "Obrigação e crédito tributário", "Responsabilidade tributária", "Impostos em espécie", "Execução fiscal e processo tributário", "Reforma tributária (IBS, CBS e IS)", "Prática profissional (2ª fase)"],
  "direito-ambiental": ["Responsabilidade ambiental", "Licenciamento e competências", "Princípios do Direito Ambiental", "Espaços protegidos e Código Florestal"],
  "direito-eca": ["Medidas socioeducativas", "Família substituta e adoção", "Direitos fundamentais da criança e do adolescente"],
  "direito-consumidor": ["Responsabilidade do fornecedor", "Práticas e cláusulas abusivas", "Conceitos e princípios"],
  "direito-civil": ["Parte geral: pessoas e capacidade", "Negócio jurídico e prescrição", "Obrigações e contratos", "Responsabilidade civil", "Direitos reais", "Família", "Sucessões", "Prática profissional (2ª fase)"],
  "direito-empresarial": ["Empresário e sociedades", "Títulos de crédito", "Falência e recuperação", "Prática profissional (2ª fase)"],
  "processo-civil": ["Normas fundamentais e prazos", "Petição inicial e resposta do réu", "Tutela provisória", "Recursos", "Cumprimento de sentença e execução", "Competência e intervenção de terceiros", "Procedimentos especiais"],
  "processo-penal": ["Inquérito e ação penal", "Prisão e medidas cautelares", "Provas", "Procedimentos e Júri", "Recursos e ações autônomas"],
  "direito-trabalho": ["Relação de emprego", "Jornada e descansos", "Remuneração e férias", "Extinção do contrato", "Estabilidades", "Direito coletivo", "Prática profissional (2ª fase)"],
  "processo-trabalho": ["Competência e reclamação", "Audiência e provas", "Recursos trabalhistas", "Execução trabalhista"],
  "direito-previdenciario": ["Seguridade social na Constituição", "Segurados e dependentes", "Custeio e contribuições", "Carência e salário de benefício", "Benefícios previdenciários", "Regras gerais do RGPS", "Assistência social (LOAS)", "Reforma da Previdência (EC 103/2019)"],
  "etica-servico-publico": ["Código de Ética do servidor (Decreto 1.171/1994)"],
  "rotinas-administrativas": ["Rotinas de escritório", "Comunicação empresarial", "Organização do trabalho", "Arquivo e documentos", "Estoque e compras", "LGPD no trabalho"],
  "excel-profissional": ["Fundamentos de planilha", "Funções essenciais", "Funções de busca", "Tabelas dinâmicas e gráficos"],
  "departamento-pessoal": ["Admissão e eSocial", "Jornada de trabalho", "Folha de pagamento", "Férias e 13º salário", "Rescisão do contrato"],
  "atendimento-vendas": ["Técnicas de atendimento", "Direitos do consumidor", "Processo de vendas", "Métricas de vendas e satisfação"],
  "financas-empreendedorismo": ["Finanças pessoais", "Matemática financeira", "Gestão do pequeno negócio", "MEI e formalização"],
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
    areaId: "inss",
    nivel: "médio",
    status: "previsto",
    pesos: { portugues: 12, "etica-servico-publico": 5, "direito-administrativo": 10, "direito-constitucional": 8, "raciocinio-logico": 5, informatica: 10, "direito-previdenciario": 70 },
    notaCorte: 60,
    prova: { questoes: 120, minutos: 210, regra: "cebraspe" },
  },
  {
    id: "oab-1-fase",
    nome: "OAB — Exame de Ordem (1ª fase)",
    orgao: "Ordem dos Advogados do Brasil",
    banca: "FGV",
    areaId: "oab",
    nivel: "superior",
    status: "publicado",
    pesos: {
      "etica-oab": 8, "filosofia-direito": 2, "direito-constitucional": 7, "direitos-humanos": 3, "direito-internacional": 2, "direito-tributario": 5,
      "direito-administrativo": 6, "direito-ambiental": 2, "direito-civil": 7, "direito-eca": 2, "direito-consumidor": 2, "direito-empresarial": 5,
      "processo-civil": 6, "direito-penal": 6, "processo-penal": 5, "direito-trabalho": 6, "processo-trabalho": 6,
    },
    notaCorte: 50,
    prova: { questoes: 80, minutos: 300, regra: "sem_penalidade" },
  },
];

/** Pesos padrão quando o aluno ainda não escolheu edital ("ainda não sei"). */
export function pesosPorArea(areaId: string): Record<string, number> {
  if (areaId === "enem") return { "enem-linguagens": 45, "enem-humanas": 45, "enem-natureza": 45, "enem-matematica": 45 };
  if (areaId === "profissional") return { "rotinas-administrativas": 3, "excel-profissional": 3, "departamento-pessoal": 2, "atendimento-vendas": 2, "financas-empreendedorismo": 2 };
  const e = EDITAIS.find((x) => x.areaId === areaId);
  if (e) return e.pesos;
  return Object.fromEntries(DISCIPLINAS.slice(0, 5).map((d) => [d.id, 1]));
}
