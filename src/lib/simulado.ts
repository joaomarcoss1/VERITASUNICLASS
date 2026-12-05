import { QUESTOES, embaralhar, type Questao } from "@/conteudo";

/** Seleciona questões equilibradas entre as disciplinas (round-robin), de forma determinística pela semente. */
export function montarSimulado(disciplinas: string[], n: number, semente: number): Questao[] {
  const pools = disciplinas.map((d, i) => embaralhar(QUESTOES.filter((q) => q.disciplina === d), semente + i * 7919)).filter((p) => p.length);
  const out: Questao[] = [];
  for (let r = 0; out.length < n && pools.some((p) => p.length > r); r++)
    for (const p of pools) if (p[r] && out.length < n) out.push(p[r]);
  return out;
}
