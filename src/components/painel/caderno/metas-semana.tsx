import { Goal } from "lucide-react";
import { Card, CardTitulo } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { formatDuracao } from "@/lib/utils";

function Meta({ titulo, atual, meta, formato, cor }: { titulo: string; atual: number; meta: number; formato: (n: number) => string; cor: string }) {
  const pct = meta ? atual / meta : 0;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium">{titulo}</p>
        <p className="num text-xs text-texto-suave"><span className="font-semibold text-texto">{formato(atual)}</span> / {formato(meta)}</p>
      </div>
      <div className="relative">
        <Barra valor={Math.min(1, pct)} rotulo={titulo} className="h-6 rounded-lg" cor={cor} />
        <span className="num pointer-events-none absolute inset-y-0 left-3 flex items-center text-[0.6875rem] font-bold text-white mix-blend-normal">{Math.round(pct * 100)}%</span>
      </div>
    </div>
  );
}

/** Metas de estudo da semana: horas líquidas e questões resolvidas. */
export function MetasSemana({ minutos, metaMinutos, questoes, metaQuestoes }: { minutos: number; metaMinutos: number; questoes: number; metaQuestoes: number }) {
  return (
    <Card>
      <CardTitulo icone={<Goal />} subtitulo="Segunda a domingo · renova toda semana">Metas da semana</CardTitulo>
      <div className="space-y-5">
        <Meta titulo="Horas de estudo" atual={minutos} meta={metaMinutos} formato={formatDuracao} cor="rgb(var(--salvia))" />
        <Meta titulo="Questões resolvidas" atual={questoes} meta={metaQuestoes} formato={(n) => n.toLocaleString("pt-BR")} cor="#7357D6" />
      </div>
    </Card>
  );
}
