import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Tabelas com dados do próprio aluno (todas protegidas por RLS: cada um só lê os seus). */
const TABELAS = [
  "goals", "consents", "lesson_progress", "answers", "srs_cards", "simulation_attempts", "study_sessions", "study_plans",
  "daily_stats", "daily_subject_stats", "topic_mastery", "streaks", "xp_ledger", "user_achievements", "certificates",
  "notes", "notebooks", "notifications", "subscriptions", "invoices",
] as const;
const PAGINA = 1000;
const LIMITE_POR_TABELA = 200_000;

/** LGPD, art. 18: cópia dos dados pessoais do titular, em JSON. */
export async function GET() {
  if (isDemoMode) return NextResponse.json({ erro: "Modo demonstração: não há dados reais." }, { status: 400 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ erro: "Entre na sua conta para exportar os dados." }, { status: 401 });

  const dados: Record<string, unknown> = {};
  const { data: perfil } = await supabase.from("profiles").select("*").eq("id", auth.user.id).maybeSingle();
  dados.perfil = perfil;
  for (const t of TABELAS) {
    const linhas: unknown[] = [];
    for (let de = 0; de < LIMITE_POR_TABELA; de += PAGINA) {
      const { data, error } = await supabase.from(t).select("*").eq("user_id", auth.user.id).range(de, de + PAGINA - 1);
      if (error) { linhas.push({ erro: error.message }); break; }
      linhas.push(...(data ?? []));
      if (!data || data.length < PAGINA) break;
    }
    dados[t] = linhas;
  }

  const corpo = {
    gerado_em: new Date().toISOString(),
    titular: { id: auth.user.id, email: auth.user.email, criado_em: auth.user.created_at },
    dados,
  };
  return new NextResponse(JSON.stringify(corpo, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="veritas-meus-dados-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
