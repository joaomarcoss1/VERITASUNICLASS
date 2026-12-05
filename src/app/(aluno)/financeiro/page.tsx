import type { Metadata } from "next";
import { Check } from "lucide-react";
import { CabecalhoPagina } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Financeiro" };

const PLANOS = [
  { id: "gratuito", nome: "Gratuito", preco: "R$ 0", itens: ["20 questões por dia", "Aulas demonstrativas", "Simulado diagnóstico"] },
  { id: "essencial", nome: "Essencial", preco: "R$ 39,90/mês", itens: ["Questões ilimitadas", "Todos os cursos e apostilas", "Simulados semanais"] },
  { id: "pro", nome: "Pro", preco: "R$ 59,90/mês", itens: ["Tudo do Essencial", "Certificados", "Fixação com revisão espaçada", "Radar de editais"], destaque: true },
  { id: "elite", nome: "Elite", preco: "R$ 89,90/mês", itens: ["Tudo do Pro", "Simulados nacionais com ranking", "Mentoria mensal"] },
];

export default function FinanceiroPage() {
  return (
    <div className="escalonado space-y-6">
      <CabecalhoPagina sobretitulo="Conta" titulo="Financeiro" descricao="Período de lançamento: sua conta está com acesso completo, sem cobrança." />
      <div className="rounded-2xl border border-acerto/40 bg-acerto/[.07] p-5 text-sm"><strong>Plano atual: acesso completo de lançamento.</strong> Quando a cobrança for ativada, você será avisado com antecedência e poderá escolher o plano.</div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLANOS.map((p) => (
          <section key={p.id} className={cn("cartao-premium flex flex-col rounded-2xl border p-5", p.destaque ? "border-veritas-ouro/60" : "border-borda")}>
            {p.destaque && <span className="mb-2 w-fit rounded-md bg-veritas-ouro px-2 py-0.5 text-[0.6875rem] font-bold uppercase text-veritas-tinta">Mais escolhido</span>}
            <h2 className="text-[0.9375rem] font-semibold">{p.nome}</h2>
            <p className="num mt-1 text-xl font-semibold">{p.preco}</p>
            <ul className="mt-4 flex-1 space-y-2">{p.itens.map((i) => <li key={i} className="flex gap-2 text-[0.8125rem]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-acerto" />{i}</li>)}</ul>
            <p className="mt-5 rounded-lg bg-superficie-alta py-2 text-center text-[0.75rem] font-medium text-texto-suave">Assinatura em breve</p>
          </section>
        ))}
      </div>
    </div>
  );
}
