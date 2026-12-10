/**
 * Estratégia Veritas OAB — regras puras (sem acesso a banco) usadas pelo Modo OAB.
 *
 * A 1ª fase tem 80 questões e aprova com 40 acertos. A estratégia divide as 17 disciplinas
 * em três blocos e fixa uma meta de acertos por disciplina que soma uma margem de segurança
 * acima da linha de corte.
 */
import type { BlocoOAB } from "@/conteudo/oab/tipos";
import type { RespostaMin } from "@/lib/metodo";

export const QUESTOES_PROVA = 80;
export const LINHA_DE_CORTE = 40;
/** Meta de treino: 10 acertos acima da linha de corte. */
export const META_TREINO = 50;

/** Distribuição observada nas últimas provas (o edital não fixa número por disciplina). */
export const PESOS_OAB: Record<string, number> = {
  "etica-oab": 8, "filosofia-direito": 2, "direito-constitucional": 7, "direitos-humanos": 3, "direito-internacional": 2, "direito-tributario": 5,
  "direito-administrativo": 6, "direito-ambiental": 2, "direito-civil": 7, "direito-eca": 2, "direito-consumidor": 2, "direito-empresarial": 5,
  "processo-civil": 6, "direito-penal": 6, "processo-penal": 5, "direito-trabalho": 6, "processo-trabalho": 6,
};
export const DISCIPLINAS_OAB = Object.keys(PESOS_OAB);

export const BLOCOS: Record<BlocoOAB, { titulo: string; meta: number; texto: string }> = {
  garantia: {
    titulo: "Garantia",
    meta: 0.85,
    texto: "Ética, Filosofia e Direitos Humanos: 13 questões de conteúdo curto e previsível. É onde se compra a margem de segurança.",
  },
  nucleo: {
    titulo: "Núcleo",
    meta: 0.62,
    texto: "Constitucional, Administrativo, Civil, Processo Civil, Penal, Processo Penal, Trabalho e Processo do Trabalho: 49 questões que decidem a aprovação.",
  },
  complementar: {
    titulo: "Complementar",
    meta: 0.5,
    texto: "Tributário, Empresarial, Internacional, ECA, Consumidor e Ambiental: estude o que mais cai e garanta metade.",
  },
};

export const BLOCO_DA_DISCIPLINA: Record<string, BlocoOAB> = {
  "etica-oab": "garantia", "filosofia-direito": "garantia", "direitos-humanos": "garantia",
  "direito-constitucional": "nucleo", "direito-administrativo": "nucleo", "direito-civil": "nucleo", "processo-civil": "nucleo",
  "direito-penal": "nucleo", "processo-penal": "nucleo", "direito-trabalho": "nucleo", "processo-trabalho": "nucleo",
  "direito-tributario": "complementar", "direito-empresarial": "complementar", "direito-internacional": "complementar",
  "direito-eca": "complementar", "direito-consumidor": "complementar", "direito-ambiental": "complementar",
};

/** Meta de acertos por disciplina (arredondada) e o total, que fica acima de 40. */
export function metasDeAcerto() {
  const metas = DISCIPLINAS_OAB.map((d) => ({ d, peso: PESOS_OAB[d], meta: Math.round(PESOS_OAB[d] * BLOCOS[BLOCO_DA_DISCIPLINA[d]].meta) }));
  return { metas, total: metas.reduce((s, m) => s + m.meta, 0) };
}

export type LinhaProjecao = { d: string; peso: number; meta: number; respondidas: number; acertos: number; taxa: number | null; esperado: number };

/**
 * Projeção da nota na 1ª fase a partir das respostas do aluno.
 * Sem dados, a disciplina conta como 50% (chute informado); com poucos dados, a taxa é
 * puxada para 50% (média com 4 respostas fictícias) para não exagerar acertos de sorte.
 */
