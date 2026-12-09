/**
 * Ciclo Veritas: o método de estudo que organiza a plataforma.
 *
 * Diagnosticar → Planejar → Aprender → Praticar → Revisar → Medir, e de volta ao plano.
 * Cada regra abaixo vem de pesquisa publicada sobre aprendizagem (ver EVIDENCIAS).
 * Este módulo é puro (sem banco nem React) para ser testado e reutilizado.
 */
import type { Questao } from "@/conteudo";

/** Intervalos da revisão espaçada, em dias, após cada acerto seguro. */
export const INTERVALOS_REVISAO = [1, 3, 7, 21, 60] as const;
/** Acerto mínimo para considerar um módulo dominado (aprendizagem para o domínio). */
export const DOMINIO_MINIMO = 0.8;
/** Respostas mínimas para avaliar o domínio de um módulo. */
export const MINIMO_RESPOSTAS_MODULO = 4;
/** Questões do bloco diário de prática intercalada. */
export const TAMANHO_BLOCO = 10;
/** Questões do diagnóstico inicial. */
export const TAMANHO_DIAGNOSTICO = 20;

export type Confianca = 1 | 2 | 3;
export const ROTULO_CONFIANCA: Record<Confianca, string> = { 3: "Tenho certeza", 2: "Acho que sei", 1: "Chutei" };

export type Etapa = { id: "diagnosticar" | "planejar" | "aprender" | "praticar" | "revisar" | "medir"; titulo: string; resumo: string; naPlataforma: string; href: string };
export const ETAPAS: Etapa[] = [
  { id: "diagnosticar", titulo: "Diagnosticar", resumo: "Descobrir o que você já sabe antes de estudar.", naPlataforma: "Um teste de 20 questões nas disciplinas do seu objetivo mostra o ponto de partida.", href: "/diagnostico" },
  { id: "planejar", titulo: "Planejar", resumo: "Distribuir o tempo pelo peso de cada matéria e pelas suas lacunas.", naPlataforma: "O ciclo semanal dá mais tempo às matérias que pesam mais e às que você domina menos.", href: "/rotina" },
  { id: "aprender", titulo: "Aprender", resumo: "Aula curta, com perguntas no meio e no fim.", naPlataforma: "Cada aula tem apostila, mapa mental e exercícios. Você avança de módulo quando acerta 80%.", href: "/cursos" },
  { id: "praticar", titulo: "Praticar", resumo: "Responder antes de reler, com assuntos misturados.", naPlataforma: "O bloco do dia mistura assuntos e pergunta sua confiança antes de mostrar a resposta.", href: "/praticar" },
  { id: "revisar", titulo: "Revisar", resumo: "Voltar ao que errou no momento certo, antes de esquecer.", naPlataforma: "Erros e acertos inseguros voltam em 1, 3, 7, 21 e 60 dias.", href: "/fixacao" },
  { id: "medir", titulo: "Medir", resumo: "Simular a prova e ajustar o plano pelos erros.", naPlataforma: "Um simulado por semana e a revisão semanal mostram o que mudar no ciclo seguinte.", href: "/simulados" },
];

