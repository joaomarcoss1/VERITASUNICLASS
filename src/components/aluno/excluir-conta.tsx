"use client";
import { useActionState, useState } from "react";
import { excluirMinhaConta } from "@/app/actions/conta";
import { Button } from "@/components/ui/button";

export function ExcluirConta() {
  const [aberto, setAberto] = useState(false);
  const [estado, enviar, pendente] = useActionState(excluirMinhaConta, null);
  if (!aberto) return <Button type="button" variante="secundaria" onClick={() => setAberto(true)}>Excluir minha conta</Button>;
  return (
    <form action={enviar} className="space-y-3 rounded-xl border border-erro/40 bg-erro/5 p-4">
      <p className="text-sm">A exclusão é <strong>definitiva</strong>: apaga seu perfil, respostas, simulados, revisões, progresso nas aulas e certificados. Exporte seus dados antes, se quiser guardar uma cópia.</p>
      <label className="block text-sm">
        Digite <strong>EXCLUIR</strong> para confirmar
        <input name="confirmacao" autoComplete="off" required className="mt-1 block w-full max-w-xs rounded-lg border border-borda bg-superficie px-3 py-2" />
      </label>
      {estado?.erro && <p role="alert" className="text-sm text-erro">{estado.erro}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={pendente}>{pendente ? "Excluindo…" : "Excluir definitivamente"}</Button>
        <Button type="button" variante="secundaria" onClick={() => setAberto(false)}>Cancelar</Button>
      </div>
    </form>
  );
}