export function projetarNota(respostas: Record<string, RespostaMin>, disciplinaDe: (id: string) => string | undefined) {
  const cont = new Map<string, { n: number; c: number }>();
  for (const [id, r] of Object.entries(respostas)) {
    const d = disciplinaDe(id);
    if (!d || !(d in PESOS_OAB)) continue;
    const x = cont.get(d) ?? { n: 0, c: 0 };
    x.n++;
    if (r.c) x.c++;
    cont.set(d, x);
  }
  const { metas } = metasDeAcerto();
  const linhas: LinhaProjecao[] = metas.map(({ d, peso, meta }) => {
    const x = cont.get(d) ?? { n: 0, c: 0 };
    const suavizada = (x.c + 2) / (x.n + 4);
    return { d, peso, meta, respondidas: x.n, acertos: x.c, taxa: x.n ? x.c / x.n : null, esperado: peso * suavizada };
  });
  const total = linhas.reduce((s, l) => s + l.esperado, 0);
  const respondidas = linhas.reduce((s, l) => s + l.respondidas, 0);
  const confiavel = respondidas >= 80 && linhas.filter((l) => l.respondidas >= 3).length >= 12;
  // Onde investir: maior distância entre a meta e o esperado, ponderada pelo peso.
  const prioridades = [...linhas].sort((a, b) => b.meta - b.esperado - (a.meta - a.esperado)).filter((l) => l.meta - l.esperado > 0.2).slice(0, 4);
  return { linhas, total, respondidas, confiavel, prioridades };
}

export function leituraProjecao(total: number) {
  if (total >= META_TREINO) return { tom: "ok" as const, texto: "Acima da meta de 50. Mantenha o ritmo e faça um simulado completo por semana." };
  if (total >= LINHA_DE_CORTE + 4) return { tom: "ok" as const, texto: "Acima da linha de corte, mas com pouca margem. Busque os 50 acertos nas disciplinas prioritárias." };
  if (total >= LINHA_DE_CORTE) return { tom: "atencao" as const, texto: "No limite da aprovação. Qualquer oscilação reprova: priorize Ética e o núcleo." };
  return { tom: "alerta" as const, texto: "Abaixo de 40. Comece pelo bloco de garantia e pelas disciplinas prioritárias abaixo." };
}

// ───────────────────────── Plano de estudos da 1ª fase ─────────────────────────

export type SemanaPlano = { n: number; fase: "base" | "nucleo" | "complementar" | "revisao" | "reta-final"; titulo: string; disciplinas: string[]; tarefas: string[] };

const UNIDADES: { titulo: string; fase: SemanaPlano["fase"]; d: string[] }[] = [
  { titulo: "Garantia: Ética, Filosofia e Direitos Humanos", fase: "base", d: ["etica-oab", "filosofia-direito", "direitos-humanos"] },
  { titulo: "Constitucional e Administrativo", fase: "nucleo", d: ["direito-constitucional", "direito-administrativo"] },
  { titulo: "Civil e Processo Civil", fase: "nucleo", d: ["direito-civil", "processo-civil"] },
  { titulo: "Penal e Processo Penal", fase: "nucleo", d: ["direito-penal", "processo-penal"] },
  { titulo: "Trabalho e Processo do Trabalho", fase: "nucleo", d: ["direito-trabalho", "processo-trabalho"] },
  { titulo: "Tributário, Empresarial e Internacional", fase: "complementar", d: ["direito-tributario", "direito-empresarial", "direito-internacional"] },
  { titulo: "ECA, Consumidor e Ambiental", fase: "complementar", d: ["direito-eca", "direito-consumidor", "direito-ambiental"] },
];

export const DURACOES_PLANO = [6, 10, 14] as const;
export type DuracaoPlano = (typeof DURACOES_PLANO)[number];

const tarefasEstudo = (ds: string[], qPorDia: number) => [
  `Aulas e resumos de ${ds.length} disciplina${ds.length > 1 ? "s" : ""} (1 aula por dia, com o mapa mental no fim)`,
  `${qPorDia} questões por dia dessas disciplinas, marcando a confiança antes de responder`,
  "Bloco do dia e revisões vencidas antes de qualquer conteúdo novo",
  "Lei seca: leia os artigos citados no resumo",
];

