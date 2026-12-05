import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlayCircle } from "lucide-react";
import { CabecalhoPagina } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { Catalogo } from "@/components/cursos/catalogo";

export const metadata: Metadata = { title: "Meus cursos" };

const EM_ANDAMENTO = [
  { t: "Direito Constitucional para Tribunais", m: "Aula 4 · Direitos e garantias fundamentais", p: 0.62, cor: "var(--disc-direito-constitucional)" },
  { t: "Português do Zero à Aprovação", m: "Aula 9 · Regência e crase", p: 0.38, cor: "var(--disc-portugues)" },
  { t: "Raciocínio Lógico Descomplicado", m: "Aula 2 · Equivalências lógicas", p: 0.15, cor: "var(--disc-raciocinio-logico)" },
];

export default function CursosPage() {
  return (
    <div className="escalonado space-y-7">
      <CabecalhoPagina sobretitulo="Assinatura · acesso total" titulo="Meus cursos" descricao="Pesquise e acesse, de forma ilimitada, os preparatórios do acervo Veritas." />

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Continuar estudando</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {EM_ANDAMENTO.map((c) => (
            <Link key={c.t} href="/cursos" className="cartao-premium group relative overflow-hidden rounded-2xl border border-borda p-5">
              <span className="absolute inset-y-0 left-0 w-1" style={{ background: c.cor }} aria-hidden />
              <p className="text-[0.9375rem] font-semibold leading-snug">{c.t}</p>
              <p className="mt-1 text-xs text-texto-suave">{c.m}</p>
              <div className="mt-4 flex items-center gap-3">
                <Barra valor={c.p} rotulo={`Progresso em ${c.t}`} className="h-1.5" cor={c.cor} />
                <span className="num text-xs font-semibold">{Math.round(c.p * 100)}%</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-info"><PlayCircle className="h-4 w-4 transition-transform group-hover:scale-110" /> Continuar</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[0.9375rem] font-semibold">Catálogo de preparatórios</h2>
        <Suspense><Catalogo /></Suspense>
      </section>
    </div>
  );
}
