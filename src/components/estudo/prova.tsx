"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Bookmark, ChevronLeft, ChevronRight, Clock3, Flag, Loader2 } from "lucide-react";
import type { QuestaoPublica } from "@/conteudo";
import { finalizarSimulado } from "@/app/actions/estudo";
import { nomeDisciplina } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { TextoRico } from "./texto-rico";
import { ResultadoSimulado, type ItemCorrigido } from "./resultado-simulado";
import { textoAlternativa } from "@/conteudo/rotulos";

type Props = { chave: string; titulo: string; regra: "sem_penalidade" | "cebraspe"; minutos: number; questoes: QuestaoPublica[] };

/** Caderno de prova: cronômetro, navegação por grade, marcação para revisão e rascunho salvo no aparelho. */
export function Prova({ chave, titulo, regra, minutos, questoes }: Props) {
  const store = `vu-simulado:${chave}`;
  const [resp, setResp] = useState<Record<string, string>>({});
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [atual, setAtual] = useState(0);
  const [restante, setRestante] = useState(minutos * 60);
  const [resultado, setResultado] = useState<ItemCorrigido[] | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pend, iniciar] = useTransition();
  const inicio = useRef(Date.now());

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(store) ?? "null");
      if (s?.resp) { setResp(s.resp); setMarcadas(s.marcadas ?? []); inicio.current = s.inicio ?? Date.now(); }
    } catch {}
  }, [store]);
  useEffect(() => {
    if (resultado) return;
    try { localStorage.setItem(store, JSON.stringify({ resp, marcadas, inicio: inicio.current })); } catch {}
  }, [resp, marcadas, store, resultado]);
  useEffect(() => {
    if (resultado) return;
    const id = setInterval(() => setRestante(Math.max(0, minutos * 60 - Math.floor((Date.now() - inicio.current) / 1000))), 1000);
    return () => clearInterval(id);
  }, [minutos, resultado]);

  function finalizar() {
    setErro(null);
    iniciar(async () => {
      const r = await finalizarSimulado({ titulo, regra, duracao: Math.max(1, Math.round((Date.now() - inicio.current) / 60000)), questoes: questoes.map((q) => q.id), respostas: resp });
      if (!r.ok) { setErro(r.erro); return; }
      try { localStorage.removeItem(store); } catch {}
      setResultado(questoes.map((q) => ({ q, ...r.correcao[q.id] })));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  useEffect(() => { if (restante === 0 && !resultado && !pend) finalizar(); }, [restante]); // eslint-disable-line react-hooks/exhaustive-deps

  const respondidas = useMemo(() => Object.keys(resp).length, [resp]);
  if (resultado) {
    return (
      <div className="space-y-5">
        <ResultadoSimulado titulo={titulo} regra={regra} itens={resultado} />
        <div className="flex flex-wrap gap-2"><Link href="/simulados" className="inline-flex h-10 items-center rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto">Voltar aos simulados</Link><Link href="/fixacao" className="inline-flex h-10 items-center rounded-lg border border-borda px-4 text-sm font-semibold">Revisar meus erros</Link></div>
      </div>
    );
  }

  const q = questoes[atual];
  const ls = q.tipo === "certo_errado" ? ["C", "E"] : q.alternativas.map((_, i) => String.fromCharCode(65 + i));
  const mm = String(Math.floor(restante / 60)).padStart(2, "0"), ss = String(restante % 60).padStart(2, "0");

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_280px]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="sobrelinha">{regra === "cebraspe" ? "Regra Cebraspe · erro anula acerto" : "Correção comum"}</p>
            <h1 className="titulo-institucional mt-1 text-[1.5rem] leading-tight">{titulo}</h1>
          </div>
          <span className={cn("num inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-lg font-semibold", restante < 300 ? "border-erro/40 bg-erro/10 text-erro" : "border-borda bg-superficie")} role="timer" aria-label="Tempo restante">
            <Clock3 className="h-4 w-4" /> {mm}:{ss}
          </span>
        </div>

        <article key={q.id} className="animate-sobe-fade rounded-2xl border border-borda bg-superficie p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[0.75rem] text-texto-suave">
            <span className="num rounded-md bg-primaria px-1.5 py-0.5 font-bold text-primaria-texto">{atual + 1}</span>
            <span className="h-2 w-2 rounded-full" style={{ background: `var(--disc-${q.disciplina})` }} aria-hidden />{nomeDisciplina(q.disciplina)} › {q.assunto}
            <button type="button" onClick={() => setMarcadas((m) => (m.includes(q.id) ? m.filter((x) => x !== q.id) : [...m, q.id]))} className={cn("ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium", marcadas.includes(q.id) ? "bg-revisar/15 text-revisar" : "hover:bg-superficie-alta")}>
              <Bookmark className="h-3.5 w-3.5" /> {marcadas.includes(q.id) ? "Marcada p/ revisar" : "Revisar depois"}
            </button>
          </div>
          <TextoRico texto={q.enunciado} className="text-[0.9375rem] leading-relaxed" />
          <ul className="mt-4 space-y-2" role="radiogroup" aria-label="Alternativas">
            {ls.map((l, i) => (
              <li key={l}>
                <button type="button" role="radio" aria-checked={resp[q.id] === l}
                  onClick={() => setResp((r) => (r[q.id] === l ? Object.fromEntries(Object.entries(r).filter(([k]) => k !== q.id)) : { ...r, [q.id]: l }))}
                  className={cn("flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition", resp[q.id] === l ? "border-info/50 bg-info/[.06]" : "border-transparent hover:border-borda hover:bg-superficie-alta/70")}>
                  <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[0.75rem] font-bold", resp[q.id] === l ? "border-info bg-info text-white" : "border-borda-forte")}>{l}</span>
                  <span className="min-w-0 pt-0.5 leading-relaxed"><TextoRico texto={textoAlternativa(q.alternativas, i, l)} compacto /></span>
                </button>
              </li>
            ))}
          </ul>
          {regra === "cebraspe" && <p className="mt-3 text-[0.75rem] text-texto-suave">Na regra Cebraspe, deixar em branco não pontua nem desconta. Clique de novo para desmarcar.</p>}
        </article>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" disabled={atual === 0} onClick={() => setAtual((a) => a - 1)} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-borda px-4 text-sm font-semibold disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Anterior</button>
          {atual < questoes.length - 1
            ? <button type="button" onClick={() => setAtual((a) => a + 1)} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto">Próxima <ChevronRight className="h-4 w-4" /></button>
            : <button type="button" onClick={() => setConfirmar(true)} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-veritas-ouro px-4 text-sm font-semibold text-veritas-tinta"><Flag className="h-4 w-4" /> Finalizar</button>}
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-borda bg-superficie p-4 xl:sticky xl:top-20">
        <p className="text-[0.8125rem] font-semibold">Folha de respostas</p>
        <p className="num mt-0.5 text-[0.75rem] text-texto-suave">{respondidas} de {questoes.length} respondidas</p>
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {questoes.map((x, i) => (
            <button key={x.id} type="button" onClick={() => setAtual(i)} aria-label={`Ir para a questão ${i + 1}`} aria-current={i === atual ? "true" : undefined}
              className={cn("num relative grid h-9 place-items-center rounded-lg text-[0.75rem] font-semibold transition",
                resp[x.id] ? "bg-primaria text-primaria-texto" : "bg-superficie-alta ring-1 ring-borda hover:ring-borda-forte",
                i === atual && "ring-2 ring-veritas-ouro")}>
              {resp[x.id] ?? i + 1}
              {marcadas.includes(x.id) && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-revisar" aria-hidden />}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setConfirmar(true)} className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-veritas-ouro text-sm font-semibold text-veritas-tinta"><Flag className="h-4 w-4" /> Entregar prova</button>
        {confirmar && (
          <div className="mt-3 rounded-xl border border-borda bg-superficie-alta p-3 text-[0.8125rem] animate-sobe-fade" role="alertdialog" aria-label="Confirmar entrega">
            <p>{questoes.length - respondidas > 0 ? `Você deixou ${questoes.length - respondidas} em branco.` : "Todas respondidas."} Entregar agora?</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={finalizar} disabled={pend} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primaria px-3 font-semibold text-primaria-texto">{pend && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Entregar</button>
              <button type="button" onClick={() => setConfirmar(false)} className="h-8 rounded-md px-3 font-medium hover:bg-superficie">Continuar</button>
            </div>
          </div>
        )}
        {erro && <p className="mt-2 text-[0.75rem] text-erro" role="alert">{erro}</p>}
      </aside>
    </div>
  );
}
