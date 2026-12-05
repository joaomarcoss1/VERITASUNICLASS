import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { publica, questaoPorId } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { ResultadoSimulado } from "@/components/estudo/resultado-simulado";

export const metadata: Metadata = { title: "Correção do simulado" };
export const dynamic = "force-dynamic";

export default async function ResultadoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = (await getProgresso()).simulados.find((x) => x.id === id);
  if (!s) notFound();
  const itens = s.detalhes.questoes.flatMap((qid) => {
    const q = questaoPorId(qid);
    if (!q) return [];
    const r = s.detalhes.respostas[qid];
    return [{ q: publica(q), gabarito: q.correta, comentario: q.comentario, marcada: r?.l ?? null, correta: r?.l ? !!r.c : null }];
  });
  return (
    <div className="escalonado space-y-5">
      <Link href="/simulados" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Simulados</Link>
      <ResultadoSimulado titulo={s.titulo} regra={s.regra} itens={itens} />
    </div>
  );
}
