import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPainel } from "@/lib/data/painel";
import { CabecalhoPagina } from "@/components/ui/card";
import { DesempenhoRapido } from "@/components/painel/desempenho";
import { UltimosSeteDias } from "@/components/painel/estudo/ultimos-7-dias";
import { MateriasEstudadas } from "@/components/painel/estudo/materias-estudadas";
import { LinhaDoTempo } from "@/components/painel/estudo/linha-do-tempo";
import { ProgressoEdital } from "@/components/painel/caderno/progresso-edital";

export const metadata: Metadata = { title: "Desempenho" };
export const dynamic = "force-dynamic";

export default async function DesempenhoPage() {
  const painel = await getPainel();
  if ("precisaOnboarding" in painel) redirect("/onboarding");
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Monitor de desempenho" titulo="Desempenho" descricao="Onde você está forte, onde está errando e como o seu tempo se distribui." />
      <DesempenhoRapido desempenho={painel.desempenho} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_1.35fr]">
        <UltimosSeteDias estudo={painel.estudo} meta={painel.metaDiariaMinutos} />
        <MateriasEstudadas estudo={painel.estudo} />
      </div>
      <LinhaDoTempo estudo={painel.estudo} />
      <ProgressoEdital topicos={painel.edital} />
    </div>
  );
}
