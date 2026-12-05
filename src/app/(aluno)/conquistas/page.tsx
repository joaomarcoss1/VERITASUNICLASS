import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Award, BookOpenCheck, ClipboardCheck, Flame, GraduationCap, Lock, Medal, Sparkles, Target, Trophy } from "lucide-react";
import { getPainel } from "@/lib/data/painel";
import { getProgresso } from "@/lib/progresso";
import { nivelPorXp } from "@/lib/services/habit";
import { CabecalhoPagina } from "@/components/ui/card";
import { Barra } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Conquistas" };
export const dynamic = "force-dynamic";

export default async function ConquistasPage() {
  const painel = await getPainel();
  if ("precisaOnboarding" in painel) redirect("/onboarding");
  const prog = await getProgresso();
  const r = Object.values(prog.respostas);
  const certas = r.filter((x) => x.c).length;
  const nivel = nivelPorXp(painel.aluno.xpTotal);
  const lista = [
    { i: Sparkles, t: "Primeiro passo", d: "Resolva sua primeira questão", v: r.length, m: 1 },
    { i: Target, t: "Caderno aberto", d: "Resolva 25 questões", v: r.length, m: 25 },
    { i: Medal, t: "Mira afiada", d: "Acerte 20 questões", v: certas, m: 20 },
    { i: BookOpenCheck, t: "Aula dada", d: "Conclua sua primeira aula", v: prog.aulas.length, m: 1 },
    { i: GraduationCap, t: "Maratonista", d: "Conclua 10 aulas", v: prog.aulas.length, m: 10 },
    { i: ClipboardCheck, t: "Dia de prova", d: "Faça seu primeiro simulado", v: prog.simulados.length, m: 1 },
    { i: Award, t: "Diplomado", d: "Emita um certificado", v: prog.certificados.length, m: 1 },
    { i: Flame, t: "Constância", d: "Estude 7 dias seguidos", v: painel.streak.recorde, m: 7 },
    { i: Trophy, t: "Disciplina de ferro", d: "Estude 30 dias seguidos", v: painel.streak.recorde, m: 30 },
  ];
  const ganhas = lista.filter((x) => x.v >= x.m).length;
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Acompanhar" titulo="Conquistas" descricao={`Grau ${nivel.nome} · ${painel.aluno.xpTotal.toLocaleString("pt-BR")} XP · ${ganhas} de ${lista.length} insígnias`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {lista.map(({ i: I, t, d, v, m }) => {
          const ok = v >= m;
          return (
            <div key={t} className={cn("cartao-premium rounded-2xl border p-5", ok ? "border-veritas-ouro/50 bg-[linear-gradient(160deg,rgb(var(--superficie)),rgba(184,147,90,.09))]" : "border-borda")}>
              <div className="flex items-center gap-3">
                <span className={cn("grid h-11 w-11 place-items-center rounded-full", ok ? "bg-veritas-tinta text-veritas-ouro dark:bg-superficie-alta" : "bg-superficie-alta text-texto-suave")}>{ok ? <I className="h-5 w-5" /> : <Lock className="h-4 w-4" />}</span>
                <div><p className="text-sm font-semibold">{t}</p><p className="text-[0.75rem] text-texto-suave">{d}</p></div>
              </div>
              <div className="mt-4 flex items-center gap-3"><Barra valor={Math.min(1, v / m)} rotulo={`Progresso em ${t}`} className="h-1.5" cor={ok ? "#B8935A" : undefined} /><span className="num text-[0.75rem] text-texto-suave">{Math.min(v, m)}/{m}</span></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
