import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { COLUNAS_CSV } from "@/lib/importacao";
import { DISCIPLINAS } from "@/lib/catalog";
import { FormImportarQuestoes } from "@/components/admin/formularios";

export const metadata = { title: "Importar questões" };

export default function ImportarQuestoesPage() {
  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Administração</Link>
      <h1 className="titulo-institucional text-3xl">Importar questões</h1>

      <section className="cartao-premium rounded-xl border border-borda p-5">
        <FormImportarQuestoes />
      </section>

      <section className="cartao-premium space-y-3 rounded-xl border border-borda p-5 text-sm">
        <p className="font-semibold">Formato</p>
        <p className="text-texto-suave">CSV com cabeçalho (separado por vírgula ou ponto e vírgula; campos com quebra de linha entre aspas):</p>
        <pre className="overflow-x-auto rounded-lg bg-superficie-alta p-3 text-[0.75rem]">{COLUNAS_CSV.join(",")}</pre>
        <p className="text-texto-suave">Em JSON, use uma lista de objetos com os mesmos campos e <code>alternativas</code> como lista. <strong>correta</strong> é a letra do gabarito (C/E em certo-errado). Sem <code>codigo</code>, o sistema gera um a partir do enunciado — reimportar a mesma questão atualiza em vez de duplicar. Imagens: <code>![](https://…supabase.co/storage/…)</code>.</p>
        <p className="text-texto-suave">Disciplinas aceitas: {DISCIPLINAS.map((d) => <code key={d.id} className="mr-1">{d.id}</code>)}</p>
        <p className="rounded-lg bg-revisar-suave p-3 text-revisar">Direitos autorais: importe apenas questões próprias, licenciadas ou de provas públicas oficiais (com o gabarito definitivo da banca). Não copie questões de outros sites de questões — elas têm comentários e organização protegidos.</p>
      </section>
    </div>
  );
}
