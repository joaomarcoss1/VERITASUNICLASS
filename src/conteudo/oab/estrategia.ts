/**
 * Método Veritas OAB: as regras de preparação adaptadas ao Exame de Ordem.
 * Junta o núcleo comum das estratégias de preparação mais difundidas entre aprovados
 * (peso, questões no estilo da banca, lei seca, simulados) com as técnicas de aprendizagem
 * de maior evidência que já estruturam o Ciclo Veritas.
 */
export const REGRAS_OAB: { n: string; titulo: string; texto: string }[] = [
  { n: "1", titulo: "Meta de 50, não de 40", texto: "A aprovação exige 40 acertos. Treine para 50: a margem absorve a prova difícil, o cansaço e as questões anuladas que não vêm." },
  { n: "2", titulo: "Peso antes de preferência", texto: "Estude na ordem dos blocos: garantia (Ética, Filosofia, DH), núcleo (oito disciplinas que somam 49 questões) e complementares. Cada hora vai para onde rende mais pontos." },
  { n: "3", titulo: "Ética primeiro e sempre", texto: "Oito questões de conteúdo curto e cobrado na letra da lei. A meta é 7 de 8, e Ética volta à rotina toda semana até a prova." },
  { n: "4", titulo: "Questões em mais da metade do tempo", texto: "A FGV cobra casos curtos e letra de lei. Aula curta, resumo e logo questões: errar no treino e revisar é o que fixa." },
  { n: "5", titulo: "Lei seca dirigida", texto: "Não leia códigos inteiros. Leia os artigos que o resumo de cada disciplina aponta e os que aparecem nos comentários das questões erradas." },
  { n: "6", titulo: "Revisão espaçada dos erros", texto: "Cada erro e cada acerto sem certeza volta em 1, 3, 7, 21 e 60 dias. Na OAB, a matéria esquecida custa mais do que a matéria não vista." },
  { n: "7", titulo: "Simulado de 5 horas no horário da prova", texto: "Na reta final, um simulado completo por semana, das 13h às 18h, no horário de Brasília. Treina ritmo, atenção e o preenchimento do gabarito." },
];

export const DIA_DA_PROVA_1F: string[] = [
  "São cerca de 3 minutos e 45 segundos por questão. Comece pelas disciplinas em que você é forte para ganhar ritmo.",
  "Questão travada: marque, siga e volte no fim. Não gaste mais de 5 minutos em nenhuma.",
  "Não há penalidade por erro: nenhuma questão fica em branco.",
  "Reserve os últimos 30 minutos para passar as respostas ao cartão-resposta.",
  "Leia o comando: “NÃO”, “EXCETO” e “INCORRETA” mudam a resposta.",
  "Confira no edital o horário de abertura e fechamento dos portões e os documentos aceitos.",
];

export const ESCOLHA_AREA_2F: string[] = [
  "Afinidade real: a área em que você acertou mais na 1ª fase costuma ser a mais segura.",
  "Volume de peças: algumas áreas têm poucas peças muito cobradas; outras exigem dominar mais modelos.",
  "Material de consulta: veja qual legislação você vai levar e se consegue achar os artigos rápido.",
  "Prática profissional: estágio na área ajuda a identificar a peça no enunciado.",
  "Não escolha pela fama de “mais fácil”: a nota depende do seu domínio, não da área.",
];

/** Avisos fixos do Modo OAB (sem dados inventados sobre datas ou endosso). */
export const AVISOS_OAB = {
  edital: "O Exame de Ordem é organizado pelo Conselho Federal da OAB, com a FGV como banca. Datas, regras de consulta e conteúdo exigido são definidos no edital de cada edição: confira sempre o edital vigente no site oficial.",
  distribuicao: "A quantidade de questões por disciplina é a observada nas últimas provas. O edital não fixa esse número; fixa apenas que ao menos 15% da prova trata de Estatuto, Regulamento Geral, Código de Ética, Direitos Humanos e Filosofia do Direito.",
  material: "Material didático inédito da Academia Veritas. As questões são inéditas, elaboradas para treino no padrão da banca, e não são questões de provas oficiais. A Veritas não tem vínculo com a OAB nem com a FGV.",
  legislacao: "Legislação conferida até dezembro de 2026. O edital costuma indicar a data de corte da legislação cobrada: alterações posteriores a essa data não entram na prova.",
};