/**
 * Plano semanal da 1ª fase. Três durações: 6 semanas (intensivo), 10 (padrão) e 14 (com
 * segunda volta no núcleo). As duas últimas semanas são sempre de simulados e revisão.
 */
export function planoFase1(semanas: DuracaoPlano): SemanaPlano[] {
  const s: Omit<SemanaPlano, "n">[] = [];
  const estudo = (titulo: string, fase: SemanaPlano["fase"], d: string[], q: number) => s.push({ titulo, fase, disciplinas: d, tarefas: tarefasEstudo(d, q) });
  const revisao = (titulo: string, d: string[]) =>
    s.push({ titulo, fase: "revisao", disciplinas: d, tarefas: ["Simulado completo de 80 questões em 5 horas", "Refaça todas as questões erradas do simulado e anote a regra que faltou", "Releia os resumos e mapas das disciplinas abaixo da meta", "40 questões por dia das disciplinas prioritárias do painel"] });

  if (semanas === 6) {
    estudo(UNIDADES[0].titulo, "base", UNIDADES[0].d, 30);
    estudo("Núcleo I: Constitucional, Administrativo, Civil e Processo Civil", "nucleo", [...UNIDADES[1].d, ...UNIDADES[2].d], 40);
    estudo("Núcleo II: Penal, Processo Penal, Trabalho e Processo do Trabalho", "nucleo", [...UNIDADES[3].d, ...UNIDADES[4].d], 40);
    estudo("Complementares: o que mais cai", "complementar", [...UNIDADES[5].d, ...UNIDADES[6].d], 40);
  } else {
    for (const u of UNIDADES.slice(0, 5)) estudo(u.titulo, u.fase, u.d, u.fase === "base" ? 25 : 30);
    if (semanas === 14) revisao("Revisão do núcleo e 1º simulado", UNIDADES.slice(1, 5).flatMap((u) => u.d));
    for (const u of UNIDADES.slice(5)) estudo(u.titulo, u.fase, u.d, 25);
    if (semanas === 14) {
      estudo("Segunda volta: Constitucional, Administrativo, Ética e Tributário", "nucleo", ["direito-constitucional", "direito-administrativo", "etica-oab", "direito-tributario"], 40);
      estudo("Segunda volta: Civil, Processo Civil e Empresarial", "nucleo", ["direito-civil", "processo-civil", "direito-empresarial"], 40);
      estudo("Segunda volta: Penal, Processo Penal, Trabalho e Processo do Trabalho", "nucleo", ["direito-penal", "processo-penal", "direito-trabalho", "processo-trabalho"], 40);
    }
    revisao("Revisão geral e simulado", DISCIPLINAS_OAB);
  }
  s.push({ titulo: "Reta final I: simulados e atualizações", fase: "reta-final", disciplinas: DISCIPLINAS_OAB, tarefas: ["2 simulados completos (80 questões, 5 horas, no horário da prova)", "Atualizações legislativas 2026 de todas as disciplinas", "Revisão dos erros com a técnica dos três porquês", "Mapas mentais do bloco de garantia todos os dias"] });
  s.push({ titulo: "Reta final II: revisão e descanso", fase: "reta-final", disciplinas: DISCIPLINAS_OAB, tarefas: ["1 simulado completo até 4 dias antes da prova", "Só revisão: resumos, mapas, pegadinhas e questões erradas", "Nada de conteúdo novo nos dois últimos dias", "Véspera: separe documento, caneta preta transparente e confira o local"] });
  return s.map((x, i) => ({ ...x, n: i + 1 }));
}

/** Rotina diária recomendada (minutos), conforme as horas disponíveis. */
export function rotinaDiaria(horas: 2 | 4 | 6) {
  const base = [
    { t: "Revisões vencidas e bloco do dia", min: 30 },
    { t: "Aula da semana (vídeo ou apostila)", min: 40 },
    { t: "Questões da disciplina da semana", min: 40 },
    { t: "Mapa mental e lei seca dos artigos citados", min: 10 },
  ];
  if (horas === 2) return base;
  if (horas === 4) return [...base.slice(0, 2), { t: "Segunda aula ou resumo", min: 40 }, { t: "Questões da disciplina da semana", min: 80 }, { t: "Mapa mental e lei seca dos artigos citados", min: 20 }, { t: "Correção dos erros do dia", min: 30 }];
  return [...base.slice(0, 2), { t: "Segunda aula ou resumo", min: 60 }, { t: "Questões da disciplina da semana", min: 120 }, { t: "Lei seca e mapa mental", min: 40 }, { t: "Correção dos erros do dia", min: 40 }, { t: "Questões do bloco de garantia (Ética)", min: 30 }];
}

