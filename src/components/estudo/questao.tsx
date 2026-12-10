"use client";
import { useRef, useState, useTransition } from "react";
import { BarChart3, Check, MessageSquareText, Scissors, X } from "lucide-react";
import type { QuestaoPublica } from "@/conteudo";
import { ROTULO_DIFICULDADE, ehOficial, textoAlternativa } from "@/conteudo/rotulos";
import { responderQuestao, type Correcao } from "@/app/actions/estudo";
import { nomeDisciplina } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { TextoRico } from "./texto-rico";

type Origem = "banco" | "aula" | "revisao" | "diagnostico";
type Nivel = 1 | 2 | 3;
const NIVEIS: { v: Nivel; t: string }[] = [{ v: 3, t: "Tenho certeza" }, { v: 2, t: "Acho que sei" }, { v: 1, t: "Chutei" }];

/** Retorno metacognitivo: compara a confiança declarada com o resultado. */
function leituraConfianca(correta: boolean, nivel: Nivel) {
  if (correta && nivel === 3) return "Acerto com certeza: conteúdo firme.";
  if (correta) return "Acertou sem certeza: leia o comentário. A questão volta na sua revisão para virar certeza.";
  if (nivel === 3) return "Erro com certeza: é o erro que mais ensina. Leia o comentário e anote o que confundiu.";
  return "O erro entrou na sua fila de revisão e volta amanhã.";
}

export function letrasDe(q: Pick<QuestaoPublica, "tipo" | "alternativas">) {
  return q.tipo === "certo_errado" ? ["C", "E"] : q.alternativas.map((_, i) => String.fromCharCode(65 + i));
}

