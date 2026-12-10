/** Bloco estratégico da 1ª fase: o que garante, o que decide e o que completa os 40 acertos. */
export type BlocoOAB = "garantia" | "nucleo" | "complementar";

export type AtualizacaoOAB = { t: string; base: string };

/** Resumo de revisão de uma disciplina da 1ª fase (edição 2026). */
export type ResumoOAB = {
  d: string;
  bloco: BlocoOAB;
  /** Slugs da Lei Seca relacionados. */
  leis: string[];
  foco: string;
  /** Markdown no mesmo formato da apostila das aulas. */
  resumo: string;
  maisCai: string[];
  pegadinhas: string[];
  /** Mapa mental em texto indentado (2 espaços), como nas aulas. */
  mapa: string;
  atualizacoes: AtualizacaoOAB[];
};
