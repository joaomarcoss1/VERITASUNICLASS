import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Search } from "lucide-react";
import { carregarLei, linkOficial, resumoLei, type ItemLei } from "@/conteudo/leis";
import { ItemTexto } from "@/components/lei-seca/texto-lei";
import { ContadorLidas, MarcarLida, SinalLida } from "@/components/lei-seca/progresso";
import { botaoClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ p?: string; q?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = resumoLei((await params).slug);
  return { title: r ? `${r.apelido} · Lei Seca` : "Lei Seca" };
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function LeiPage({ params, searchParams }: P) {
  const { slug } = await params;
  const sp = await searchParams;
  const lei = await carregarLei(slug);
  if (!lei) notFound();
  const n = Math.min(lei.partes.length - 1, Math.max(0, Number(sp.p) || 0));
  const parte = lei.partes[n];
  const termo = (sp.q ?? "").trim().slice(0, 80);

  // Busca dentro da lei: artigos (com parágrafos) que contêm o termo
  let resultados: { parte: number; itens: ItemLei[] }[] = [];
  if (termo.length >= 2) {
    const alvo = norm(termo);
    lei.partes.forEach((p, pi) => {
      let grupo: ItemLei[] | null = null;
      const fechar = () => { if (grupo?.some((x) => norm(`${x.r ?? ""} ${x.x ?? ""}`).includes(alvo))) resultados.push({ parte: pi, itens: grupo }); };
      for (const it of p.itens) {
        if (it.k === "a") { fechar(); grupo = [it]; } else if (it.k === "d" && grupo) grupo.push(it); else { fechar(); grupo = null; }
      }
      fechar();
    });
    resultados = resultados.slice(0, 80);
  }

  const link = (i: number) => `/lei-seca/${slug}?p=${i}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/lei-seca" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Lei Seca</Link>
        <a href={linkOficial(lei.urn)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-info hover:underline">Ver no portal oficial <ExternalLink className="h-3.5 w-3.5" /></a>
      </div>

      <header>
        <p className="sobrelinha">{lei.apelido}</p>
        <h1 className="titulo-institucional text-[1.5rem] leading-tight sm:text-[1.75rem]">{lei.titulo}</h1>
        {lei.ementa && <p className="mt-1.5 max-w-3xl text-sm text-texto-suave">{lei.ementa}</p>}
        <p className="num mt-2 flex flex-wrap items-center gap-x-3 text-[0.75rem] text-texto-suave">
          <span>{lei.artigos} artigos</span>
          {lei.atualizadoEm && <span>Texto vigente consultado em {new Date(`${lei.atualizadoEm}T12:00:00`).toLocaleDateString("pt-BR")}</span>}
          <ContadorLidas slug={slug} total={lei.partes.length} />
        </p>
      </header>

      <form className="relative max-w-xl" action={`/lei-seca/${slug}`}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
        <input name="q" defaultValue={termo} placeholder={`Buscar no texto (${lei.apelido})…`} aria-label="Buscar nesta lei"
          className="h-10 w-full rounded-lg border border-borda bg-superficie pl-9 pr-3 text-sm outline-none focus:border-info focus:ring-2 focus:ring-info/20" />
      </form>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0">
          {termo.length >= 2 ? (
            <section className="space-y-3">
              <p className="text-sm text-texto-suave">{resultados.length ? `${resultados.length} artigo(s) com “${termo}”.` : `Nenhum artigo com “${termo}”.`} <Link href={link(n)} className="font-semibold text-info hover:underline">Voltar à leitura</Link></p>
              {resultados.map((r, i) => (
                <article key={i} className="cartao-premium rounded-xl border border-borda p-4">
                  <Link href={`${link(r.parte)}#${r.itens[0].id}`} className="text-[0.75rem] font-semibold uppercase tracking-wider text-info hover:underline">{lei.partes[r.parte].titulo}</Link>
                  <div className="-mt-3">{r.itens.map((it, j) => <ItemTexto key={j} it={it} termo={termo} />)}</div>
                </article>
              ))}
            </section>
          ) : (
            <article className="cartao-premium rounded-2xl border border-borda px-4 py-6 sm:px-8">
              {parte.contexto && <p className="text-center text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-texto-suave">{parte.contexto}</p>}
              <div className="lei-texto">{parte.itens.map((it, i) => <ItemTexto key={i} it={it} />)}</div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-5">
                <Link aria-disabled={n === 0} href={link(n - 1)} className={cn(botaoClasses("secundaria", "h-10"), n === 0 && "pointer-events-none opacity-40")}><ChevronLeft className="h-4 w-4" /> Anterior</Link>
                <MarcarLida slug={slug} parte={n} />
                <Link aria-disabled={n === lei.partes.length - 1} href={link(n + 1)} className={cn(botaoClasses("secundaria", "h-10"), n === lei.partes.length - 1 && "pointer-events-none opacity-40")}>Próxima <ChevronRight className="h-4 w-4" /></Link>
              </div>
            </article>
          )}
          <p className="mt-4 text-[0.6875rem] text-texto-suave">Fonte: Congresso Nacional / Câmara dos Deputados — normas.leg.br (CC BY 4.0). Texto compilado sem valor oficial.</p>
        </main>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <nav aria-label="Sumário" className="cartao-premium rounded-xl border border-borda p-3">
            <p className="px-2 pb-2 text-[0.75rem] font-semibold uppercase tracking-wider text-texto-suave">Sumário</p>
            <ol className="max-h-[70vh] space-y-0.5 overflow-auto">
              {lei.partes.map((p, i) => (
                <li key={i}>
                  <Link href={link(i)} aria-current={i === n && !termo ? "page" : undefined}
                    className={cn("flex items-start gap-2 rounded-lg px-2 py-1.5 text-[0.8125rem] leading-snug", i === n && !termo ? "bg-superficie-alta font-semibold text-texto" : "text-texto-suave hover:bg-superficie-alta/60 hover:text-texto")}>
                    <span className="min-w-0 flex-1">{p.titulo}</span>
                    <SinalLida slug={slug} parte={i} />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </div>
  );
}
