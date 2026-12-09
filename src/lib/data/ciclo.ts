import "server-only";
import { CURSOS, QUESTOES, aulasDoCurso } from "@/conteudo";
import { getProgresso, getCiclo, type Progresso } from "@/lib/progresso";
import { cicloDoDia, montarBloco, montarDiagnostico, resultadoDiagnostico, sementeDoDia, TAMANHO_BLOCO } from "@/lib/metodo";
import { diaLocal } from "@/lib/utils";
import { getAlvo } from "./alvo";

/** Semente fixa: o diagnóstico é sempre o mesmo para o mesmo objetivo. */
const SEMENTE_DIAGNOSTICO = 2027;

export const inicioDoDia = (dia = diaLocal()) => Date.parse(`${dia}T00:00:00-03:00`);

/** Respostas anteriores a hoje: o bloco do dia não muda enquanto o aluno responde. */
export function respostasAntesDeHoje(prog: Progresso) {
  const ini = inicioDoDia();
  return Object.fromEntries(Object.entries(prog.respostas).filter(([, r]) => !r.t || r.t < ini));
}

export function respondidasHoje(prog: Progresso) {
  const ini = inicioDoDia();
  return Object.values(prog.respostas).filter((r) => r.t && r.t >= ini).length;
}

/** Disciplinas do objetivo + as dos cursos que o aluno já começou. */
export function disciplinasDoAluno(pesos: Record<string, number>, prog: Progresso) {
  const ds = new Set(Object.keys(pesos));
  for (const c of CURSOS) for (const a of aulasDoCurso(c)) if (prog.aulas.includes(a.id)) ds.add(a.disciplina);
  return [...ds];
}

export function diagnosticoDoAluno(pesos: Record<string, number>, prog: Progresso) {
  const questoes = montarDiagnostico(QUESTOES, pesos, SEMENTE_DIAGNOSTICO);
  return { questoes, ...resultadoDiagnostico(questoes, prog.respostas) };
}

/** Bloco do dia (extra = 0) ou blocos extras, sem repetir questões dos blocos anteriores do dia. */
export function blocoDoDia(pesos: Record<string, number>, prog: Progresso, extra = 0) {
  const semente = sementeDoDia(diaLocal());
  const respostas = respostasAntesDeHoje(prog);
  const disciplinas = disciplinasDoAluno(pesos, prog);
  const usados = new Set<string>();
  let bloco: typeof QUESTOES = [];
  for (let k = 0; k <= extra; k++) {
    bloco = montarBloco({ questoes: k ? QUESTOES.filter((q) => !usados.has(q.id)) : QUESTOES, respostas, disciplinas, semente: semente + k, n: TAMANHO_BLOCO });
    bloco.forEach((q) => usados.add(q.id));
  }
  return bloco;
}

/** Próxima aula: curso em andamento; se não houver, o primeiro curso da área do aluno. */
export function proximaAula(prog: Progresso, areaId: string | null) {
  const comecados = CURSOS.filter((c) => aulasDoCurso(c).some((a) => prog.aulas.includes(a.id)));
  const candidatos = [...comecados, ...CURSOS.filter((c) => c.area === areaId && !comecados.includes(c))];
  for (const c of candidatos) {
    const aulas = aulasDoCurso(c);
    const i = aulas.findIndex((a) => !prog.aulas.includes(a.id));
    if (i >= 0) return { titulo: `Aula ${i + 1} · ${aulas[i].titulo}`, curso: c.titulo, href: `/cursos/${c.slug}/aula/${i + 1}` };
  }
  return null;
}

export async function getEstadoCiclo() {
  const [prog, alvo, ciclo] = await Promise.all([getProgresso(), getAlvo(), getCiclo()]);
  const diag = diagnosticoDoAluno(alvo.pesos, prog);
  const ultimoSimulado = prog.simulados[0]?.data;
  const diasDesdeSimulado = ultimoSimulado ? Math.max(0, Math.floor((inicioDoDia() - inicioDoDia(diaLocal(new Date(ultimoSimulado)))) / 864e5)) : null;
  const vencidas = QUESTOES.filter((q) => (prog.respostas[q.id] && !prog.respostas[q.id].c) || prog.revisar.includes(q.id)).length;
  const dia = cicloDoDia({
    diagnosticoFeito: diag.concluido || diag.questoes.length === 0,
    revisoesPendentes: vencidas,
    proximaAula: proximaAula(prog, alvo.areaId),
    aulasHoje: ciclo.aulasHoje,
    questoesHoje: respondidasHoje(prog),
    metaQuestoes: TAMANHO_BLOCO,
    diasDesdeSimulado,
  });
  return { prog, alvo, ciclo, diag, dia, diasDesdeSimulado };
}