export type Evidencia = { achado: string; fonte: string; aplicacao: string };
/** Achados com fonte publicada. Nenhuma instituição citada endossa a Veritas. */
export const EVIDENCIAS: Evidencia[] = [
  { achado: "Tentar lembrar a resposta fixa mais do que reler o conteúdo.", fonte: "Roediger e Karpicke (2006), Psychological Science; revisão de Dunlosky e colegas (2013), Psychological Science in the Public Interest.", aplicacao: "Toda aula termina com questões e o bloco do dia vem antes de qualquer releitura." },
  { achado: "Revisões espaçadas em intervalos crescentes reduzem o esquecimento.", fonte: "Cepeda e colegas (2006), Psychological Bulletin.", aplicacao: "A fila de revisão agenda cada questão em 1, 3, 7, 21 e 60 dias." },
  { achado: "Misturar assuntos num mesmo treino melhora a escolha do método certo na prova.", fonte: "Rohrer e Taylor (2007), Instructional Science.", aplicacao: "O bloco do dia alterna disciplinas e assuntos em vez de repetir um só tema." },
  { achado: "Aula ativa produz mais aprendizagem, mesmo quando o aluno sente que aprendeu menos.", fonte: "Deslauriers e colegas (2019), PNAS, estudo em Harvard; Freeman e colegas (2014), PNAS.", aplicacao: "Aulas curtas, com exercícios, e a nota de confiança para separar sensação de saber de saber de fato." },
  { achado: "Avançar só depois de dominar o conteúdo anterior aumenta o desempenho final.", fonte: "Bloom (1984), Educational Researcher, sobre aprendizagem para o domínio.", aplicacao: "Cada módulo mostra seu domínio; abaixo de 80% o ciclo sugere revisar antes de seguir." },
  { achado: "Prática deliberada: treino focado nos pontos fracos, com retorno imediato.", fonte: "Ericsson, Krampe e Tesch-Römer (1993), Psychological Review.", aplicacao: "O bloco do dia prioriza os assuntos com menor acerto e mostra o comentário logo após a resposta." },
];

// ---------------------------------------------------------------------------
// Bloco de prática intercalada

export type RespostaMin = { c: boolean; t?: number };
const chave = (q: Pick<Questao, "disciplina" | "assunto">) => `${q.disciplina}|${q.assunto}`;

/** Acertos e respostas por assunto (última resposta de cada questão). */
export function desempenhoPorAssunto(questoes: Questao[], respostas: Record<string, RespostaMin>) {
  const m = new Map<string, { n: number; c: number }>();
  for (const q of questoes) {
    const r = respostas[q.id];
    if (!r) continue;
    const e = m.get(chave(q)) ?? { n: 0, c: 0 };
    e.n++;
    if (r.c) e.c++;
    m.set(chave(q), e);
  }
  return m;
}

/** Embaralhamento determinístico (mulberry32). */
export function sortear<T>(lista: T[], semente: number): T[] {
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

/** Reordena para que itens vizinhos sejam de grupos diferentes sempre que possível (intercalação). */
export function intercalar<T>(lista: T[], grupo: (x: T) => string): T[] {
  const filas = new Map<string, T[]>();
  for (const x of lista) filas.set(grupo(x), [...(filas.get(grupo(x)) ?? []), x]);
  const out: T[] = [];
  let ultimo = "";
  while (out.length < lista.length) {
    const ordem = [...filas.entries()].filter(([, f]) => f.length).sort((a, b) => b[1].length - a[1].length);
    const escolha = ordem.find(([g]) => g !== ultimo) ?? ordem[0];
    out.push(escolha[1].shift()!);
    ultimo = escolha[0];
  }
  return out;
}

/**
 * Monta o bloco do dia: 40% de assuntos fracos (acerto < 70%), 30% de assuntos já
 * vistos e 30% de assuntos novos das disciplinas do objetivo, sem repetir questões
 * já respondidas, e intercala por disciplina.
 */
export function montarBloco(opts: { questoes: Questao[]; respostas: Record<string, RespostaMin>; disciplinas: string[]; semente: number; n?: number }): Questao[] {
  const n = opts.n ?? TAMANHO_BLOCO;
  const alvo = new Set(opts.disciplinas);
  const pool = sortear(opts.questoes.filter((q) => alvo.has(q.disciplina) && !opts.respostas[q.id]), opts.semente);
  const desemp = desempenhoPorAssunto(opts.questoes.filter((q) => alvo.has(q.disciplina)), opts.respostas);
  const fraco = (q: Questao) => { const d = desemp.get(chave(q)); return !!d && d.n >= 2 && d.c / d.n < 0.7; };
  const visto = (q: Questao) => desemp.has(chave(q)) && !fraco(q);
  const escolhidas: Questao[] = [];
  const usar = (filtro: (q: Questao) => boolean, limite: number) => {
    // no máximo 2 questões do mesmo assunto por faixa
    const porAssunto = new Map<string, number>();
    for (const q of pool) {
      if (escolhidas.length >= n || limite <= 0) break;
      if (escolhidas.includes(q) || !filtro(q)) continue;
      const k = chave(q);
      if ((porAssunto.get(k) ?? 0) >= 2) continue;
      porAssunto.set(k, (porAssunto.get(k) ?? 0) + 1);
      escolhidas.push(q);
      limite--;
    }
  };
  usar(fraco, Math.round(n * 0.4));
  usar(visto, Math.round(n * 0.3));
  usar((q) => !desemp.has(chave(q)), n - escolhidas.length);
  usar(() => true, n - escolhidas.length);
  return intercalar(escolhidas, (q) => q.disciplina);
}

// ---------------------------------------------------------------------------
// Diagnóstico

/** Escolhe as questões do diagnóstico: mais questões para as disciplinas de maior peso, dificuldade média. */
export function montarDiagnostico(questoes: Questao[], pesos: Record<string, number>, semente: number, total = TAMANHO_DIAGNOSTICO): Questao[] {
  const discs = Object.entries(pesos).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]).map(([d]) => d);
  const disponiveis = discs.filter((d) => questoes.some((q) => q.disciplina === d));
  if (!disponiveis.length) return [];
  const porDisc = Math.max(1, Math.min(5, Math.ceil(total / disponiveis.length)));
  const out: Questao[] = [];
  for (const d of disponiveis) {
    if (out.length >= total) break;
    const daDisc = questoes.filter((q) => q.disciplina === d);
    const medias = daDisc.filter((q) => q.dificuldade >= 2 && q.dificuldade <= 3);
    const base = sortear(medias.length >= porDisc ? medias : daDisc, semente + d.length);
    // assuntos diferentes dentro da disciplina
    const vistos = new Set<string>();
    for (const q of base) {
      if (out.length >= total || out.filter((x) => x.disciplina === d).length >= porDisc) break;
      if (vistos.has(q.assunto) && base.some((o) => !vistos.has(o.assunto) && !out.includes(o))) continue;
      vistos.add(q.assunto);
      out.push(q);
    }
  }
  return intercalar(out, (q) => q.disciplina);
}

