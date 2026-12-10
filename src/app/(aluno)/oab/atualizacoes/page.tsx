import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RESUMOS_OAB } from "@/conteudo/oab";
import { AVISOS_OAB } from "@/conteudo/oab/estrategia";
import { nomeDisciplina } from "@/lib/catalog";
import { CabecalhoPagina } from "@/components/ui/card";

export const metadata: Metadata = { title: "Atualizações OAB 2026" };

/** Mudanças legislativas e decisões recentes que entram no estudo para o Exame de Ordem. */
export default function AtualizacoesOabPage() {
  const comMudancas = RESUMOS_OAB.filter((r) => r.atualizacoes.length);
  const total = comMudancas.reduce((s, r) => s + r.atualizacoes.length, 0);
  return (
    <div className="escalonado space-y-6">
      <Link href="/oab" className="inline-flex items-center gap-1 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Preparatório OAB</Link>
      <CabecalhoPagina
        sobretitulo="Modo OAB · edição 2026"
        titulo="Atualizações para a OAB"
        descricao={`${total} mudanças em leis e na jurisprudência dos tribunais superiores que alteram respostas de questões, em ${comMudancas.length} disciplinas.`}
      />
      <ul className="space-y-4">
        {comMudancas.map((r) => (
          <li key={r.d} className="rounded-2xl border border-borda bg-superficie p-5">
            <h2 className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: `var(--disc-${r.d})` }} aria-hidden />{nomeDisciplina(r.d)}</span>
              <Link href={`/oab/${r.d}`} className="text-[0.8125rem] font-medium text-info hover:underline">Resumo completo</Link>
            </h2>
            <ul className="mt-3 space-y-3 text-sm">
              {r.atualizacoes.map((u) => (
                <li key={u.t} className="border-l-2 border-veritas-ouro pl-3"><p>{u.t}</p><p className="mt-0.5 text-[0.8125rem] text-texto-suave">{u.base}</p></li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="text-[0.75rem] text-texto-suave">{AVISOS_OAB.legislacao} {AVISOS_OAB.material}</p>
    </div>
  );
}
