import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileSignature } from "lucide-react";
import { AREAS_2F, GERAL_2F } from "@/conteudo/segunda-fase";
import { CabecalhoPagina, Card, CardTitulo } from "@/components/ui/card";
import { botaoClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "OAB 2ª fase" };

export default function SegundaFasePage() {
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina
        sobretitulo="Estudar"
        titulo="OAB 2ª fase — Prática Profissional"
        descricao="Edição 2026: técnica da peça, estrutura de cada peça, teses recorrentes, questões discursivas com resposta-padrão e peça cronometrada com espelho de correção, nas 7 áreas."
        acoes={<span className="flex flex-wrap gap-2"><Link href="/oab?fase=2" className={botaoClasses("primaria")}>Estratégia e plano de 8 semanas</Link><Link href="/cursos/oab-segunda-fase" className={botaoClasses("secundaria")}><BookOpen className="h-4 w-4" /> Trilha de aulas</Link></span>}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardTitulo subtitulo="Prova discursiva da FGV">Como é a prova</CardTitulo>
          <dl className="grid grid-cols-2 gap-3">
            {GERAL_2F.estrutura.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-superficie-alta p-3">
                <dt className="text-[0.75rem] text-texto-suave">{k}</dt>
                <dd className="mt-0.5 font-semibold text-texto">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <CardTitulo subtitulo="O que mais reprova">Regras de ouro</CardTitulo>
          <ul className="space-y-2 text-sm text-texto">
            {GERAL_2F.regras.map((r) => <li key={r} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-veritas-ouro" aria-hidden />{r}</li>)}
          </ul>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="sobrelinha">Escolha a sua área</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {AREAS_2F.map((a) => (
            <li key={a.id}>
              <Link href={`/segunda-fase/${a.id}`} className="cartao-premium group flex h-full flex-col gap-3 rounded-xl border border-borda p-4 transition hover:border-borda-forte">
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: `var(--disc-${a.disciplina})` }}><FileSignature className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-texto">{a.nome}</span>
                    <span className="block text-[0.8125rem] text-texto-suave">{a.pecas.length} peças · {a.discursivas.length} discursivas · {a.simulados.length} peças simuladas</span>
                  </span>
                </span>
                <span className="line-clamp-3 text-[0.8125rem] text-texto-suave">{a.resumo}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-[0.8125rem] font-medium text-info">Estudar {a.nome} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-[0.75rem] text-texto-suave">Material didático inédito da Academia Veritas, com casos fictícios. As regras do exame (consulta permitida, critérios e datas) são definidas no edital de cada edição — confira sempre o edital vigente.</p>
    </div>
  );
}
