import { RESUMOS_A } from "./resumos-a";
import { RESUMOS_B } from "./resumos-b";
import { RESUMOS_C } from "./resumos-c";
import type { ResumoOAB } from "./tipos";

export type { AtualizacaoOAB, BlocoOAB, ResumoOAB } from "./tipos";

/** Resumos de revisão das 17 disciplinas da 1ª fase, na ordem da prova. */
export const RESUMOS_OAB: ResumoOAB[] = [...RESUMOS_A, ...RESUMOS_B, ...RESUMOS_C];
export const resumoOAB = (d: string) => RESUMOS_OAB.find((r) => r.d === d);

/** Data de referência do material (revisão editorial). */
export const REVISADO_EM = "dezembro de 2026";
