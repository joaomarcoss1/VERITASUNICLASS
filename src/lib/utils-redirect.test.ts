import { describe, expect, it } from "vitest";
import { caminhoSeguro } from "./utils";
describe("caminhoSeguro", () => {
  it("aceita caminhos internos", () => {
    expect(caminhoSeguro("/onboarding")).toBe("/onboarding");
    expect(caminhoSeguro("/questoes?d=portugues&s=nao")).toBe("/questoes?d=portugues&s=nao");
  });
  it("bloqueia redirecionamento para outro site", () => {
    for (const r of ["//evil.com", "/\\evil.com", "/\\\\evil.com", "https://evil.com", "evil.com", "/\tevil", "", null, undefined])
      expect(caminhoSeguro(r)).toBe("/inicio");
  });
});
