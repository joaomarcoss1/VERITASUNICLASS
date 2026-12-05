"use client";
import { useState } from "react";
import { BarChart3, ChevronLeft, ChevronRight } from "lucide-react";
import type { DiaEstudo } from "@/lib/data/types";
import { janela } from "@/lib/services/estudo";
import { Card, CardTitulo } from "@/components/ui/card";
import { Segmentado } from "@/components/ui/segmentado";
import { cn, formatDuracao } from "@/lib/utils";
import { ddmm, diaSemana } from "../estudo/comum";

type Medida = "tempo" | "questoes";

/** Estudo semanal: colunas por dia (tempo ou questões), navegação entre semanas e escala no eixo. */
export function EstudoSemanal({ estudo }: { estudo: DiaEstudo[] }) {
  const [medida, setMedida] = useState<Medida>("tempo");
  const [desloc, setDesloc] = useState(0);
  const { dias, temAnterior, temProxima } = janela(estudo, 7, desloc);
  const valor = (d: DiaEstudo) => (medida === "tempo" ? d.minutos : d.questoes ?? 0);
  const bruto = Math.max(1, ...dias.map(valor));
  const passo = medida === "tempo" ? (bruto > 180 ? 60 : 30) : bruto > 60 ? 20 : 10;
  const max = Math.ceil(bruto / passo) * passo;
  const marcas = Array.from({ length: max / passo + 1 }, (_, i) => i * passo).reverse();
  const total = dias.reduce((s, d) => s + valor(d), 0);
  const hojeIso = estudo[estudo.length - 1]?.data;
  const fmt = (n: number) => (medida === "tempo" ? formatDuracao(n) : `${n}`);

  return (
    <Card>
      <CardTitulo icone={<BarChart3 />} subtitulo={dias.length ? `${ddmm(dias[0].data)} a ${ddmm(dias[dias.length - 1].data)}` : ""}
        acao={
          <div className="flex items-center gap-2">
            <button onClick={() => setDesloc((d) => d + 1)} disabled={!temAnterior} className="grid h-8 w-8 place-items-center rounded-full border border-borda text-texto-suave transition hover:bg-superficie-alta disabled:opacity-30" aria-label="Semana anterior"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setDesloc((d) => Math.max(0, d - 1))} disabled={!temProxima} className="grid h-8 w-8 place-items-center rounded-full border border-borda text-texto-suave transition hover:bg-superficie-alta disabled:opacity-30" aria-label="Próxima semana"><ChevronRight className="h-4 w-4" /></button>
          </div>
        }>
        Estudo semanal
      </CardTitulo>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-texto-suave">Total: <strong className="num text-base font-semibold text-texto">{fmt(total)}</strong></p>
        <Segmentado rotulo="Medida" valor={medida} onChange={setMedida} opcoes={[{ v: "tempo", t: "Tempo" }, { v: "questoes", t: "Questões" }]} />
      </div>

      <div className="grid grid-cols-[2.5rem_1fr] gap-2">
        <div className="relative h-64">
          {marcas.map((m, i) => (
            <span key={m} className="num absolute right-0 -translate-y-1/2 text-[0.625rem] text-texto-suave" style={{ top: `${(i / (marcas.length - 1)) * 100}%` }}>{medida === "tempo" ? `${m / 60}h` : m}</span>
          ))}
        </div>
        <div className="relative h-64">
          {marcas.map((m, i) => <span key={m} className="absolute inset-x-0 border-t border-dashed border-borda" style={{ top: `${(i / (marcas.length - 1)) * 100}%` }} aria-hidden />)}
          <div key={`${medida}-${desloc}`} className="relative grid h-full grid-cols-7 items-end gap-3 px-1">
            {dias.map((d, i) => {
              const v = valor(d);
              const hoje = d.data === hojeIso;
              return (
                <div key={d.data} className="group relative flex h-full items-end justify-center">
                  <span className="pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-md bg-veritas-tinta px-2 py-1 text-[0.6875rem] font-medium text-white opacity-0 shadow-lg transition group-hover:-translate-y-3 group-hover:opacity-100" style={{ bottom: `${(v / max) * 100}%` }}>{fmt(v)}</span>
                  <span className={cn("w-full max-w-[34px] origin-bottom animate-cresce rounded-t-md transition-colors", medida === "tempo" ? (hoje ? "bg-veritas-tinta dark:bg-veritas-ouro" : "bg-salvia/85 group-hover:bg-salvia") : (hoje ? "bg-veritas-tinta dark:bg-veritas-ouro" : "bg-[#7357D6]/80 group-hover:bg-[#7357D6]"))}
                    style={{ height: `${Math.max(1.5, (v / max) * 100)}%`, animationDelay: `${i * 60}ms` }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="ml-12 mt-2 grid grid-cols-7 gap-3 px-1 text-center text-[0.6875rem] text-texto-suave">
        {dias.map((d) => <span key={d.data} className={cn(d.data === hojeIso && "font-semibold text-texto")}>{d.data === hojeIso ? "hoje" : diaSemana(d.data).replace(".", "")}</span>)}
      </div>
    </Card>
  );
}
