"use client";
import { useState } from "react";
import { Map } from "lucide-react";
import type { TopicoEdital } from "@/lib/data/types";
import { classificar } from "@/lib/services/habit";
import { Card, CardTitulo, ChipDisciplina } from "@/components/ui/card";
import { Barra, Contador } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { corDe, nomeDe } from "../estudo/comum";

const ESTADOS = [
  { chave: "Pendente", classe: "bg-borda", texto: "Não estudado" },
  { chave: "Fraco", classe: "bg-erro/75", texto: "Fraco" },
  { chave: "Em evolução", classe: "bg-[#E0A23A]", texto: "Em evolução" },
  { chave: "Dominado", classe: "bg-salvia", texto: "Dominado" },
] as const;

function estado(t: TopicoEdital) {
  return t.estudado ? classificar(t.dominio) : "Pendente";
}

/** Mapa do edital: um quadrado por assunto, colorido pelo domínio — o edital inteiro num olhar. */
export function ProgressoEdital({ topicos, titulo }: { topicos: TopicoEdital[]; titulo?: string }) {
  const [foco, setFoco] = useState<TopicoEdital | null>(null);
  const porDisc = new globalThis.Map<string, TopicoEdital[]>();
  topicos.forEach((t) => porDisc.set(t.disciplinaId, [...(porDisc.get(t.disciplinaId) ?? []), t]));
  const estudados = topicos.filter((t) => t.estudado).length;
  const dominados = topicos.filter((t) => t.estudado && t.dominio >= 75).length;
  const cobertura = topicos.length ? Math.round((estudados / topicos.length) * 100) : 0;
  let idx = 0;

  return (
    <Card>
      <CardTitulo icone={<Map />} subtitulo={titulo ?? "Cada quadrado é um assunto do seu edital"}>Progresso no edital</CardTitulo>
      <div className="grid gap-6 md:grid-cols-[190px_1fr]">
        <div className="space-y-4">
          <div>
            <p className="num text-[2.75rem] font-semibold leading-none tracking-[-0.03em]"><Contador valor={cobertura} sufixo="%" /></p>
            <p className="mt-1 text-xs text-texto-suave">do edital estudado</p>
            <Barra valor={cobertura / 100} rotulo="Cobertura do edital" className="mt-3 h-1.5" cor="rgb(var(--salvia))" />
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-salvia">Dominados</dt><dd className="num font-semibold">{dominados}</dd></div>
            <div className="flex justify-between"><dt className="text-texto">Estudados</dt><dd className="num font-semibold">{estudados}</dd></div>
            <div className="flex justify-between"><dt className="text-erro">Pendentes</dt><dd className="num font-semibold">{topicos.length - estudados}</dd></div>
          </dl>
          <div className="border-t border-borda pt-3">
            <p className="sobrelinha mb-2">Priorize</p>
            <ul className="space-y-1.5 text-xs">
              {[...topicos].filter((t) => t.estudado).sort((a, b) => a.dominio - b.dominio).slice(0, 3).map((t) => (
                <li key={t.topico} className="flex items-center gap-2"><span className="h-2 w-2 shrink-0 rounded-full" style={{ background: corDe(t.disciplinaId) }} /><span className="truncate">{t.topico}</span></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="min-w-0">
          <div className="space-y-3.5">
            {[...porDisc.entries()].map(([id, lista]) => (
              <div key={id} className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-3">
                <ChipDisciplina cor={corDe(id)} className="justify-self-start">{nomeDe(id)}</ChipDisciplina>
                <div className="flex flex-wrap gap-2">
                  {lista.map((t) => {
                    const e = ESTADOS.find((x) => x.chave === estado(t))!;
                    const i = idx++;
                    return (
                      <button key={t.topico} type="button" onMouseEnter={() => setFoco(t)} onFocus={() => setFoco(t)} onMouseLeave={() => setFoco(null)} onBlur={() => setFoco(null)}
                        aria-label={`${t.topico}: ${e.texto}${t.estudado ? `, domínio ${t.dominio}` : ""}`}
                        className={cn("h-7 w-7 animate-aparece rounded-md transition-transform duration-200 hover:scale-125 focus-visible:scale-125", e.classe, foco === t && "ring-2 ring-texto ring-offset-2 ring-offset-superficie")}
                        style={{ animationDelay: `${i * 18}ms` }} />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex min-h-[2.5rem] flex-wrap items-center justify-between gap-3 border-t border-borda pt-3">
            <p className="text-xs text-texto-suave" aria-live="polite">
              {foco ? <><strong className="font-semibold text-texto">{foco.topico}</strong> · {nomeDe(foco.disciplinaId, false)} · {foco.estudado ? `domínio ${foco.dominio}` : "ainda não estudado"}</> : "Passe o mouse sobre um quadrado para ver o assunto."}
            </p>
            <ul className="flex flex-wrap gap-3 text-[0.6875rem] text-texto-suave">
              {ESTADOS.map((e) => <li key={e.chave} className="inline-flex items-center gap-1.5"><span className={cn("h-2.5 w-2.5 rounded-[3px]", e.classe)} />{e.texto}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}
