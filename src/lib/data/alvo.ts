import "server-only";
import { EDITAIS, pesosPorArea } from "@/lib/catalog";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type Alvo = { titulo: string; pesos: Record<string, number>; areaId: string | null };

/** Objetivo ativo do aluno e o peso de cada disciplina (edital escolhido ou padrão da área). */
export async function getAlvo(): Promise<Alvo> {
  const padrao: Alvo = { titulo: EDITAIS[0].nome, pesos: EDITAIS[0].pesos, areaId: EDITAIS[0].areaId };
  if (isDemoMode) return padrao;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return padrao;
  const { data } = await supabase.from("goals").select("exam_id, area_id").eq("user_id", auth.user.id).eq("active", true).maybeSingle();
  if (!data) return padrao;
  const edital = data.exam_id ? EDITAIS.find((e) => e.id === data.exam_id) : null;
  if (edital) return { titulo: edital.nome, pesos: edital.pesos, areaId: edital.areaId };
  return { titulo: "Seu objetivo", pesos: pesosPorArea(data.area_id), areaId: data.area_id };
}
