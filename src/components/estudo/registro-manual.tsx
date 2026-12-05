"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Play, Plus } from "lucide-react";
import { DISCIPLINAS } from "@/lib/catalog";
import { registrarSessao } from "@/app/actions/sessao";
import { EVENTO_INICIAR, type DetalheIniciar } from "@/components/aluno/study-timer";

const campo = "h-10 w-full rounded-lg border border-borda bg-superficie px-3 text-sm outline-none focus:border-info focus:ring-2 focus:ring-info/20";

export function RegistroManual() {
  const [disc, setDisc] = useState("portugues");
  const [min, setMin] = useState(30);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [pend, iniciar] = useTransition();
  const router = useRouter();
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
        <select aria-label="Disciplina" className={campo} value={disc} onChange={(e) => setDisc(e.target.value)}>
          {DISCIPLINAS.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
        <label className="relative"><span className="sr-only">Minutos</span>
          <input type="number" min={5} max={300} step={5} value={min} onChange={(e) => setMin(Number(e.target.value))} className={`${campo} pr-12`} />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[0.75rem] text-texto-suave">min</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pend || min < 1}
          onClick={() => iniciar(async () => {
            const r = await registrarSessao({ disciplinaId: disc, inicio: new Date(Date.now() - min * 60000).toISOString(), minutos: Math.min(600, Math.max(1, Math.round(min))), modo: "livre" });
            setMsg(r.ok ? { ok: true, t: "demo" in r ? "Sessão registrada (modo demonstração)." : "Sessão registrada! Ela já conta nas suas metas." } : { ok: false, t: r.erro });
            router.refresh();
          })}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primaria px-4 text-sm font-semibold text-primaria-texto disabled:opacity-50">
          <Plus className="h-4 w-4" /> Registrar estudo
        </button>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent<DetalheIniciar>(EVENTO_INICIAR, { detail: { disciplinaId: disc, conteudo: null } }))}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-borda px-4 text-sm font-semibold hover:bg-superficie-alta">
          <Play className="h-4 w-4" /> Iniciar cronômetro
        </button>
      </div>
      {msg && <p role="status" className={msg.ok ? "text-sm text-acerto" : "text-sm text-erro"}>{msg.t}</p>}
    </div>
  );
}
