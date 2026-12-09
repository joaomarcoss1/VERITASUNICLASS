import { describe, expect, it } from "vitest";
import { CURSOS, QUESTOES, aulasDoCurso, categoriaDoCurso, questoesDoCurso } from "@/conteudo";
import { EDITAIS, pesosPorArea } from "@/lib/catalog";
import { cicloDoDia, dominioDoModulo, intercalar, lerCalibracao, montarBloco, montarDiagnostico, resultadoDiagnostico, TAMANHO_BLOCO, TAMANHO_DIAGNOSTICO } from "./metodo";

const pesosTRT = EDITAIS[0].pesos;

describe("bloco do dia", () => {
  it("tem 10 questões das disciplinas do objetivo, sem respondidas e intercaladas", () => {
    const respondidas = Object.fromEntries(QUESTOES.filter((q) => q.disciplina === "portugues").slice(0, 30).map((q) => [q.id, { c: false }]));
    const bloco = montarBloco({ questoes: QUESTOES, respostas: respondidas, disciplinas: Object.keys(pesosTRT), semente: 20261209 });
    expect(bloco).toHaveLength(TAMANHO_BLOCO);
    expect(new Set(bloco.map((q) => q.id)).size).toBe(TAMANHO_BLOCO);
    for (const q of bloco) {
      expect(Object.keys(pesosTRT)).toContain(q.disciplina);
      expect(respondidas[q.id]).toBeUndefined();
    }
    const vizinhasIguais = bloco.filter((q, i) => i > 0 && bloco[i - 1].disciplina === q.disciplina).length;
    expect(vizinhasIguais).toBeLessThanOrEqual(2);
  });

  it("prioriza assuntos fracos", () => {
    const fracas = QUESTOES.filter((q) => q.disciplina === "portugues" && q.assunto === "Regência e crase").slice(0, 4);
    const respostas = Object.fromEntries(fracas.map((q) => [q.id, { c: false }]));
    const bloco = montarBloco({ questoes: QUESTOES, respostas, disciplinas: Object.keys(pesosTRT), semente: 1 });
    expect(bloco.some((q) => q.assunto === "Regência e crase")).toBe(true);
  });

  it("é o mesmo para a mesma semente", () => {
    const a = montarBloco({ questoes: QUESTOES, respostas: {}, disciplinas: ["informatica", "portugues"], semente: 7 }).map((q) => q.id);
    const b = montarBloco({ questoes: QUESTOES, respostas: {}, disciplinas: ["informatica", "portugues"], semente: 7 }).map((q) => q.id);
    expect(a).toEqual(b);
  });

  it("intercala grupos", () => {
    expect(intercalar(["a1", "a2", "b1", "b2"], (x) => x[0])).toEqual(["a1", "b1", "a2", "b2"]);
  });
});

describe("diagnóstico", () => {
  it("cobre as disciplinas do edital com 20 questões", () => {
    const d = montarDiagnostico(QUESTOES, pesosTRT, 2027);
    expect(d).toHaveLength(TAMANHO_DIAGNOSTICO);
    expect(new Set(d.map((q) => q.disciplina))).toEqual(new Set(Object.keys(pesosTRT)));
  });

  it("funciona para profissionalizantes e ENEM", () => {
    expect(montarDiagnostico(QUESTOES, pesosPorArea("profissional"), 2027).length).toBeGreaterThanOrEqual(15);
    expect(montarDiagnostico(QUESTOES, pesosPorArea("enem"), 2027)).toHaveLength(TAMANHO_DIAGNOSTICO);
  });

  it("só conclui quando todas foram respondidas", () => {
    const d = montarDiagnostico(QUESTOES, pesosTRT, 2027);
    expect(resultadoDiagnostico(d, {}).concluido).toBe(false);
    const todas = Object.fromEntries(d.map((q, i) => [q.id, { c: i % 2 === 0 }]));
    const r = resultadoDiagnostico(d, todas);
    expect(r.concluido).toBe(true);
    expect(r.porDisciplina.reduce((s, x) => s + x.acertos, 0)).toBe(10);
  });
});

describe("domínio, calibração e ciclo do dia", () => {
  it("módulo dominado só com 80% e respostas suficientes", () => {
    const qs = QUESTOES.slice(0, 10);
    expect(dominioDoModulo(qs, {}).status).toBe("sem-dados");
    const r = Object.fromEntries(qs.slice(0, 5).map((q, i) => [q.id, { c: i < 4 }]));
    expect(dominioDoModulo(qs, r).status).toBe("dominado");
    const r2 = Object.fromEntries(qs.slice(0, 5).map((q, i) => [q.id, { c: i < 3 }]));
    expect(dominioDoModulo(qs, r2).status).toBe("revisar");
  });

  it("aponta excesso de confiança", () => {
    const l = lerCalibracao({ 3: { n: 10, c: 6 }, 2: { n: 5, c: 3 }, 1: { n: 2, c: 0 } });
    expect(l.leitura).toMatch(/certeza/);
  });

  it("monta os passos do dia em ordem", () => {
    const { passos, feitos } = cicloDoDia({ diagnosticoFeito: false, revisoesPendentes: 0, proximaAula: null, aulasHoje: 1, questoesHoje: 12, metaQuestoes: 10, diasDesdeSimulado: 9 });
    expect(passos.map((p) => p.id)).toEqual(["diagnostico", "revisar", "aprender", "praticar", "medir"]);
    expect(feitos).toBe(3);
  });
});

describe("cursos profissionalizantes", () => {
  it("têm projeto prático e questões em todas as aulas", () => {
    const prof = CURSOS.filter((c) => categoriaDoCurso(c) === "profissionalizante");
    expect(prof.length).toBeGreaterThanOrEqual(5);
    for (const c of prof) {
      expect(c.area).toBe("profissional");
      expect(c.modulos.at(-1)?.titulo).toBe("Projeto prático");
      expect(questoesDoCurso(c).length).toBeGreaterThanOrEqual(8);
      for (const a of aulasDoCurso(c)) expect(QUESTOES.some((q) => q.disciplina === a.disciplina && q.assunto === a.assunto)).toBe(true);
    }
  });
});
