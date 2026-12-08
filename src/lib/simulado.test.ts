import { describe, expect, it } from "vitest";
import { montarSimulado } from "./simulado";

describe("montarSimulado", () => {
  it("equilibra disciplinas, não repete e é determinístico", () => {
    const a = montarSimulado(["portugues", "informatica"], 6, 42);
    expect(a).toHaveLength(6);
    expect(new Set(a.map((q) => q.id)).size).toBe(6);
    expect(a.filter((q) => q.disciplina === "portugues")).toHaveLength(3);
    expect(montarSimulado(["portugues", "informatica"], 6, 42).map((q) => q.id)).toEqual(a.map((q) => q.id));
  });
  it("limita ao total disponível", () => {
    expect(montarSimulado(["direito-penal"], 100000, 1).length).toBeLessThan(100000);
  });
});