// ───────────────────────── 2ª fase ─────────────────────────

export type SemanaFase2 = { n: number; titulo: string; tarefas: string[] };

export const PLANO_FASE2: SemanaFase2[] = [
  { n: 1, titulo: "Prova, área e material", tarefas: ["Leia o edital: o que pode no material de consulta (remissões, marcações, índices)", "Prepare a legislação da sua área com as marcações permitidas", "Estude a técnica da peça e as regras de ouro", "Monte a árvore de identificação das peças da área"] },
  { n: 2, titulo: "Peças mais cobradas I", tarefas: ["Estude a estrutura das 3 primeiras peças da área", "Escreva 2 peças à mão, sem consulta a modelos, e corrija pelo espelho", "4 questões discursivas com resposta-padrão", "Anote no caderno de erros cada ponto perdido"] },
  { n: 3, titulo: "Peças mais cobradas II", tarefas: ["Estrutura das peças seguintes da área", "2 peças completas à mão, cronometradas (até 2h30 cada)", "4 discursivas e revisão das teses recorrentes", "Refaça a pior peça da semana anterior"] },
  { n: 4, titulo: "Teses e fundamentação", tarefas: ["Revise todas as teses recorrentes da área com a base legal", "2 peças cronometradas", "6 discursivas: tese + fundamento legal + conclusão", "Treine endereçamento e competência em 10 enunciados"] },
  { n: 5, titulo: "Primeiro simulado de 5 horas", tarefas: ["Simulado completo: peça + 4 discursivas, no horário da prova", "Correção pelo espelho, item por item", "Reescreva os trechos que não pontuaram", "Ajuste o material de consulta pelo que você não achou rápido"] },
  { n: 6, titulo: "Peças menos frequentes", tarefas: ["Estude as peças restantes da área (recursos e peças incidentais)", "2 peças cronometradas", "6 discursivas", "Revisão do caderno de erros"] },
  { n: 7, titulo: "Segundo e terceiro simulados", tarefas: ["2 simulados completos de 5 horas", "Correção pelo espelho e reescrita", "Revisão das atualizações legislativas da área"] },
  { n: 8, titulo: "Reta final", tarefas: ["1 simulado até 4 dias antes da prova", "Revise a árvore de peças, as teses e o caderno de erros", "Confira de novo as regras do material de consulta", "Véspera: descanso e checagem do material"] },
];

/** Divisão sugerida das 5 horas da 2ª fase. */
export const TEMPO_FASE2 = [
  { t: "Leitura do enunciado da peça e identificação", min: 20 },
  { t: "Rascunho: esqueleto, teses e pedidos", min: 30 },
  { t: "Redação da peça na folha definitiva", min: 100 },
  { t: "4 questões discursivas (cerca de 25 minutos cada)", min: 100 },
  { t: "Revisão final (assinatura, data, pedidos, identificação)", min: 50 },
];

export const CHECKLIST_PECA = [
  "Peça correta para a situação descrita (o enunciado pede uma só)",
  "Endereçamento ao juízo competente",
  "Qualificação das partes com reticências no que o enunciado não informa",
  "Cabimento e tempestividade quando a peça exige",
  "Cada tese com explicação e base legal (citar artigo sem explicar não pontua)",
  "Pedido de tutela de urgência quando o caso indica pressa",
  "Pedidos completos: principal, citação/intimação, provas, honorários e custas quando cabíveis",
  "Valor da causa quando a peça exige",
  "Fechamento: “Local..., data..., Advogado..., OAB...” sem qualquer identificação",
];
