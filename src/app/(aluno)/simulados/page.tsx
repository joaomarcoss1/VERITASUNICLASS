import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, GraduationCap, History, Timer } from "lucide-react";
import { EDITAIS } from "@/lib/catalog";
import { getProgresso } from "@/lib/progresso";
import { CabecalhoPagina, Card, CardTitulo } from "@/components/ui/card";
import { MontarSimulado } from "@/components/estudo/montar-simulado";

export const metadata: Metadata = { title: "Simulados" };
export const dynamic = "force-dynamic";

export default async function SimuladosPage() {
  const prog = await getProgresso();
  const prontos = EDITAIS.map((e) => ({
    titulo: `Simulado ${e.nome.split("—")[0].trim()}`,
    sub: `${e.banca} · ${Object.keys(e.pesos).length} disciplinas · nota de corte ${e.notaCorte}%`,
    href: `/simulados/realizar?d=${Object.keys(e.pesos).join(",")}&n=20&r=${e.banca === "Cebraspe" ? "cebraspe" : "sem_penalidade"}&t=40&titulo=${encodeURIComponent(`Simulado ${e.nome.split("—")[0].trim()}`)}`,
  }));
  const completos = EDITAIS.filter((e) => e.prova).map((e) => ({
    titulo: e.nome,
    sub: `${e.prova!.questoes} ${e.banca === "Cebraspe" ? "itens certo/errado" : "questões"} · ${Math.floor(e.prova!.minutos / 60)}h${e.prova!.minutos % 60 ? String(e.prova!.minutos % 60).padStart(2, "0") : ""} · ${e.banca} · ${e.prova!.regra === "cebraspe" ? "um erro anula um acerto" : `aprovação com ${e.notaCorte}%`}`,
    href: `/simulados/realizar?e=${e.id}`,
    cor: Object.keys(e.pesos)[0],
  }));
  const enem = [
    { titulo: "ENEM · 1º dia (Linguagens + Humanas)", d: "enem-linguagens,enem-humanas", n: 90, t: 330 },
    { titulo: "ENEM · 2º dia (Natureza + Matemática)", d: "enem-natureza,enem-matematica", n: 90, t: 300 },
    { titulo: "ENEM · Matemática", d: "enem-matematica", n: 45, t: 150 },
    { titulo: "ENEM · Ciências da Natureza", d: "enem-natureza", n: 45, t: 150 },
    { titulo: "ENEM · Ciências Humanas", d: "enem-humanas", n: 45, t: 150 },
    { titulo: "ENEM · Linguagens e Códigos", d: "enem-linguagens", n: 45, t: 150 },
    { titulo: "ENEM · Treino rápido (todas as áreas)", d: "enem-linguagens,enem-humanas,enem-natureza,enem-matematica", n: 20, t: 60 },
  ];
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Praticar" titulo="Simulados" descricao="Provas cronometradas com correção na regra da banca (inclusive a do Cebraspe: um erro anula um acerto)." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitulo icone={<ClipboardList />} subtitulo="Escolha as disciplinas, a quantidade e a regra">Monte seu simulado</CardTitulo>
          <MontarSimulado />
        </Card>
        <Card>
          <CardTitulo icone={<Timer />} subtitulo="Montados a partir do edital">Simulados por concurso</CardTitulo>
          <ul className="space-y-2.5">
            {prontos.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="group flex items-center gap-3 rounded-xl border border-borda p-3.5 transition hover:border-borda-forte hover:bg-superficie-alta/60">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-veritas-tinta text-veritas-ouro dark:bg-superficie-alta"><ClipboardList className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{p.titulo}</span><span className="block truncate text-[0.75rem] text-texto-suave">{p.sub} · 20 questões · 40 min</span></span>
                  <span className="text-[0.8125rem] font-semibold text-info">Iniciar →</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitulo icone={<GraduationCap />} subtitulo="Prova inteira, no número de questões de cada disciplina do edital, sorteada a cada tentativa">Provas completas</CardTitulo>
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {completos.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group flex h-full items-center gap-3 rounded-xl border border-borda p-3.5 transition hover:border-borda-forte hover:bg-superficie-alta/60">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: `var(--disc-${p.cor})` }}><GraduationCap className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{p.titulo}</span><span className="block text-[0.75rem] text-texto-suave">{p.sub}</span></span>
                <span className="text-[0.8125rem] font-semibold text-info">Iniciar →</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardTitulo icone={<GraduationCap />} subtitulo="Questões oficiais do INEP (2009–2023), sorteadas a cada tentativa">Simulados ENEM</CardTitulo>
        <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {enem.map((p) => (
            <li key={p.titulo}>
              <Link href={`/simulados/realizar?d=${p.d}&n=${p.n}&r=sem_penalidade&t=${p.t}&titulo=${encodeURIComponent(p.titulo)}`} className="group flex h-full items-center gap-3 rounded-xl border border-borda p-3.5 transition hover:border-borda-forte hover:bg-superficie-alta/60">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: `var(--disc-${p.d.split(",")[0]})` }}><GraduationCap className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{p.titulo}</span><span className="block text-[0.75rem] text-texto-suave">{p.n} questões · {Math.floor(p.t / 60)}h{p.t % 60 ? String(p.t % 60).padStart(2, "0") : ""}</span></span>
                <span className="text-[0.8125rem] font-semibold text-info">Iniciar →</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardTitulo icone={<History />} subtitulo="Seus últimos simulados">Histórico</CardTitulo>
        {prog.simulados.length === 0 ? (
          <p className="rounded-xl border border-dashed border-borda-forte py-8 text-center text-sm text-texto-suave">Você ainda não fez simulados. Comece por um dos modelos acima.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-b border-borda text-left text-[0.75rem] text-texto-suave"><th className="py-2 font-medium">Simulado</th><th className="font-medium">Data</th><th className="font-medium">Acertos</th><th className="font-medium">Nota</th><th /></tr></thead>
              <tbody>
                {prog.simulados.map((s) => {
                  const total = s.detalhes.questoes.length;
                  return (
                    <tr key={s.id} className="border-b border-borda last:border-0">
                      <td className="py-3 font-medium">{s.titulo}<span className="block text-[0.75rem] font-normal text-texto-suave">{s.regra === "cebraspe" ? "Regra Cebraspe" : "Sem penalidade"} · {total} questões</span></td>
                      <td className="num text-texto-suave">{new Date(s.data).toLocaleDateString("pt-BR")}</td>
                      <td className="num">{s.detalhes.acertos}/{total} <span className="text-texto-suave">({Math.round((100 * s.detalhes.acertos) / total)}%)</span></td>
                      <td className="num font-semibold">{Number(s.nota)}</td>
                      <td className="text-right"><Link href={`/simulados/resultado/${s.id}`} className="text-[0.8125rem] font-semibold text-info hover:underline">Ver correção</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
