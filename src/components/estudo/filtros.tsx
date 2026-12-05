"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CONTEUDOS, DISCIPLINAS } from "@/lib/catalog";

const sel = "h-10 w-full min-w-0 rounded-lg border border-borda bg-superficie px-3 text-sm text-texto outline-none transition focus:border-info focus:ring-2 focus:ring-info/20";

/** Filtros combináveis do banco de questões (estado na URL, compartilhável). */
export function FiltrosQuestoes({ total, anos, bancas }: { total: number; anos: number[]; bancas: string[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const v = (k: string) => sp.get(k) ?? "";

  function mudar(k: string, valor: string) {
    const p = new URLSearchParams(sp.toString());
    if (valor) p.set(k, valor); else p.delete(k);
    if (k === "d") p.delete("a");
    p.delete("p");
    router.push(`/questoes?${p.toString()}`, { scroll: false });
  }

  const disc = v("d");
  const assuntos = disc ? CONTEUDOS[disc] ?? [] : [];
  const ativos = ["d", "a", "t", "b", "n", "s", "q", "o", "y"].filter((k) => v(k)).length;

  return (
    <div className="cartao-premium rounded-2xl border border-borda p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold"><SlidersHorizontal className="h-4 w-4" /> Filtrar questões</p>
        {ativos > 0 && (
          <button type="button" onClick={() => router.push("/questoes", { scroll: false })} className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-info hover:underline">
            <X className="h-3.5 w-3.5" /> Limpar {ativos} filtro(s)
          </button>
        )}
      </div>
      <form
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(e) => { e.preventDefault(); mudar("q", String(new FormData(e.currentTarget).get("q") ?? "").trim()); }}
      >
        <label className="relative sm:col-span-2 lg:col-span-4">
          <span className="sr-only">Buscar no enunciado</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
          <input name="q" defaultValue={v("q")} key={v("q")} placeholder="Buscar por palavra-chave no enunciado (ex.: crase, habeas corpus, pregão)…" className={`${sel} pl-9`} />
        </label>
        <select aria-label="Disciplina" className={sel} value={disc} onChange={(e) => mudar("d", e.target.value)}>
          <option value="">Todas as disciplinas</option>
          {DISCIPLINAS.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
        <select aria-label="Assunto" className={sel} value={v("a")} onChange={(e) => mudar("a", e.target.value)} disabled={!disc}>
          <option value="">{disc ? "Todos os assuntos" : "Escolha a disciplina"}</option>
          {assuntos.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select aria-label="Estilo de banca" className={sel} value={v("b")} onChange={(e) => mudar("b", e.target.value)}>
          <option value="">Todas as bancas</option>
          {bancas.map((b) => (
            <option key={b} value={b}>{b === "Cebraspe" ? "Estilo Cebraspe (certo/errado)" : b === "FCC" ? "Estilo FCC (múltipla escolha)" : b === "INEP" ? "INEP (ENEM)" : b}</option>
          ))}
        </select>
        <select aria-label="Origem" className={sel} value={v("o")} onChange={(e) => mudar("o", e.target.value)}>
          <option value="">Todas as origens</option>
          <option value="veritas">Inéditas Veritas (comentadas)</option>
          <option value="enem">Provas oficiais do ENEM</option>
        </select>
        <select aria-label="Ano" className={sel} value={v("y")} onChange={(e) => mudar("y", e.target.value)}>
          <option value="">Todos os anos</option>
          {anos.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select aria-label="Situação" className={sel} value={v("s")} onChange={(e) => mudar("s", e.target.value)}>
          <option value="">Todas as questões</option>
          <option value="nao">Não resolvidas</option>
          <option value="erradas">Que errei</option>
          <option value="certas">Que acertei</option>
        </select>
        <select aria-label="Dificuldade" className={sel} value={v("n")} onChange={(e) => mudar("n", e.target.value)}>
          <option value="">Qualquer dificuldade</option>
          <option value="1-2">Fácil</option>
          <option value="3">Média</option>
          <option value="4-5">Difícil</option>
        </select>
        <select aria-label="Tipo" className={sel} value={v("t")} onChange={(e) => mudar("t", e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="multipla_escolha">Múltipla escolha</option>
          <option value="certo_errado">Certo ou errado</option>
        </select>
        <p className="flex items-center text-[0.8125rem] text-texto-suave sm:col-span-2 lg:col-span-4 lg:justify-end">
          <strong className="num mr-1 font-semibold text-texto">{total.toLocaleString("pt-BR")}</strong> questão(ões) encontrada(s)
        </p>
      </form>
    </div>
  );
}
