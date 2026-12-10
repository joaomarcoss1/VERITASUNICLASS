import type { Metadata } from "next";
import { PESOS_OAB } from "@/lib/oab";
import { ehOficial } from "@/conteudo/rotulos";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, FileQuestion } from "lucide-react";
import { todasPublicas } from "@/lib/questoes";
import { getProgresso } from "@/lib/progresso";
import { CabecalhoPagina } from "@/components/ui/card";
import { QuestaoCartao } from "@/components/estudo/questao";
import { FiltrosQuestoes } from "@/components/estudo/filtros";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Banco de Questões" };
export const dynamic = "force-dynamic";

const POR_PAGINA = 10;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Números de página visíveis: primeira, última e vizinhas da atual (0 = reticências). */
function janela(atual: number, total: number): number[] {
  const set = new Set([1, total, atual - 1, atual, atual + 1].filter((n) => n >= 1 && n <= total));
  const ord = [...set].sort((a, b) => a - b);
  return ord.flatMap((n, i) => (i > 0 && n - ord[i - 1] > 1 ? [0, n] : [n]));
}

export default async function QuestoesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const prog = await getProgresso();
  const termo = sp.q ? norm(sp.q) : "";
  const [nMin, nMax] = (sp.n ?? "").split("-").map(Number);

  const todas = await todasPublicas();
  const anos = [...new Set(todas.map((q) => q.ano))].sort((a, b) => b - a);
  const bancas = [...new Set(todas.map((q) => q.banca))].sort();
  const lista = todas.filter((q) => {
    if (sp.o === "enem" && q.orgao !== "ENEM") return false;
    if (sp.o === "veritas" && ehOficial(q)) return false;
    if (sp.y && String(q.ano) !== sp.y) return false;
    if (sp.d && q.disciplina !== sp.d) return false;
    if (sp.area === "oab" && !(q.disciplina in PESOS_OAB)) return false;
    if (sp.a && q.assunto !== sp.a) return false;
    if (sp.t && q.tipo !== sp.t) return false;
    if (sp.b && q.banca !== sp.b) return false;
    if (nMin && (q.dificuldade < nMin || q.dificuldade > (nMax || nMin))) return false;
    const r = prog.respostas[q.id];
    if (sp.s === "nao" && r) return false;
    if (sp.s === "erradas" && (!r || r.c)) return false;
    if (sp.s === "certas" && (!r || !r.c)) return false;
    if (termo && !norm(`${q.id} ${q.enunciado} ${q.alternativas.join(" ")} ${q.assunto}`).includes(termo)) return false;
    return true;
  });

  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pagina = Math.min(paginas, Math.max(1, Number(sp.p) || 1));
  const itens = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const feitas = Object.values(prog.respostas);
  const acerto = feitas.length ? Math.round((100 * feitas.filter((r) => r.c).length) / feitas.length) : 0;

  const link = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("p", String(p));
    return `/questoes?${u.toString()}`;
  };

  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina
        sobretitulo="Praticar"
        titulo="Banco de Questões"
        descricao="Inéditas Veritas comentadas, com base legal, e provas oficiais do ENEM (INEP, 2009–2023) com gabarito oficial."
        acoes={
          <div className="flex gap-6 text-right">
            <div><p className="num text-xl font-semibold">{todas.length.toLocaleString("pt-BR")}</p><p className="text-[0.75rem] text-texto-suave">no acervo</p></div>
            <div><p className="num text-xl font-semibold">{feitas.length}</p><p className="text-[0.75rem] text-texto-suave">resolvidas</p></div>
            <div><p className="num text-xl font-semibold text-acerto">{acerto}%</p><p className="text-[0.75rem] text-texto-suave">de acerto</p></div>
          </div>
        }
      />

      <Suspense><FiltrosQuestoes total={lista.length} anos={anos} bancas={bancas} /></Suspense>

      {itens.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borda-forte p-10 text-center">
          <FileQuestion className="mx-auto h-8 w-8 text-texto-suave" />
          <p className="mt-3 font-semibold">Nenhuma questão com esses filtros</p>
          <p className="mt-1 text-sm text-texto-suave">Tente remover algum filtro ou buscar outro termo.</p>
          <Link href="/questoes" className={botaoClasses("secundaria", "mt-4")}>Limpar filtros</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {itens.map((q, i) => (
            <QuestaoCartao key={q.id} q={q} numero={(pagina - 1) * POR_PAGINA + i + 1} anterior={prog.respostas[q.id]} />
          ))}
        </div>
      )}

      {paginas > 1 && (
        <nav className="flex items-center justify-center gap-1.5" aria-label="Paginação">
          <Link aria-disabled={pagina === 1} href={link(Math.max(1, pagina - 1))} className={cn(botaoClasses("secundaria", "h-9 px-3"), pagina === 1 && "pointer-events-none opacity-40")}><ChevronLeft className="h-4 w-4" /> Anterior</Link>
          {janela(pagina, paginas).map((p, i) => p === 0 ? (
            <span key={`r${i}`} className="px-1 text-texto-suave" aria-hidden>…</span>
          ) : (
            <Link key={p} href={link(p)} aria-current={p === pagina ? "page" : undefined} className={cn("num grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold", p === pagina ? "bg-primaria text-primaria-texto" : "hover:bg-superficie-alta")}>{p}</Link>
          ))}
          <Link aria-disabled={pagina === paginas} href={link(Math.min(paginas, pagina + 1))} className={cn(botaoClasses("secundaria", "h-9 px-3"), pagina === paginas && "pointer-events-none opacity-40")}>Próxima <ChevronRight className="h-4 w-4" /></Link>
        </nav>
      )}
    </div>
  );
}
