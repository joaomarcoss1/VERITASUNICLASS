"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Apostila } from "@/components/estudo/apostila";
import { cn } from "@/lib/utils";

type Cena = { titulo: string; md: string; fala: string };

/** Texto limpo para narração (sem marcação de Markdown nem tabelas). */
const paraFala = (md: string) =>
  md
    .split("\n")
    .filter((l) => !l.startsWith("|"))
    .map((l) => l.replace(/^(- |\d+\.\s|> |## )/, "").replace(/\*\*?/g, ""))
    .join(". ")
    .replace(/\.\s*\./g, ".")
    .trim();

/** Divide a apostila em cenas: abertura, uma por seção (##) e fechamento. */
export function cenasDaApostila(titulo: string, md: string): Cena[] {
  const secoes = md.split(/\n(?=## )/).map((s) => s.trim()).filter(Boolean);
  const cenas: Cena[] = [];
  for (const s of secoes) {
    const [h, ...resto] = s.split("\n");
    const temTitulo = h.startsWith("## ");
    const corpo = (temTitulo ? resto.join("\n") : s).trim();
    if (!corpo) continue;
    const t = temTitulo ? h.slice(3).trim() : "Introdução";
    cenas.push({ titulo: t, md: corpo, fala: `${t}. ${paraFala(corpo)}` });
  }
  return [
    { titulo, md: "", fala: `Aula: ${titulo}. Vamos estudar em ${cenas.length} partes.` },
    ...cenas,
    { titulo: "Fechamento", md: "", fala: "Fim da aula guiada. Agora revise o mapa mental e resolva os exercícios para fixar o conteúdo." },
  ];
}

function vozPtBr() {
  const vozes = typeof window !== "undefined" ? window.speechSynthesis?.getVoices() ?? [] : [];
  return vozes.find((v) => v.lang === "pt-BR" && /google|natural|luciana|francisca|antonio/i.test(v.name)) ?? vozes.find((v) => v.lang === "pt-BR") ?? vozes.find((v) => v.lang.startsWith("pt"));
}

export function AulaGuiada({ titulo, apostila, minutos, cor }: { titulo: string; apostila: string; minutos: number; cor: string }) {
  const cenas = useMemo(() => cenasDaApostila(titulo, apostila), [titulo, apostila]);
  const [i, setI] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [som, setSom] = useState(true);
  const [temVoz, setTemVoz] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const palco = useRef<HTMLDivElement>(null);
  useEffect(() => { palco.current?.scrollTo({ top: 0 }); }, [i]);
  const ultima = cenas.length - 1;

  useEffect(() => {
    const ok = typeof window !== "undefined" && "speechSynthesis" in window;
    setTemVoz(ok);
    if (ok) window.speechSynthesis.getVoices();
    return () => { if (ok) window.speechSynthesis.cancel(); };
  }, []);

  const parar = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (temVoz) window.speechSynthesis.cancel();
  }, [temVoz]);

  // Avança automaticamente: pela narração (quando há voz e som) ou pelo tempo de leitura.
  useEffect(() => {
    parar();
    if (!tocando) return;
    const avancar = () => (i < ultima ? setI(i + 1) : setTocando(false));
    const fala = cenas[i].fala;
    if (temVoz && som) {
      const u = new SpeechSynthesisUtterance(fala);
      u.lang = "pt-BR";
      u.rate = 1.05;
      const v = vozPtBr();
      if (v) u.voice = v;
      u.onend = () => { timer.current = setTimeout(avancar, 600); };
      window.speechSynthesis.speak(u);
    } else {
      const ms = Math.min(45000, Math.max(4000, fala.split(/\s+/).length * 330));
      timer.current = setTimeout(avancar, ms);
    }
    return parar;
  }, [i, tocando, som, temVoz, cenas, ultima, parar]);

  const ir = (n: number) => setI(Math.max(0, Math.min(ultima, n)));

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (alvo.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") ir(i + 1);
      else if (e.key === "ArrowLeft") ir(i - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const c = cenas[i];
  const pct = (i / ultima) * 100;

  return (
    <section aria-label={`Aula guiada: ${titulo}`} className="overflow-hidden rounded-2xl border border-borda bg-[linear-gradient(160deg,#13233D,#0E1B2E_60%,#0B1626)] text-white shadow-lg">
      <div className="h-1 bg-white/10"><div className="h-full bg-veritas-ouro transition-all duration-700 ease-premium" style={{ width: `${pct}%` }} /></div>

      <div ref={palco} className="relative max-h-[62vh] min-h-[340px] overflow-y-auto overscroll-contain px-6 py-8 sm:max-h-[560px] sm:min-h-[400px] sm:px-10" aria-live="polite">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl" style={{ background: cor }} aria-hidden />
        <div key={i} className="relative animate-sobe-fade">
          {i === 0 ? (
            <div className="grid min-h-[280px] place-items-center text-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-veritas-ouro">Aula guiada Veritas · {minutos} min</p>
                <h2 className="mt-3 font-titulo text-3xl font-semibold leading-tight sm:text-4xl">{titulo}</h2>
                <ol className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2 text-[0.8125rem] text-white/75">
                  {cenas.slice(1, -1).map((x, k) => (
                    <li key={k}><button onClick={() => ir(k + 1)} className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15 transition hover:bg-white/20">{k + 1}. {x.titulo}</button></li>
                  ))}
                </ol>
              </div>
            </div>
          ) : i === ultima ? (
            <div className="grid min-h-[280px] place-items-center text-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-veritas-ouro">Aula concluída</p>
                <h2 className="mt-3 font-titulo text-3xl font-semibold">Hora de fixar</h2>
                <p className="mx-auto mt-3 max-w-md text-white/75">Revise o mapa mental e resolva os exercícios desta aula. É respondendo que o conteúdo vai para a memória de longo prazo.</p>
                <button onClick={() => { ir(0); setTocando(false); }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/20"><RotateCcw className="h-4 w-4" /> Rever do início</button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-veritas-ouro">Parte {i} de {ultima - 1}</p>
              <h2 className="mt-2 font-titulo text-2xl font-semibold sm:text-3xl">{c.titulo}</h2>
              <div className="aula-guiada mt-5 max-w-[68ch] text-[1rem] text-white/90">
                <Apostila md={c.md} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-black/20 px-4 py-3">
        <button onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Parte anterior" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></button>
        <button onClick={() => { if (i === ultima) ir(0); setTocando((t) => !t); }} aria-label={tocando ? "Pausar" : "Reproduzir"} className="grid h-11 w-11 place-items-center rounded-full bg-veritas-ouro text-[#0E1B2E] transition hover:scale-105">
          {tocando ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
        </button>
        <button onClick={() => ir(i + 1)} disabled={i === ultima} aria-label="Próxima parte" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronRight className="h-5 w-5" /></button>
        <div className="mx-2 hidden flex-1 gap-1 sm:flex">
          {cenas.map((_, k) => (
            <button key={k} onClick={() => ir(k)} aria-label={`Ir para parte ${k}`} className={cn("h-1.5 flex-1 rounded-full transition", k <= i ? "bg-veritas-ouro" : "bg-white/15 hover:bg-white/30")} />
          ))}
        </div>
        {temVoz && (
          <button onClick={() => setSom((s) => !s)} aria-pressed={som} aria-label={som ? "Desligar narração" : "Ligar narração"} className="ml-auto inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm text-white/80 hover:bg-white/10">
            {som ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}<span className="hidden sm:inline">Narração {som ? "ligada" : "desligada"}</span>
          </button>
        )}
      </div>
    </section>
  );
}
