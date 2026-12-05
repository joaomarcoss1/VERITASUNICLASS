import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Timer } from "lucide-react";
import { getPainel } from "@/lib/data/painel";
import { CURSOS } from "@/conteudo";
import { CabecalhoPagina, Card, CardTitulo } from "@/components/ui/card";
import { RegistroManual } from "@/components/estudo/registro-manual";
import { formatDuracao, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Rotina" };
export const dynamic = "force-dynamic";

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const TIPO = { aula: "Aula", questoes: "Questões", revisao: "Revisão" } as const;

export default async function RotinaPage() {
  const painel = await getPainel();
  if ("precisaOnboarding" in painel) redirect("/onboarding");
  const hoje = new Date().getDay();
  const link = (tipo: string, d: string) => {
    if (tipo === "revisao") return "/fixacao";
    if (tipo === "questoes") return `/questoes?d=${d}&s=nao`;
    const c = CURSOS.find((x) => x.modulos[0]?.aulas[0]?.disciplina === d);
    return c ? `/cursos/${c.slug}` : "/cursos";
  };
  const total = painel.plano.reduce((s, d) => s + d.totalMinutos, 0);
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Estudar" titulo="Rotina" descricao={`Seu ciclo semanal, montado pelo peso das disciplinas no edital e pelo seu desempenho · ${formatDuracao(total)} planejadas.`} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitulo icone={<CalendarDays />} subtitulo="Clique numa sessão para começar">Plano da semana</CardTitulo>
          {painel.plano.length === 0 ? (
            <p className="text-sm text-texto-suave">Seu plano aparece aqui depois dos primeiros passos. <Link href="/onboarding" className="font-semibold text-info hover:underline">Montar meu plano</Link></p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[...painel.plano].sort((a, b) => ((a.diaSemana - hoje + 7) % 7) - ((b.diaSemana - hoje + 7) % 7)).map((d) => (
                <section key={d.diaSemana} className={cn("rounded-xl border p-3", d.diaSemana === hoje ? "border-veritas-ouro/60 bg-veritas-ouro/[.06]" : "border-borda")}>
                  <p className="mb-2 flex items-center justify-between text-[0.8125rem] font-semibold">{DIAS[d.diaSemana]}{d.diaSemana === hoje && <span className="rounded-md bg-veritas-ouro px-1.5 text-[0.625rem] font-bold uppercase text-veritas-tinta">Hoje</span>}<span className="num text-[0.75rem] font-normal text-texto-suave">{formatDuracao(d.totalMinutos)}</span></p>
                  <ul className="space-y-1.5">
                    {d.sessoes.map((s, i) => (
                      <li key={i}>
                        <Link href={link(s.tipo, s.disciplinaId)} className="flex items-center gap-2 rounded-lg bg-superficie px-2 py-1.5 text-[0.75rem] ring-1 ring-borda transition hover:ring-borda-forte">
                          <span className="h-6 w-1 rounded-full" style={{ background: `var(--disc-${s.disciplinaId})` }} aria-hidden />
                          <span className="min-w-0 flex-1 truncate"><strong className="font-semibold">{TIPO[s.tipo]}</strong> · {s.disciplina}</span>
                          <span className="num text-texto-suave">{s.minutos}′</span>
                        </Link>
                      </li>
                    ))}
                    {d.sessoes.length === 0 && <li className="text-[0.75rem] text-texto-suave">Descanso</li>}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <CardTitulo icone={<Timer />} subtitulo="Estudou num livro ou fora da plataforma? Registre aqui">Registrar estudo</CardTitulo>
          <RegistroManual />
        </Card>
      </div>
    </div>
  );
}
