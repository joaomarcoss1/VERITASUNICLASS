import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ExternalLink, Newspaper } from "lucide-react";
import { getPainel } from "@/lib/data/painel";
import { CabecalhoPagina } from "@/components/ui/card";

export const metadata: Metadata = { title: "Insights" };
export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const painel = await getPainel();
  if ("precisaOnboarding" in painel) redirect("/onboarding");
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Acompanhar" titulo="Insights" descricao="Editais, bancas e mudanças que afetam a sua preparação — curados pela equipe pedagógica." />
      {painel.insights.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-borda-forte p-10 text-center text-sm text-texto-suave">Nenhuma novidade publicada ainda para a sua área.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {painel.insights.map((n) => (
            <article key={n.id} className="cartao-premium flex flex-col rounded-2xl border border-borda p-5">
              <div className="flex items-center gap-2 text-[0.75rem] text-texto-suave">
                <Newspaper className="h-4 w-4" /><span className="rounded-md bg-superficie-alta px-1.5 py-0.5 font-semibold text-texto">{n.tag}</span>
                <span>{new Date(n.data).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}</span>
              </div>
              <h2 className="mt-3 text-[0.9375rem] font-semibold leading-snug">{n.titulo}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-texto-suave">{n.resumo}</p>
              {n.fonteUrl && <a href={n.fonteUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-info hover:underline">Ler na fonte <ExternalLink className="h-3.5 w-3.5" /></a>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
