import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isDemoMode } from "@/lib/env";

export const dynamic = "force-dynamic";

/**
 * Diagnóstico de implantação: confirma se o Supabase está configurado e se
 * o banco foi instalado (lê tabelas públicas do catálogo com a chave pública).
 * Não expõe dados de alunos nem segredos.
 */
export async function GET() {
  if (isDemoMode) return NextResponse.json({ modo: "demonstracao", supabase: false, ok: process.env.VERCEL_ENV !== "production" }, { status: process.env.VERCEL_ENV === "production" ? 503 : 200 });
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const [planos, auth] = await Promise.all([
    sb.from("plans").select("id"),
    fetch(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store" }).then((r) => r.status).catch(() => 0),
  ]);
  const saudavel = auth === 200 && !planos.error;
  return NextResponse.json({
    modo: "producao",
    ok: saudavel,
    supabase: true,
    auth: auth === 200 ? "ok" : `status ${auth}`,
    banco: planos.error ? { instalado: false, erro: planos.error.message, codigo: planos.error.code } : { instalado: (planos.data?.length ?? 0) > 0, planos: planos.data?.length ?? 0 },
  }, { status: saudavel ? 200 : 503, headers: { "cache-control": "no-store" } });
}
