/** Rótulos seguros para componentes de cliente (sem importar o acervo com gabaritos). */
export const ROTULO_TIPO = { multipla_escolha: "Múltipla escolha", certo_errado: "Certo ou errado" } as const;
export const ROTULO_DIFICULDADE = ["", "Muito fácil", "Fácil", "Média", "Difícil", "Muito difícil"];

/** Curso principal de cada disciplina (gerado a partir de dados/cursos.json; conferido em teste). */
export const CURSO_POR_DISCIPLINA: Record<string, string> = {"direito-constitucional": "constitucional-tribunais", "portugues": "portugues-concursos", "direito-administrativo": "administrativo-essencial", "raciocinio-logico": "raciocinio-logico-essencial", "informatica": "informatica-concursos", "direito-penal": "penal-essencial"};
