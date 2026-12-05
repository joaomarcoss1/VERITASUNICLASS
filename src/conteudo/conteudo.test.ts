import { describe, expect, it } from "vitest";
import { CURSOS, QUESTOES, aulasDoCurso, embaralhar, letras, parseMapa, publica, questoesDoAssunto } from ".";
import { CONTEUDOS, DISCIPLINAS } from "@/lib/catalog";
import { CURSO_POR_DISCIPLINA } from "./rotulos";

describe("acervo", () => {
  it("questões têm ids únicos, gabarito válido e assunto do catálogo", () => {
    expect(new Set(QUESTOES.map((q) => q.id)).size).toBe(QUESTOES.length);
    for (const q of QUESTOES) {
      expect(letras(q)).toContain(q.correta);
      expect(DISCIPLINAS.map((d) => d.id)).toContain(q.disciplina);
      expect(CONTEUDOS[q.disciplina]).toContain(q.assunto);
      expect(q.comentario.length).toBeGreaterThan(40);
    }
  });
  it("questão pública não expõe gabarito nem comentário", () => {
    const p = publica(QUESTOES[0]) as Record<string, unknown>;
    expect(p.correta).toBeUndefined();
    expect(p.comentario).toBeUndefined();
  });
  it("toda aula tem apostila, mapa e exercícios", () => {
    for (const c of CURSOS)
      for (const a of aulasDoCurso(c)) {
        expect(a.apostila.length).toBeGreaterThan(200);
        expect(parseMapa(a.mapa).f.length).toBeGreaterThan(1);
        expect(questoesDoAssunto(a.disciplina, a.assunto).length).toBeGreaterThan(0);
      }
  });
  it("mapa disciplina → curso está em dia", () => {
    for (const [d, slug] of Object.entries(CURSO_POR_DISCIPLINA)) expect(CURSOS.find((c) => c.slug === slug)?.modulos[0].aulas[0].disciplina).toBe(d);
    expect(Object.keys(CURSO_POR_DISCIPLINA)).toHaveLength(CURSOS.length);
  });
  it("embaralhamento é determinístico", () => {
    expect(embaralhar([1, 2, 3, 4, 5], 7)).toEqual(embaralhar([1, 2, 3, 4, 5], 7));
  });
});