export type ResultadoDisciplina = { disciplina: string; total: number; respondidas: number; acertos: number };
export function resultadoDiagnostico(questoes: Questao[], respostas: Record<string, RespostaMin>) {
  const m = new Map<string, ResultadoDisciplina>();
  for (const q of questoes) {
    const e = m.get(q.disciplina) ?? { disciplina: q.disciplina, total: 0, respondidas: 0, acertos: 0 };
    e.total++;
    const r = respostas[q.id];
    if (r) { e.respondidas++; if (r.c) e.acertos++; }
    m.set(q.disciplina, e);
  }
  const lista = [...m.values()];
  const respondidas = lista.reduce((s, x) => s + x.respondidas, 0);
  return { porDisciplina: lista, respondidas, total: questoes.length, concluido: questoes.length > 0 && respondidas === questoes.length };
}

// ---------------------------------------------------------------------------
// Domínio do módulo

export type StatusDominio = "sem-dados" | "dominado" | "revisar";
export function dominioDoModulo(questoesDoModulo: Questao[], respostas: Record<string, RespostaMin>) {
  let respondidas = 0, acertos = 0;
  for (const q of questoesDoModulo) {
    const r = respostas[q.id];
    if (!r) continue;
    respondidas++;
    if (r.c) acertos++;
  }
  const taxa = respondidas ? acertos / respondidas : 0;
  const status: StatusDominio = respondidas < Math.min(MINIMO_RESPOSTAS_MODULO, questoesDoModulo.length) || respondidas === 0 ? "sem-dados" : taxa >= DOMINIO_MINIMO ? "dominado" : "revisar";
  return { respondidas, acertos, taxa, status, total: questoesDoModulo.length };
}

// ---------------------------------------------------------------------------
// Calibração (confiança × acerto)

