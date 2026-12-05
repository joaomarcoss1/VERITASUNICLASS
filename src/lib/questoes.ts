import "server-only";
import { cache } from "react";
import { QUESTOES, publica, type QuestaoPublica } from "@/conteudo";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Repositório único de questões: acervo do app (inéditas Veritas + ENEM)
 * somado às questões importadas pelo painel /admin/questoes (no banco).
 * O gabarito das importadas nunca sai do banco antes da resposta do aluno.
 */
async function supabaseLogado() {
  if (isDemoMode) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? supabase : null;
}

export const questoesImportadas = cache(async (): Promise<QuestaoPublica[]> => {
  const sb = await supabaseLogado();
  if (!sb) return [];
  const { data, error } = await sb.rpc("questoes_extras");
  if (error) return []; // fase 3 ainda não instalada
  return (data as QuestaoPublica[]).map((q) => ({ ...q, ano: Number(q.ano), dificuldade: Number(q.dificuldade) }));
});

export const todasPublicas = cache(async (): Promise<QuestaoPublica[]> => [...(await questoesImportadas()), ...QUESTOES.map(publica)]);

/** Responde uma questão importada: corrige no banco e devolve o gabarito comentado. */
export async function responderImportada(codigo: string, letra: string, origem: string, tempo?: number) {
  const sb = await supabaseLogado();
  if (!sb) return null;
  const { data: correta, error } = await sb.rpc("registrar_resposta", { p_codigo: codigo, p_letra: letra, p_origem: origem, p_tempo: tempo ?? null });
  if (error) return null;
  const { data: c } = await sb.rpc("correcao_questao", { p_codigo: codigo });
  const corr = (c ?? {}) as { gabarito?: string; comentario?: string };
  return { correta: !!correta, gabarito: corr.gabarito ?? "", comentario: corr.comentario || "Comentário do professor em produção." };
}

/** Vídeos do YouTube definidos no painel (código da aula → ID do vídeo). */
export const videosDasAulas = cache(async (): Promise<Record<string, string>> => {
  const sb = await supabaseLogado();
  if (!sb) return {};
  const { data, error } = await sb.rpc("videos_das_aulas");
  return error || !data ? {} : (data as Record<string, string>);
});
