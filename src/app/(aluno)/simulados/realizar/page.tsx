import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DISCIPLINAS, EDITAIS } from "@/lib/catalog";
import { publica } from "@/conteudo";
import { montarProvaEdital, montarSimulado } from "@/lib/simulado";
import { Prova } from "@/components/estudo/prova";

export const metadata: Metadata = { title: "Simulado em andamento" };
export const dynamic = "force-dynamic";

export default async function RealizarPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const edital = EDITAIS.find((e) => e.id === sp.e && e.prova);
  if (edital?.prova) {
    if (!sp.s) redirect(`/simulados/realizar?e=${edital.id}&s=${Math.floor(Math.random() * 1e9)}`);
    const tipo = edital.banca === "Cebraspe" ? "certo_errado" : "multipla_escolha";
    const questoes = montarProvaEdital(edital.pesos, Number(sp.s) || 1, tipo).map(publica);
    const titulo = `Simulado completo · ${edital.nome}`;
    return <Prova chave={`${edital.id}-${sp.s}`} titulo={titulo} regra={edital.prova.regra} minutos={edital.prova.minutos} questoes={questoes} />;
  }
  const validas = new Set<string>(DISCIPLINAS.map((d) => d.id));
  const disc = (sp.d ?? "").split(",").filter((d) => validas.has(d));
  if (!disc.length) redirect("/simulados");
  if (!sp.s) {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("s", String(Math.floor(Math.random() * 1e9)));
    redirect(`/simulados/realizar?${u.toString()}`);
  }
  const n = Math.min(120, Math.max(5, Number(sp.n) || 10));
  const regra = sp.r === "cebraspe" ? "cebraspe" : "sem_penalidade";
  const minutos = Math.min(330, Math.max(5, Number(sp.t) || n * 3));
  const questoes = montarSimulado(disc, n, Number(sp.s) || 1).map(publica);
  const titulo = (sp.titulo ?? "Simulado personalizado").slice(0, 80);
  return <Prova chave={`${disc.join(",")}-${n}-${sp.s}`} titulo={titulo} regra={regra} minutos={minutos} questoes={questoes} />;
}
