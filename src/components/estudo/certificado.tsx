import { LogoUniClass } from "@/components/brand/logo";
import { SimboloMarcaDagua } from "@/components/brand/fundo";
import { SITE_URL } from "@/lib/env";

export type DadosCertificado = { codigo: string; nome: string; titulo: string; horas: number; inicio: string; fim: string; emitido: string };

const data = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

/** Diploma Veritas: papel marfim, filete ouro duplo, marca d'água do símbolo e código de validação. */
export function Certificado({ c }: { c: DadosCertificado }) {
  const url = `${SITE_URL.replace(/\/$/, "")}/validar/${c.codigo}`;
  return (
    <div className="relative mx-auto aspect-[1.414] w-full max-w-[960px] overflow-hidden rounded-xl bg-[#FBF8F1] p-[3%] text-[#14213A] shadow-[0_30px_60px_-30px_rgba(14,27,46,.45)] print:rounded-none print:shadow-none">
      <div className="absolute inset-[2.2%] rounded-md border-[1.5px] border-[#B8935A]" aria-hidden />
      <div className="absolute inset-[3.2%] rounded border border-[#B8935A]/50" aria-hidden />
      <SimboloMarcaDagua className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 text-[#B8935A]/[.09]" />
      <div className="relative flex h-full flex-col items-center justify-between px-[6%] py-[4%] text-center">
        <LogoUniClass className="h-[clamp(1.6rem,4.5vw,2.6rem)] [&_*]:!text-[#14213A]" />
        <div>
          <p className="text-[clamp(.55rem,1.3vw,.8rem)] font-semibold uppercase tracking-[.35em] text-[#9C7838]">Certificado de conclusão</p>
          <p className="mt-[2%] text-[clamp(.65rem,1.5vw,.95rem)] text-[#45506A]">Certificamos que</p>
          <p className="mt-[1%] font-titulo text-[clamp(1.4rem,4.6vw,3rem)] font-semibold italic leading-tight">{c.nome}</p>
          <p className="mx-auto mt-[2%] max-w-[80%] text-[clamp(.65rem,1.5vw,.95rem)] leading-relaxed text-[#45506A]">
            concluiu o curso livre <strong className="text-[#14213A]">{c.titulo}</strong>, com carga horária de <strong className="text-[#14213A]">{c.horas} horas</strong>, realizado de {data(c.inicio)} a {data(c.fim)}.
          </p>
        </div>
        <div className="grid w-full grid-cols-3 items-end text-[clamp(.5rem,1.1vw,.72rem)] text-[#45506A]">
          <div className="text-left"><p className="font-semibold text-[#14213A]">Emitido em</p><p>{data(c.emitido)}</p></div>
          <div><div className="mx-auto mb-1 h-px w-3/4 bg-[#14213A]/40" /><p className="font-semibold text-[#14213A]">Coordenação Pedagógica</p><p>Academia Veritas UniClass</p></div>
          <div className="text-right"><p className="font-semibold text-[#14213A]">Código de validação</p><p className="num font-mono tracking-wider">{c.codigo}</p><p className="truncate">{url.replace(/^https?:\/\//, "")}</p></div>
        </div>
      </div>
    </div>
  );
}
