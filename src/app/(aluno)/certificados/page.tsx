import type { Metadata } from "next";
import Link from "next/link";
import { Award, ShieldCheck } from "lucide-react";
import { CURSOS, aulasDoCurso } from "@/conteudo";
import { getProgresso } from "@/lib/progresso";
import { CabecalhoPagina, Card, CardTitulo } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { BotaoCertificado } from "@/components/estudo/acoes";
import { corCurso } from "@/components/estudo/curso-cartao";
import { CERTIFICADOS_ATIVOS } from "@/lib/recursos";

export const metadata: Metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";

export default async function CertificadosPage() {
  if (!CERTIFICADOS_ATIVOS) {
    return (
      <div className="space-y-6">
        <CabecalhoPagina sobretitulo="Acompanhar" titulo="Certificados" descricao="A emissão de certificados está em preparação." />
        <Card className="flex items-start gap-3 p-6 text-sm">
          <Award className="h-6 w-6 shrink-0 text-veritas-ouro" />
          <p className="max-w-2xl text-texto-suave">Estamos finalizando a parte legal dos certificados. Seu progresso em cada aula fica salvo e vai contar quando a emissão for liberada.</p>
        </Card>
      </div>
    );
  }
  const prog = await getProgresso();
  const cursos = CURSOS.map((c) => {
    const aulas = aulasDoCurso(c);
    return { c, total: aulas.length, feitas: aulas.filter((a) => prog.aulas.includes(a.id)).length, cert: prog.certificados.find((x) => x.curso === c.slug) };
  });
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Acompanhar" titulo="Certificados" descricao="Conclua todas as aulas de um curso para emitir o certificado, com código de validação pública."
        acoes={<Link href="/validar" className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-info hover:underline"><ShieldCheck className="h-4 w-4" /> Validar um certificado</Link>} />

      {prog.certificados.length > 0 && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {prog.certificados.map((x) => (
            <Link key={x.codigo} href={`/certificados/${x.codigo}`} className="cartao-premium group relative overflow-hidden rounded-2xl border border-veritas-ouro/40 bg-[linear-gradient(160deg,rgb(var(--superficie)),rgba(184,147,90,.08))] p-5">
              <Award className="h-7 w-7 text-veritas-ouro transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
              <p className="mt-3 text-[0.9375rem] font-semibold leading-snug">{x.titulo}</p>
              <p className="mt-1 text-[0.75rem] text-texto-suave">{x.horas}h · emitido em {new Date(x.emitido).toLocaleDateString("pt-BR")}</p>
              <p className="num mt-3 font-mono text-[0.75rem] tracking-wider text-texto-suave">{x.codigo}</p>
              <span className="mt-3 inline-block text-[0.8125rem] font-semibold text-info">Ver e imprimir →</span>
            </Link>
          ))}
        </section>
      )}

      <Card>
        <CardTitulo icone={<Award />} subtitulo="Seu andamento em cada curso">Cursos e certificados</CardTitulo>
        <ul className="divide-y divide-borda">
          {cursos.map(({ c, total, feitas, cert }) => (
            <li key={c.slug} className="flex flex-wrap items-center gap-4 py-4">
              <div className="min-w-[200px] flex-1">
                <Link href={`/cursos/${c.slug}`} className="text-sm font-semibold hover:underline">{c.titulo}</Link>
                <div className="mt-2 flex items-center gap-3">
                  <Barra valor={feitas / total} rotulo={`Progresso em ${c.titulo}`} className="h-1.5 max-w-xs" cor={corCurso(c)} />
                  <span className="num text-[0.75rem] text-texto-suave">{feitas}/{total} aulas · {c.horas}h</span>
                </div>
              </div>
              <BotaoCertificado slug={c.slug} liberado={feitas === total} codigo={cert?.codigo} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
