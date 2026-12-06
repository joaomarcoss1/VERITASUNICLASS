import dados from "./dados/segunda-fase.json";

export type Peca2F = { nome: string; quando: string; base: string; prazo: string; estrutura: string[]; dica: string };
export type Area2F = {
  id: string;
  nome: string;
  disciplina: string;
  lei: string;
  resumo: string;
  pecas: Peca2F[];
  teses: { titulo: string; texto: string; base: string }[];
  discursivas: { enunciado: string; resposta: string; base: string }[];
  simulado: { titulo: string; enunciado: string; peca: string; itens: { criterio: string; pontos: number }[] };
  atualizacoes: string[];
};

export const GERAL_2F = dados.geral as { estrutura: [string, string][]; regras: string[] };
export const AREAS_2F = dados.areas as Area2F[];
export const area2F = (id: string) => AREAS_2F.find((a) => a.id === id);