/** Questão no padrão dos grandes bancos: riscar alternativas, responder, gabarito comentado e estatística. */
export function QuestaoCartao({ q, numero, origem = "banco", anterior, confianca = "opcional" }: { q: QuestaoPublica; numero?: number; origem?: Origem; anterior?: { l: string; c: boolean }; /** Ciclo Veritas: pedir a confiança antes da resposta. */ confianca?: "obrigatoria" | "opcional" }) {
  const [marcada, setMarcada] = useState<string | null>(null);
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [riscadas, setRiscadas] = useState<Set<string>>(new Set());
  const [res, setRes] = useState<Extract<Correcao, { ok: true }> | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [verComentario, setVerComentario] = useState(true);
  const [verEstat, setVerEstat] = useState(false);
  const [pendente, iniciar] = useTransition();
  const inicio = useRef(Date.now());
  const ls = letrasDe(q);
  const ce = q.tipo === "certo_errado";
  const cor = `var(--disc-${q.disciplina})`;

  function riscar(l: string) {
    if (res) return;
    setRiscadas((s) => {
      const n = new Set(s);
      n.has(l) ? n.delete(l) : n.add(l);
      return n;
    });
    if (marcada === l) setMarcada(null);
  }

  function responder() {
    if (!marcada) return;
    setErro(null);
    iniciar(async () => {
      const r = await responderQuestao({ id: q.id, letra: marcada, origem, tempo: Math.round((Date.now() - inicio.current) / 1000), confianca: nivel ?? undefined });
      if (r.ok) setRes(r);
      else setErro(r.erro);
    });
  }

  function refazer() {
    setRes(null);
    setMarcada(null);
    setNivel(null);
    setRiscadas(new Set());
    inicio.current = Date.now();
  }

  const totalEstat = res?.estatistica ? Object.values(res.estatistica).reduce((a, b) => a + b, 0) : 0;

  return (
    <article className="cartao-premium overflow-hidden rounded-2xl border border-borda" aria-labelledby={`enun-${q.id}`}>
      {/* Cabeçalho da questão */}
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-borda bg-superficie-alta/60 px-4 py-2.5 text-[0.75rem] text-texto-suave sm:px-5">
        {numero !== undefined && <span className="num rounded-md bg-primaria px-1.5 py-0.5 text-[0.6875rem] font-bold text-primaria-texto">{numero}</span>}
        <span className="num font-semibold text-texto">{q.id.toUpperCase()}</span>
        <span className="inline-flex items-center gap-1.5 font-medium text-texto"><span className="h-2 w-2 rounded-full" style={{ background: cor }} aria-hidden />{nomeDisciplina(q.disciplina)}</span>
        <span aria-hidden>›</span>
        <span className="truncate">{q.assunto}</span>
        <span className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
          {ehOficial(q) ? (
            <span>Prova: <strong className="font-semibold text-texto">{q.orgao} {q.ano}</strong> · {q.banca}</span>
          ) : q.banca && q.banca !== "Treino Veritas" ? (
            <span title={q.fonte}>Banca: <strong className="font-semibold text-texto">Inédita Veritas</strong> · estilo {q.banca}{q.orgao ? ` · treino ${q.orgao}` : ""}</span>
          ) : (
            <span>Banca: <strong className="font-semibold text-texto">Inédita Veritas</strong></span>
          )}
          <span>Ano: <strong className="num font-semibold text-texto">{q.ano}</strong></span>
          <span className="hidden sm:inline">{ROTULO_DIFICULDADE[q.dificuldade]}</span>
        </span>
      </header>

      <div className="p-4 sm:p-5">
        {anterior && !res && (
          <p className={cn("mb-3 inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.6875rem] font-semibold", anterior.c ? "bg-acerto/10 text-acerto" : "bg-erro/10 text-erro")}>
            {anterior.c ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} Você {anterior.c ? "acertou" : "errou"} da última vez (marcou {anterior.l})
          </p>
        )}
        <TextoRico texto={q.enunciado} className="text-[0.9375rem] leading-relaxed text-texto" />
        <span id={`enun-${q.id}`} className="sr-only">Questão {q.id}</span>
        {q.fonte && <p className="mt-2 text-[0.6875rem] text-texto-suave">Fonte: {q.fonte}</p>}

        <ul className="mt-4 space-y-2" role="radiogroup" aria-label="Alternativas">
          {ls.map((l, i) => {
            const riscada = riscadas.has(l);
            const ehGabarito = res && res.gabarito === l;
            const errouAqui = res && marcada === l && !res.correta;
            return (
              <li key={l} className="group flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => riscar(l)}
                  disabled={!!res}
                  className="mt-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-md text-texto-suave opacity-60 transition hover:bg-superficie-alta hover:text-texto hover:opacity-100 disabled:invisible"
                  aria-label={riscada ? `Desfazer riscar alternativa ${l}` : `Riscar alternativa ${l}`}
                  title="Riscar alternativa"
                >
                  <Scissors className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={marcada === l}
                  disabled={!!res || riscada}
                  onClick={() => setMarcada(l)}
                  onContextMenu={(e) => { e.preventDefault(); riscar(l); }}
                  className={cn(
                    "flex min-w-0 flex-1 items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm leading-relaxed transition",
                    !res && marcada !== l && "border-transparent hover:border-borda hover:bg-superficie-alta/70",
                    !res && marcada === l && "border-info/50 bg-info/[.06]",
                    ehGabarito && "border-acerto/50 bg-acerto/[.08]",
                    errouAqui && "border-erro/50 bg-erro/[.07]",
                    res && !ehGabarito && !errouAqui && "border-transparent opacity-70",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[0.75rem] font-bold transition",
                      marcada === l && !res ? "border-info bg-info text-white" : "border-borda-forte text-texto",
                      ehGabarito && "border-acerto bg-acerto text-white",
                      errouAqui && "border-erro bg-erro text-white",
                    )}
                  >
                    {ehGabarito ? <Check className="h-3.5 w-3.5" /> : errouAqui ? <X className="h-3.5 w-3.5" /> : l}
                  </span>
                  <span className={cn("pt-0.5", riscada && "text-texto-suave line-through decoration-erro/70")}><TextoRico texto={textoAlternativa(q.alternativas, i, l)} compacto /></span>
                </button>
              </li>
            );
          })}
        </ul>

        {erro && <p className="mt-3 text-sm text-erro" role="alert">{erro}</p>}

        {!res && (
          <fieldset className="mt-4 flex flex-wrap items-center gap-2">
            <legend className="sr-only">Sua confiança nesta resposta</legend>
            <span className="mr-1 text-[0.8125rem] font-medium text-texto-suave">Sua confiança{confianca === "obrigatoria" ? "" : " (opcional)"}:</span>
            {NIVEIS.map((n) => (
              <button key={n.v} type="button" aria-pressed={nivel === n.v} onClick={() => setNivel(nivel === n.v ? null : n.v)}
                className={cn("h-9 rounded-full border px-3.5 text-[0.8125rem] font-medium transition", nivel === n.v ? "border-info bg-info text-white" : "border-borda text-texto hover:border-borda-forte hover:bg-superficie-alta")}>
                {n.t}
              </button>
            ))}
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {!res ? (
            <button type="button" onClick={responder} disabled={!marcada || pendente || (confianca === "obrigatoria" && !nivel)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primaria px-5 text-sm font-semibold text-primaria-texto transition hover:bg-primaria/90 active:scale-[.98] disabled:opacity-50">
              {pendente ? "Corrigindo…" : "Responder"}
            </button>
          ) : (
            <>
              <p role="status" className={cn("inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold animate-sobe-fade", res.correta ? "bg-acerto/10 text-acerto" : "bg-erro/10 text-erro")}>
                {res.correta ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                {res.correta ? "Parabéns! Você acertou." : `Você errou. Gabarito: ${res.gabarito}`}
              </p>
              <button type="button" onClick={refazer} className="h-10 rounded-lg px-3 text-sm font-medium text-texto-suave hover:bg-superficie-alta hover:text-texto">Refazer</button>
              {nivel && <p className="basis-full text-[0.8125rem] text-texto-suave">{leituraConfianca(res.correta, nivel)}</p>}
            </>
          )}
          {!res && confianca === "obrigatoria" && marcada && !nivel && <span className="text-[0.75rem] text-texto-suave">Marque sua confiança para responder.</span>}
          {!res && (confianca !== "obrigatoria" || !marcada || nivel) && <span className="text-[0.75rem] text-texto-suave">Dica: clique na tesoura (ou com o botão direito) para riscar.</span>}
        </div>
      </div>

      {res && (
        <footer className="border-t border-borda">
          <div className="flex gap-1 px-3 pt-2 sm:px-4">
            <button type="button" onClick={() => setVerComentario((v) => !v)} aria-expanded={verComentario} className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium", verComentario ? "bg-superficie-alta text-texto" : "text-texto-suave hover:text-texto")}>
              <MessageSquareText className="h-4 w-4" /> Comentário do professor
            </button>
            <button type="button" onClick={() => setVerEstat((v) => !v)} aria-expanded={verEstat} className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium", verEstat ? "bg-superficie-alta text-texto" : "text-texto-suave hover:text-texto")}>
              <BarChart3 className="h-4 w-4" /> Estatísticas
            </button>
          </div>
          {verComentario && (
            <div className="px-4 pb-4 pt-3 text-sm leading-relaxed text-texto sm:px-5 animate-sobe-fade">
              <p className="sobrelinha mb-1.5">Gabarito {res.gabarito} · comentário</p>
              <TextoRico texto={res.comentario} />
            </div>
          )}
          {verEstat && (
            <div className="px-4 pb-4 pt-3 sm:px-5">
              {res.estatistica && totalEstat > 0 ? (
                <ul className="space-y-1.5">
                  {ls.map((l) => {
                    const v = res.estatistica?.[l] ?? 0;
                    const p = Math.round((100 * v) / totalEstat);
                    return (
                      <li key={l} className="flex items-center gap-3 text-[0.8125rem]">
                        <span className="w-4 font-semibold">{l}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-superficie-alta"><span className={cn("block h-full rounded-full", l === res.gabarito ? "bg-acerto" : "bg-borda-forte")} style={{ width: `${p}%` }} /></span>
                        <span className="num w-10 text-right text-texto-suave">{p}%</span>
                      </li>
                    );
                  })}
                  <li className="pt-1 text-[0.75rem] text-texto-suave">{totalEstat} resolução(ões) na plataforma.</li>
                </ul>
              ) : (
                <p className="text-[0.8125rem] text-texto-suave">As estatísticas aparecem quando mais alunos resolverem esta questão.</p>
              )}
            </div>
          )}
        </footer>
      )}
    </article>
  );
}