export type Calibracao = Partial<Record<Confianca, { n: number; c: number }>>;
export function lerCalibracao(cal: Calibracao) {
  const nivel = (k: Confianca) => { const x = cal[k]; return x && x.n ? { n: x.n, taxa: x.c / x.n } : null; };
  const certeza = nivel(3), acho = nivel(2), chute = nivel(1);
  const total = (certeza?.n ?? 0) + (acho?.n ?? 0) + (chute?.n ?? 0);
  let leitura = "Marque sua confiança antes de responder para ver se a sua sensação de saber bate com o acerto.";
  if (total >= 15) {
    if (certeza && certeza.n >= 5 && certeza.taxa < 0.8) leitura = "Você erra parte do que marca como certeza. Releia o comentário desses erros: são os mais valiosos para revisar.";
    else if (chute && chute.n >= 5 && chute.taxa > 0.5) leitura = "Você acerta mais da metade dos chutes: sabe mais do que pensa. Confie no primeiro raciocínio e revise para ganhar segurança.";
    else leitura = "Sua confiança está bem calibrada: quando você diz que sabe, geralmente sabe.";
  }
  return { certeza, acho, chute, total, leitura };
}

// ---------------------------------------------------------------------------
// Ciclo do dia

export type PassoDoDia = { id: string; etapa: Etapa["id"]; titulo: string; detalhe: string; href: string; feito: boolean; acao: string };
export type EntradaCiclo = {
  diagnosticoFeito: boolean;
  revisoesPendentes: number;
  proximaAula: { titulo: string; curso: string; href: string } | null;
  aulasHoje: number;
  questoesHoje: number;
  metaQuestoes: number;
  diasDesdeSimulado: number | null;
};

export function cicloDoDia(e: EntradaCiclo): { passos: PassoDoDia[]; feitos: number; total: number } {
  const passos: PassoDoDia[] = [];
  if (!e.diagnosticoFeito) passos.push({ id: "diagnostico", etapa: "diagnosticar", titulo: "Faça o diagnóstico", detalhe: `${TAMANHO_DIAGNOSTICO} questões para medir seu ponto de partida`, href: "/diagnostico", feito: false, acao: "Começar" });
  passos.push({
    id: "revisar", etapa: "revisar", titulo: "Revisar",
    detalhe: e.revisoesPendentes ? `${e.revisoesPendentes} ${e.revisoesPendentes === 1 ? "questão vencida" : "questões vencidas"} na fila` : "Nenhuma revisão vencida hoje",
    href: "/fixacao", feito: e.revisoesPendentes === 0, acao: "Revisar",
  });
  passos.push({
    id: "aprender", etapa: "aprender", titulo: "Aprender",
    detalhe: e.aulasHoje > 0 ? `${e.aulasHoje} ${e.aulasHoje === 1 ? "aula concluída" : "aulas concluídas"} hoje` : e.proximaAula ? `${e.proximaAula.titulo} · ${e.proximaAula.curso}` : "Escolha um curso para começar",
    href: e.proximaAula?.href ?? "/cursos", feito: e.aulasHoje > 0, acao: "Estudar",
  });
  const feitas = Math.min(e.questoesHoje, e.metaQuestoes);
  passos.push({ id: "praticar", etapa: "praticar", titulo: "Praticar", detalhe: `${feitas} de ${e.metaQuestoes} questões do bloco intercalado`, href: "/praticar", feito: e.questoesHoje >= e.metaQuestoes, acao: "Praticar" });
  const simuladoEmDia = e.diasDesdeSimulado !== null && e.diasDesdeSimulado < 7;
  passos.push({
    id: "medir", etapa: "medir", titulo: "Medir",
    detalhe: simuladoEmDia ? `Simulado da semana feito ${e.diasDesdeSimulado === 0 ? "hoje" : `há ${e.diasDesdeSimulado} ${e.diasDesdeSimulado === 1 ? "dia" : "dias"}`}` : "Simulado da semana pendente",
    href: "/simulados", feito: simuladoEmDia, acao: "Simular",
  });
  const feitos = passos.filter((p) => p.feito).length;
  return { passos, feitos, total: passos.length };
}

/** Número do dia (AAAAMMDD) usado como semente: o bloco é o mesmo durante o dia. */
export const sementeDoDia = (dia: string) => Number(dia.replace(/-/g, ""));
