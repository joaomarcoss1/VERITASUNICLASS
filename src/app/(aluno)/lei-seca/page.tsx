import type { Metadata } from "next";
import Link from "next/link";
import { Scale, Search } from "lucide-react";
import { GRUPOS_LEI, LEIS, carregarLei, type ItemLei } from "@/conteudo/leis";
import { CabecalhoPagina } from "@/components/ui/card";
import { ItemTexto } from "@/components/lei-seca/texto-lei";

export const metadata: Metadata = { title: "Lei Seca" };
export const dynamic = "force-dynamic";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Achado = { slug: string; apelido: string; parte: number; itens: ItemLei[] };

/** Busca em todas as leis: devolve o artigo inteiro (caput + parágrafos) que contém o termo. */
async function buscar(termo: string, limite = 40): Promise<Achado[]> {
  const alvo = norm(termo);
  const out: Achado[] = [];
  for (const r of LEIS) {
    const lei = await carregarLei(r.slug);
    if (!lei) continue;
    lei.partes.forEach((p, pi) => {
      let atual: ItemLei[] | null = null;
      const fechar = () => { if (atual && atual.some((x) => norm(`${x.r ?? ""} ${x.x ?? ""}`).includes(alvo)) && out.length < limite) out.push({ slug: r.slug, apelido: r.apelido, parte: pi, itens: atual }); };
      for (const it of p.itens) {
        if (it.k === "a") { fechar(); atual = [it]; }
        else if (it.k === "d" && atual) atual.push(it);
        else if (it.k !== "d") { fechar(); atual = null; }
      }
      fechar();
    });
    if (out.length >= limite) break;
  }
  return out;
}

export default async function LeiSecaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const termo = (q ?? "").trim().slice(0, 80);
  const achados = termo.length >= 3 ? await buscar(termo) : [];
  const total = LEIS.reduce((n, l) => n + l.artigos, 0);
  const grupos = Object.entries(GRUPOS_LEI).map(([id, nome]) => ({ id, nome, leis: LEIS.filter((l) => l.grupo === id) })).filter((g) => g.leis.length);

  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina
        sobretitulo="Estudar"
        titulo="Lei Seca"
        descricao={`Texto vigente de ${LEIS.length} leis cobradas em concursos (${total.toLocaleString("pt-BR")} artigos), com as notas de cada alteração. Atualizado a partir do portal oficial do Congresso Nacional.`}
      />

      <form className="relative" action="/lei-seca">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
        <input name="q" defaultValue={termo} minLength={3} placeholder="Buscar em todas as leis (ex.: prazo de validade do concurso, legítima defesa, pregão)…" aria-label="Buscar na lei seca"
          className="h-12 w-full rounded-xl border border-borda bg-superficie pl-9 pr-24 text-sm outline-none focus:border-info focus:ring-2 focus:ring-info/20" />
        <button className="absolute right-1.5 top-1.5 h-9 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto">Buscar</button>
      </form>

      {termo.length >= 3 && (
        <section className="space-y-3" aria-label="Resultados da busca">
          <p className="text-sm text-texto-suave">{achados.length ? `${achados.length}${achados.length === 40 ? "+" : ""} artigo(s) com “${termo}”` : `Nenhum artigo com “${termo}”.`}</p>
          {achados.map((a, i) => (
            <article key={i} className="cartao-premium rounded-xl border border-borda p-4">
              <Link href={`/lei-seca/${a.slug}?p=${a.parte}#${a.itens[0].id}`} className="text-[0.75rem] font-semibold uppercase tracking-wider text-info hover:underline">{a.apelido} · {a.itens[0].r}</Link>
              <div className="-mt-3">{a.itens.slice(0, 8).map((it, j) => <ItemTexto key={j} it={it} termo={termo} />)}</div>
              {a.itens.length > 8 && <p className="mt-2 text-[0.75rem] text-texto-suave">… continua no texto completo</p>}
            </article>
          ))}
        </section>
      )}

      {grupos.map((g) => (
        <section key={g.id} className="space-y-3">
          <h2 className="sobrelinha">{g.nome}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {g.leis.map((l) => (
              <li key={l.slug}>
                <Link href={`/lei-seca/${l.slug}`} className="cartao-premium group flex h-full gap-3 rounded-xl border border-borda p-4 transition hover:border-borda-forte">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-veritas-tinta text-veritas-ouro dark:bg-superficie-alta"><Scale className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{l.apelido}</span>
                    <span className="block text-[0.8125rem] text-texto-suave">{l.titulo}</span>
                    <span className="num mt-1 block text-[0.75rem] text-texto-suave">{l.artigos} artigos · {l.partes.length} parte(s)</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-[0.75rem] text-texto-suave">Fonte: Congresso Nacional e Câmara dos Deputados — portal normas.leg.br (licença CC BY 4.0). Texto compilado sem valor oficial: em caso de divergência, vale o publicado no Diário Oficial da União.</p>
    </div>
  );
}
