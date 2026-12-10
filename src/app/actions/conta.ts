"use server";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type EstadoExclusao = { erro?: string } | null;

/** LGPD, art. 18, VI: o titular apaga a própria conta e todos os dados de estudo. */
export async function excluirMinhaConta(_: EstadoExclusao, form: FormData): Promise<EstadoExclusao> {
  if (String(form.get("confirmacao") ?? "").trim().toUpperCase() !== "EXCLUIR") return { erro: "Digite EXCLUIR para confirmar." };
  if (isDemoMode) return { erro: "Modo demonstração: não há conta real para excluir." };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { erro: "Sessão expirada. Entre novamente." };
  const { error } = await supabase.rpc("excluir_minha_conta");
  if (error) return { erro: error.code === "PGRST202" ? "Função de exclusão ainda não instalada no banco (fase 8). Avise o suporte." : "Não foi possível excluir agora. Tente novamente ou fale com o suporte." };
  await supabase.auth.signOut();
  redirect("/?conta=excluida");
}
