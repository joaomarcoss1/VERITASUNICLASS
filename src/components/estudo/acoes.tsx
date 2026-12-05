"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Loader2 } from "lucide-react";
import { concluirAula, emitirCertificado } from "@/app/actions/estudo";
import { cn } from "@/lib/utils";

export function BotaoConcluir({ aulaId, concluida, proxima }: { aulaId: string; concluida: boolean; proxima?: string }) {
  const [feito, setFeito] = useState(concluida);
  const [pend, iniciar] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pend}
      onClick={() => iniciar(async () => {
        if (!feito) {
          const r = await concluirAula(aulaId);
          if (r.ok) setFeito(true);
          router.refresh();
        } else if (proxima) router.push(proxima);
      })}
      className={cn("inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition active:scale-[.98]",
        feito ? "bg-acerto/10 text-acerto hover:bg-acerto/15" : "bg-primaria text-primaria-texto hover:bg-primaria/90")}
    >
      {pend ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className={cn("h-4 w-4", feito && "animate-check-pop")} />}
      {feito ? (proxima ? "Concluída · ir para a próxima" : "Aula concluída") : "Marcar como concluída"}
    </button>
  );
}

export function BotaoCertificado({ slug, liberado, codigo }: { slug: string; liberado: boolean; codigo?: string }) {
  const [pend, iniciar] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const router = useRouter();
  if (codigo) {
    return (
      <a href={`/certificados/${codigo}`} className="reflexo inline-flex h-10 items-center gap-2 rounded-lg bg-veritas-ouro px-4 text-sm font-semibold text-veritas-tinta hover:bg-[#AB8650]">
        <Award className="h-4 w-4" /> Ver certificado
      </a>
    );
  }
  return (
    <div>
      <button type="button" disabled={!liberado || pend}
        onClick={() => iniciar(async () => {
          setErro(null);
          const r = await emitirCertificado(slug);
          if (r.ok) router.push(`/certificados/${r.codigo}`);
          else setErro(r.erro);
        })}
        className="reflexo inline-flex h-10 items-center gap-2 rounded-lg bg-veritas-ouro px-4 text-sm font-semibold text-veritas-tinta transition hover:bg-[#AB8650] disabled:cursor-not-allowed disabled:opacity-50">
        {pend ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />} Emitir certificado
      </button>
      {!liberado && <p className="mt-1.5 text-[0.75rem] text-texto-suave">Libera ao concluir todas as aulas.</p>}
      {erro && <p className="mt-1.5 text-[0.75rem] text-erro" role="alert">{erro}</p>}
    </div>
  );
}
