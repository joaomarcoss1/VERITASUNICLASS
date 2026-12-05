import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DISCIPLINAS } from "@/lib/catalog";
import { publica } from "@/conteudo";
import { montarSimulado } from "@/lib/simulado";
import { Prova } from "@/components/estudo/prova";

export const metadata: Metadata = { title: "Simulado em andamento" };
export const dynamic = "force-dynamic";

export default async function RealizarPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const validas = new Set<string>(DISCIPLINAS.map((d) => d.id));
  const disc = (sp.d ?? "").split(",").filter((d) => validas.has(d));
  if (!disc.length) redirect("/simulados");
  if (!sp.s) {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("s", String(Math.floor(Math.random() * 1e9)));
    redirect(`/simulados/realizar?${u.toString()}`);
  }
  const n = Math.min(60, Math.max(5, Number(sp.n) || 10));
  const regra = sp.r === "cebraspe" ? "cebraspe" : "sem_penalidade";
  const minutos = Math.min(300, Math.max(5, Number(sp.t) || n * 3));
  const questoes = montarSimulado(disc, n, Number(sp.s) || 1).map(publica);
  const titulo = (sp.titulo ?? "Simulado personalizado").slice(0, 80);
  return <Prova chave={`${disc.join(",")}-${n}-${sp.s}`} titulo={titulo} regra={regra} minutos={minutos} questoes={questoes} />;
}
