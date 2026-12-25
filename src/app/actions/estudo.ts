"use server";
import { CERTIFICADOS_ATIVOS } from "@/lib/recursos";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CODIGO_QUESTAO, aulasDoCurso, cursoPorSlug, letras, localizarAula, questaoPorId } from "@/conteudo";
import { responderImportada } from "@/lib/questoes";
import { estatisticaQuestao, getProgresso, nomeDoAluno, salvarAulaConcluida, salvarCertificado, salvarResposta, salvarSimulado } from "@/lib/progresso";

const Resp = z.object({
  id: z.string().max(60).regex(CODIGO_QUESTAO),
  letra: z.string().min(1).max(1),
  origem: z.enum(["banco", "aula", "revisao", "diagnostico"]).default("banco"),
  tempo: z.number().int().min(0).max(7200).optional(),
  confianca: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
});

export type Correcao = { ok: true; correta: boolean; gabarito: string; comentario: string; estatistica: Record<string, number> | null } | { ok: false; erro: string };

/** Corrige no servidor (o gabarito nunca vai ao navegador antes da resposta) e grava o histórico. */
export async function responderQuestao(input: z.input<typeof Resp>): Promise<Correcao> {
  const d = Resp.safeParse(input);
  if (!d.success) return { ok: false, erro: "Resposta inválida." };
  const q = questaoPorId(d.data.id);
  if (!q) {
    // Questão importada pelo painel: a correção acontece no banco
    const r = await responderImportada(d.data.id, d.data.letra, d.data.origem, d.data.tempo);
    if (!r) return { ok: false, erro: "Questão não encontrada." };
    revalidatePath("/inicio");
    return { ok: true, ...r, estatistica: await estatisticaQuestao(d.data.id) };
  }
  if (!letras(q).includes(d.data.letra)) return { ok: false, erro: "Questão ou alternativa inválida." };
  const correta = q.correta === d.data.letra;
  await salvarResposta(q.id, d.data.letra, correta, d.data.origem, d.data.tempo, d.data.confianca);
  revalidatePath("/praticar");
  const estatistica = await estatisticaQuestao(q.id);
  revalidatePath("/inicio");
  return { ok: true, correta, gabarito: q.correta, comentario: q.comentario, estatistica };
}

export async function concluirAula(id: string) {
  const loc = localizarAula(id);
  if (!loc) return { ok: false as const, erro: "Aula não encontrada." };
  await salvarAulaConcluida(id);
  revalidatePath(`/cursos/${loc.curso.slug}`, "layout");
  revalidatePath("/cursos");
  return { ok: true as const };
}

const Sim = z.object({
  titulo: z.string().min(1).max(120),
  regra: z.enum(["sem_penalidade", "cebraspe"]),
  duracao: z.number().int().min(1).max(600),
  questoes: z.array(z.string().max(60).regex(CODIGO_QUESTAO)).min(1).max(120),
  respostas: z.record(z.string().max(60), z.string().max(1)).refine((r) => Object.keys(r).length <= 120, "Respostas demais."),
});

export type ResultadoSimulado = {
  ok: true;
  id: string;
  acertos: number;
  erros: number;
  brancos: number;
  nota: number;
  correcao: Record<string, { gabarito: string; comentario: string; marcada: string | null; correta: boolean | null }>;
};

export async function finalizarSimulado(input: z.input<typeof Sim>): Promise<ResultadoSimulado | { ok: false; erro: string }> {
  const d = Sim.safeParse(input);
  if (!d.success) return { ok: false, erro: "Simulado inválido." };
  const correcao: ResultadoSimulado["correcao"] = {};
  const respostas: Record<string, { l: string | null; c: boolean | null }> = {};
  const marcadas: Record<string, string> = {};
  let acertos = 0, erros = 0, brancos = 0;
  for (const id of d.data.questoes) {
    const q = questaoPorId(id);
    if (!q) return { ok: false, erro: "Questão inválida no simulado." };
    const m = d.data.respostas[id];
    const marcada = m && letras(q).includes(m) ? m : null;
    const correta = marcada ? marcada === q.correta : null;
    if (marcada) marcadas[id] = marcada;
    if (correta === null) brancos++; else if (correta) acertos++; else erros++;
    correcao[id] = { gabarito: q.correta, comentario: q.comentario, marcada, correta };
    respostas[id] = { l: marcada, c: correta };
  }
  const id = await salvarSimulado({ titulo: d.data.titulo, regra: d.data.regra, detalhes: { questoes: d.data.questoes, respostas, acertos, erros, brancos } }, d.data.duracao, marcadas);
  revalidatePath("/simulados");
  revalidatePath("/inicio");
  const nota = d.data.regra === "cebraspe" ? acertos - erros : acertos;
  return { ok: true, id, acertos, erros, brancos, nota, correcao };
}

export async function emitirCertificado(slug: string) {
  if (!CERTIFICADOS_ATIVOS) return { ok: false as const, erro: "A emissão de certificados ainda não está disponível." };
  const c = cursoPorSlug(slug);
  if (!c) return { ok: false as const, erro: "Curso não encontrado." };
  const prog = await getProgresso();
  const faltam = aulasDoCurso(c).filter((a) => !prog.aulas.includes(a.id)).length;
  if (faltam > 0) return { ok: false as const, erro: `Conclua as ${faltam} aula(s) restante(s) para emitir o certificado.` };
  const r = await salvarCertificado({ curso: c.slug, titulo: c.titulo, horas: c.horas, nome: await nomeDoAluno() });
  revalidatePath("/certificados");
  revalidatePath(`/cursos/${slug}`);
  return r;
}
