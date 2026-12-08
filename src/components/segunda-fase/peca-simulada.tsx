"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye, Play, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardTitulo } from "@/components/ui/card";

type Simulado = { titulo: string; enunciado: string; peca: string; itens: { criterio: string; pontos: number }[] };
const TEMPO = 3 * 60 * 60; // 3 horas para a peça (as outras 2h ficam para as questões)
const fmt = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const pts = (n: number) => n.toFixed(2).replace(".", ",");

function ler<T>(k: string, padrao: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : padrao; } catch { return padrao; }
}
function gravar(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* armazenamento indisponível */ }
}

/** Peça cronometrada: rascunho salvo no navegador, espelho revelado ao final e autoavaliação por itens. */
export function PecaSimulada({ area, simulado, indice = 0 }: { area: string; simulado: Simulado; indice?: number }) {
  // a 1ª peça mantém a chave antiga para não perder rascunhos já salvos
  const chave = indice === 0 ? `veritas:2f:${area}` : `veritas:2f:${area}:${indice}`;
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const [texto, setTexto] = useState("");
  const [revelado, setRevelado] = useState(false);
  const [marcados, setMarcados] = useState<number[]>([]);

  useEffect(() => {
    const s = ler<{ inicio: number | null; texto: string; revelado: boolean; marcados: number[] }>(chave, { inicio: null, texto: "", revelado: false, marcados: [] });
    setInicio(s.inicio); setTexto(s.texto); setRevelado(s.revelado); setMarcados(s.marcados);
  }, [chave]);
  useEffect(() => { gravar(chave, { inicio, texto, revelado, marcados }); }, [chave, inicio, texto, revelado, marcados]);
  useEffect(() => {
    if (!inicio || revelado) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [inicio, revelado]);

  const restante = inicio ? Math.max(0, TEMPO - Math.floor((agora - inicio) / 1000)) : TEMPO;
  const nota = useMemo(() => marcados.reduce((s, i) => s + (simulado.itens[i]?.pontos ?? 0), 0), [marcados, simulado.itens]);
  const linhas = texto ? texto.split("\n").length : 0;

  const reiniciar = () => { setInicio(null); setTexto(""); setRevelado(false); setMarcados([]); };

  return (
    <Card>
      <CardTitulo icone={<Timer />} subtitulo="3 horas para a peça · rascunho salvo neste navegador" acao={inicio && <button type="button" onClick={reiniciar} className="inline-flex items-center gap-1"><RotateCcw className="h-3.5 w-3.5" /> Recomeçar</button>}>
        Peça simulada: {simulado.titulo}
      </CardTitulo>
      <p className="rounded-xl bg-superficie-alta p-4 text-sm leading-relaxed text-texto">{simulado.enunciado}</p>

      {!inicio ? (
        <Button className="mt-4" onClick={() => { setInicio(Date.now()); setAgora(Date.now()); }}><Play className="h-4 w-4" /> Iniciar cronômetro</Button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className={`font-mono text-lg font-semibold ${restante < 600 ? "text-erro" : "text-texto"}`} aria-live="polite">{revelado ? "Tempo encerrado" : fmt(restante)}</span>
            <span className="text-texto-suave">{linhas} linha(s)</span>
          </div>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            readOnly={revelado}
            rows={18}
            aria-label="Texto da peça"
            placeholder={"EXCELENTÍSSIMO SENHOR DOUTOR JUIZ DE DIREITO DA ... VARA ... DA COMARCA DE ...\n\n..."}
            className="w-full rounded-xl border border-borda bg-superficie p-4 font-mono text-[0.8125rem] leading-relaxed text-texto outline-none focus:border-info focus:ring-2 focus:ring-info/20"
          />
          {!revelado && <Button variante="secundaria" onClick={() => setRevelado(true)}><Eye className="h-4 w-4" /> Encerrar e ver o espelho</Button>}
        </div>
      )}

      {revelado && (
        <div className="mt-5 space-y-3">
          <p className="text-sm text-texto"><strong>Peça esperada:</strong> {simulado.peca}</p>
          <p className="text-[0.8125rem] text-texto-suave">Marque os itens que a sua peça contemplou, com fundamento e dispositivo:</p>
          <ul className="space-y-2">
            {simulado.itens.map((it, i) => {
              const ok = marcados.includes(i);
              return (
                <li key={i}>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition ${ok ? "border-acerto bg-acerto-suave" : "border-borda"}`}>
                    <input type="checkbox" checked={ok} onChange={() => setMarcados((m) => (ok ? m.filter((x) => x !== i) : [...m, i]))} className="mt-0.5 h-4 w-4" />
                    <span className="min-w-0 flex-1 text-texto">{it.criterio}</span>
                    <span className="shrink-0 font-mono text-texto-suave">{pts(it.pontos)}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="flex items-center gap-2 text-base font-semibold text-texto"><CheckCircle2 className="h-5 w-5 text-acerto" /> Nota estimada da peça: {pts(nota)} / 5,00</p>
          <p className="text-[0.75rem] text-texto-suave">Autoavaliação de treino. A correção oficial é feita pela banca conforme o espelho de cada exame.</p>
        </div>
      )}
    </Card>
  );
}
