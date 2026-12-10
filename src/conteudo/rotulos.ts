/** Rótulos seguros para componentes de cliente (sem importar o acervo com gabaritos). */
export const ROTULO_TIPO = { multipla_escolha: "Múltipla escolha", certo_errado: "Certo ou errado" } as const;
export const ROTULO_DIFICULDADE = ["", "Muito fácil", "Fácil", "Média", "Difícil", "Muito difícil"];

/** Curso principal de cada disciplina (gerado a partir de dados/cursos.json; conferido em teste). */
export const CURSO_POR_DISCIPLINA: Record<string, string> = {"direito-constitucional": "constitucional-tribunais", "portugues": "portugues-concursos", "direito-administrativo": "administrativo-essencial", "raciocinio-logico": "raciocinio-logico-essencial", "informatica": "informatica-concursos", "direito-penal": "penal-essencial", "etica-oab": "oab-primeira-fase", "filosofia-direito": "oab-primeira-fase", "direitos-humanos": "oab-primeira-fase", "direito-internacional": "oab-primeira-fase", "direito-tributario": "oab-primeira-fase", "direito-ambiental": "oab-primeira-fase", "direito-civil": "oab-primeira-fase", "direito-eca": "oab-primeira-fase", "direito-consumidor": "oab-primeira-fase", "direito-empresarial": "oab-primeira-fase", "processo-civil": "oab-primeira-fase", "processo-penal": "oab-primeira-fase", "direito-trabalho": "oab-primeira-fase", "processo-trabalho": "oab-primeira-fase", "direito-previdenciario": "inss-tecnico-seguro-social", "etica-servico-publico": "inss-tecnico-seguro-social", "enem-matematica": "enem-matematica-essencial", "enem-natureza": "enem-natureza-essencial", "enem-humanas": "enem-humanas-essencial", "enem-linguagens": "enem-linguagens-essencial", "rotinas-administrativas": "assistente-administrativo", "excel-profissional": "excel-para-o-trabalho", "departamento-pessoal": "auxiliar-departamento-pessoal", "atendimento-vendas": "atendimento-e-vendas", "financas-empreendedorismo": "financas-e-empreendedorismo"};

/** Texto da alternativa; itens certo/errado não têm texto próprio. */
export const textoAlternativa = (alternativas: string[], i: number, letra: string) => alternativas[i] ?? (letra === "C" ? "Certo" : letra === "E" ? "Errado" : "");

/** Questão de prova oficial (ex.: ENEM). As inéditas da Veritas citam o órgão só como referência de estilo. */
export const ehOficial = (q: { orgao?: string; fonte?: string }) => !!q.orgao && !/inédita/i.test(q.fonte ?? "");
