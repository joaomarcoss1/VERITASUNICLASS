import { QUESTOES, embaralhar, type Questao } from "@/conteudo";

/** Seleciona questões equilibradas entre as disciplinas (round-robin), de forma determinística pela semente. */
export function montarSimulado(disciplinas: string[], n: number, semente: number): Questao[] {
  const pools = disciplinas.map((d, i) => embaralhar(QUESTOES.filter((q) => q.disciplina === d), semente + i * 7919)).filter((p) => p.length);
  const out: Questao[] = [];
  for (let r = 0; out.length < n && pools.some((p) => p.length > r); r++)
    for (const p of pools) if (p[r] && out.length < n) out.push(p[r]);
  return out;
}

/**
 * Prova no formato do edital: respeita o número de questões de cada disciplina
 * (pesos) e prefere o tipo de item da banca (certo/errado no Cebraspe, múltipla
 * escolha nas demais). Se faltar questão em uma disciplina, a prova sai menor.
 */
export function montarProvaEdital(pesos: Record<string, number>, semente: number, tipo: Questao["tipo"]): Questao[] {
  return Object.entries(pesos).flatMap(([d, qtd], i) => {
    const pool = embaralhar(QUESTOES.filter((q) => q.disciplina === d && q.assunto !== "Prática profissional (2ª fase)"), semente + i * 7919);
    const ordenado = [...pool.filter((q) => q.tipo === tipo), ...pool.filter((q) => q.tipo !== tipo)];
    return ordenado.slice(0, qtd);
  });
}
