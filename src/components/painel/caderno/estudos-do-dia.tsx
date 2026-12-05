"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, PieChart } from "lucide-react";
import type { DiaEstudo } from "@/lib/data/types";
import { Card, CardTitulo } from "@/components/ui/card";
import { cn, formatDuracao, relogio } from "@/lib/utils";
import { corDe, ddmm, nomeDe } from "../estudo/comum";

/** Estudos do dia: rosca por disciplina que se desenha ao abrir, com navegação por dia. */
export function EstudosDoDia({ estudo }: { estudo: DiaEstudo[] }) {
  const [desloc, setDesloc] = useState(0);
  const [foco, setFoco] = useState<string | null>(null);
  const d = estudo[estudo.length - 1 - desloc];
  const fatias = Object.entries(d?.porDisciplina ?? {}).filter(([, m]) => m > 0).sort((a, b) => b[1] - a[1]);
  const total = fatias.reduce((s, [, m]) => s + m, 0);
  const R = 70, C = 2 * Math.PI * R, GAP = fatias.length > 1 ? 3 : 0;
  let acumulado = 0;

  return (
    <Card>
      <CardTitulo icone={<PieChart />} subtitulo={d ? (desloc === 0 ? "Hoje" : desloc === 1 ? "Ontem" : ddmm(d.data)) : ""}
        acao={
          <div className="flex items-center gap-2">
            <button onClick={() => setDesloc((x) => Math.min(estudo.length - 1, x + 1))} className="grid h-8 w-8 place-items-center rounded-full border border-borda text-texto-suave transition hover:bg-superficie-alta" aria-label="Dia anterior"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setDesloc((x) => Math.max(0, x - 1))} disabled={desloc === 0} className="grid h-8 w-8 place-items-center rounded-full border border-borda text-texto-suave transition hover:bg-superficie-alta disabled:opacity-30" aria-label="Próximo dia"><ChevronRight className="h-4 w-4" /></button>
          </div>
        }>
        Estudos do dia
      </CardTitulo>
      {total === 0 ? (
        <p className="py-12 text-center text-sm text-texto-suave">Nenhum estudo registrado neste dia.</p>
      ) : (
        <div className="grid items-center gap-5">
          <div className="relative mx-auto h-44 w-44">
            <svg key={d.data} viewBox="0 0 176 176" className="h-full w-full -rotate-90" role="img" aria-label={`Total de ${formatDuracao(total)} no dia`}>
              <circle cx="88" cy="88" r={R} fill="none" stroke="rgb(var(--superficie-alta))" strokeWidth="22" />
              {fatias.map(([id, m]) => {
                const tam = (m / total) * C;
                const off = acumulado;
                acumulado += tam;
                return (
                  <circle key={id} cx="88" cy="88" r={R} fill="none" stroke={corDe(id)} strokeWidth={foco === id ? 26 : 22}
                    strokeDasharray={`${Math.max(0, tam - GAP)} ${C}`} strokeDashoffset={-off}
                    className={cn("animate-[desenha-arco_1s_cubic-bezier(.2,.7,.2,1)_both] transition-all duration-300", foco && foco !== id && "opacity-30")}
                    onMouseEnter={() => setFoco(id)} onMouseLeave={() => setFoco(null)} />
                );
              })}
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="num text-xl font-semibold leading-none">{relogio(total)}</p>
                <p className="mt-1 text-[0.6875rem] text-texto-suave">no dia</p>
              </div>
            </div>
          </div>
          <ul className="space-y-1">
            {fatias.map(([id, m]) => (
              <li key={id}>
                <button onMouseEnter={() => setFoco(id)} onMouseLeave={() => setFoco(null)} onFocus={() => setFoco(id)} onBlur={() => setFoco(null)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-superficie-alta">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: corDe(id) }} />
                  <span className="min-w-0 flex-1 truncate">{nomeDe(id, false)}</span>
                  <span className="num font-semibold">{formatDuracao(m)}</span>
                  <span className="num w-10 text-right text-xs text-texto-suave">{Math.round((m / total) * 100)}%</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
