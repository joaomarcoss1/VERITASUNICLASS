"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Bell, ChevronDown, ChevronsLeft, Menu, Play, Search, X } from "lucide-react";
import { LogoUniClass, SimboloVeritas } from "@/components/brand/logo";
import { EstrelaVeritas, FundoVeritas } from "@/components/brand/fundo";
import { cn } from "@/lib/utils";
import { NAV_GRUPOS, NAV_MOBILE, NAV_TODOS } from "./nav-items";
import { EVENTO_INICIAR, StudyTimer, type DetalheIniciar } from "./study-timer";
import { ThemeToggle } from "./theme-toggle";

const CHAVE_RECOLHIDO = "vu-menu-recolhido";

/**
 * Menu lateral claro, como a margem de um caderno: grupos por tarefa, um
 * marcador tinta que DESLIZA até o item ativo e modo recolhido (só ícones).
 */
function MenuLateral({ ativo, recolhido, tabIndex, onNavegar }: { ativo: (h: string) => boolean; recolhido: boolean; tabIndex?: number; onNavegar?: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [marcador, setMarcador] = useState<{ top: number; h: number } | null>(null);
  const path = usePathname();

  useLayoutEffect(() => {
    const el = caixa.current?.querySelector<HTMLElement>("[aria-current='page']");
    if (el && caixa.current) {
      const base = caixa.current.getBoundingClientRect().top;
      const r = el.getBoundingClientRect();
      setMarcador({ top: r.top - base + caixa.current.scrollTop, h: r.height });
    } else setMarcador(null);
  }, [path, recolhido]);

  return (
    <div ref={caixa} className="relative">
      {marcador && (
        <span className="pointer-events-none absolute inset-x-0 rounded-xl bg-veritas-tinta shadow-[0_8px_18px_-10px_rgba(14,27,46,.7)] transition-[top] duration-500 ease-premium dark:bg-superficie-alta"
          style={{ top: marcador.top, height: marcador.h }} aria-hidden>
          <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-veritas-ouro" />
        </span>
      )}
      <nav aria-label="Principal" className="space-y-5">
        {NAV_GRUPOS.map((g, gi) => (
          <div key={gi}>
            {g.titulo && (
              <p className={cn("mb-1 px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-texto-suave/80 transition-opacity", recolhido && "opacity-0")}>{g.titulo}</p>
            )}
            <div className="space-y-0.5">
              {g.itens.map(({ href, label, icon: Icon }) => {
                const on = ativo(href);
                return (
                  <Link key={href} href={href} tabIndex={tabIndex} onClick={onNavegar} aria-current={on ? "page" : undefined} title={recolhido ? label : undefined}
                    className={cn("group relative z-10 flex h-10 items-center gap-3 rounded-xl px-3 text-[0.875rem] font-medium transition-colors duration-300",
                      on ? "text-white dark:text-texto" : "text-texto-suave hover:bg-superficie-alta hover:text-texto")}>
                    <Icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform duration-300 group-hover:scale-110", on && "text-veritas-ouro")} />
                    <span className={cn("truncate transition-opacity duration-200", recolhido && "pointer-events-none opacity-0")}>{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

function Busca({ className }: { className?: string }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function atalho(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); }
    }
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);
  return (
    <form role="search" className={cn("relative", className)} onSubmit={(e) => { e.preventDefault(); const q = ref.current?.value.trim(); if (q) router.push(`/cursos?busca=${encodeURIComponent(q)}`); }}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" />
      <input ref={ref} type="search" placeholder="Buscar cursos, questões e assuntos…" aria-label="Buscar"
        className="h-10 w-full rounded-full border border-borda bg-superficie pl-10 pr-16 text-sm text-texto shadow-[0_1px_0_rgb(var(--borda))] transition placeholder:text-texto-suave/80 focus:border-veritas-ouro focus:outline-none focus:ring-4 focus:ring-veritas-ouro/15" />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-borda bg-superficie-alta px-1.5 py-px text-[0.625rem] font-semibold text-texto-suave sm:block">Ctrl K</kbd>
    </form>
  );
}

function iniciarSessao() {
  window.dispatchEvent(new CustomEvent<DetalheIniciar>(EVENTO_INICIAR, { detail: { disciplinaId: null, conteudo: null } }));
}

export function AlunoShell({ children, nome, demo }: { children: ReactNode; nome: string; demo: boolean }) {
  const path = usePathname();
  const [aberto, setAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const ativo = (href: string) => path === href || path.startsWith(`${href}/`);
  const atual = NAV_TODOS.find((i) => ativo(i.href));
  const primeiro = nome.split(" ")[0];
  const iniciais = nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

  useEffect(() => { try { setRecolhido(localStorage.getItem(CHAVE_RECOLHIDO) === "1"); } catch {} }, []);
  useEffect(() => setAberto(false), [path]);
  function alternarMenu() {
    setRecolhido((v) => { try { localStorage.setItem(CHAVE_RECOLHIDO, v ? "0" : "1"); } catch {} return !v; });
  }

  return (
    <div className={cn("relative min-h-dvh print:!block lg:grid lg:transition-[grid-template-columns] lg:duration-500 lg:ease-premium", recolhido ? "lg:grid-cols-[84px_1fr]" : "lg:grid-cols-[264px_1fr]")}>
      <FundoVeritas />

      {/* Menu lateral (desktop) */}
      <aside className="print:!hidden sticky top-0 z-20 hidden h-dvh flex-col border-r border-borda bg-superficie/95 lg:flex">
        <div className={cn("flex h-[72px] shrink-0 items-center", recolhido ? "justify-center" : "px-6")}>
          <Link href="/inicio" aria-label="Início">
            {recolhido ? <SimboloVeritas className="h-8 w-8" cor="auto" /> : <LogoUniClass />}
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4 pt-2">
          <MenuLateral ativo={ativo} recolhido={recolhido} />
        </div>
        <div className="shrink-0 border-t border-borda p-3">
          <button onClick={alternarMenu} className={cn("flex h-9 w-full items-center gap-2 rounded-lg px-3 text-[0.8125rem] font-medium text-texto-suave transition hover:bg-superficie-alta hover:text-texto", recolhido && "justify-center px-0")}
            aria-label={recolhido ? "Expandir menu" : "Recolher menu"}>
            <ChevronsLeft className={cn("h-4 w-4 transition-transform duration-500", recolhido && "rotate-180")} />
            {!recolhido && "Recolher menu"}
          </button>
        </div>
      </aside>

      <div className="relative min-w-0">
        {/* Barra superior */}
        <header className="print:hidden sticky top-0 z-30 border-b border-borda/80 bg-fundo/85 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button onClick={() => setAberto(true)} className="-ml-1 grid h-10 w-10 place-items-center rounded-lg text-texto hover:bg-superficie-alta lg:hidden" aria-label="Abrir menu">
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Você está em" className="hidden min-w-0 items-center gap-2 text-sm md:flex lg:w-56">
              <Link href="/inicio" className="text-texto-suave transition hover:text-texto">Início</Link>
              {atual && atual.href !== "/inicio" && <><span className="text-borda-forte">/</span><span className="truncate font-semibold text-texto">{atual.label}</span></>}
            </nav>
            <Busca className="hidden flex-1 sm:block sm:max-w-md" />
            <div className="ml-auto flex items-center gap-1">
              <button onClick={iniciarSessao} className="reflexo hidden h-10 items-center gap-2 rounded-full bg-veritas-tinta px-4 text-[0.8125rem] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(14,27,46,.8)] transition hover:-translate-y-px md:inline-flex dark:bg-veritas-ouro dark:text-veritas-tinta">
                <Play className="h-3.5 w-3.5 fill-veritas-ouro text-veritas-ouro dark:fill-veritas-tinta dark:text-veritas-tinta" /> Iniciar estudo
              </button>
              <ThemeToggle tom="claro" />
              <Link href="/insights" className="relative grid h-10 w-10 place-items-center rounded-full text-texto-suave transition hover:bg-superficie-alta hover:text-texto" aria-label="Novidades e alertas">
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-veritas-ouro ring-2 ring-fundo" aria-hidden />
              </Link>
              <Link href="/configuracoes" className="ml-1 flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-superficie-alta">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-veritas-tinta text-xs font-semibold text-veritas-ouro">{iniciais}</span>
                <span className="hidden text-[0.8125rem] font-semibold uppercase tracking-wide text-texto xl:block">Olá, {primeiro}!</span>
                <ChevronDown className="hidden h-4 w-4 text-texto-suave xl:block" />
              </Link>
            </div>
          </div>
        </header>

        {demo && (
          <div className="border-b border-borda bg-revisar-suave/70 px-4 py-1.5 text-center text-xs font-medium text-revisar">
            <EstrelaVeritas className="mr-1.5 inline h-3 w-3 align-[-1px]" />
            Modo demonstração — dados fictícios. Configure o Supabase em <code className="font-mono">.env.local</code> para usar contas reais.
          </div>
        )}

        <main className="relative mx-auto max-w-[1280px] px-4 pb-32 pt-7 sm:px-6 lg:px-10 lg:pb-16 lg:pt-9">{children}</main>
      </div>

      {/* Gaveta (mobile) */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", aberto ? "pointer-events-auto" : "pointer-events-none")} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!aberto}>
        <div className={cn("absolute inset-0 bg-veritas-tinta/40 transition-opacity duration-300", aberto ? "opacity-100" : "opacity-0")} onClick={() => setAberto(false)} />
        <div className={cn("absolute inset-y-0 left-0 flex w-[84%] max-w-[300px] flex-col bg-superficie shadow-2xl transition-transform duration-500 ease-premium", aberto ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-[72px] items-center justify-between px-6">
            <LogoUniClass />
            <button onClick={() => setAberto(false)} className="grid h-9 w-9 place-items-center rounded-lg text-texto-suave hover:bg-superficie-alta" aria-label="Fechar menu" tabIndex={aberto ? 0 : -1}><X className="h-5 w-5" /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-6"><MenuLateral ativo={ativo} recolhido={false} tabIndex={aberto ? 0 : -1} onNavegar={() => setAberto(false)} /></div>
        </div>
      </div>

      {/* Barra inferior (mobile) */}
      <nav aria-label="Atalhos" className="print:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-borda bg-superficie/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV_TODOS.filter((i) => (NAV_MOBILE as readonly string[]).includes(i.href)).map(({ href, label, icon: Icon }) => {
          const on = ativo(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-1 py-2 text-[0.6875rem] font-medium transition", on ? "text-texto" : "text-texto-suave")}>
              <span className={cn("grid h-8 w-12 place-items-center rounded-full transition-colors duration-300", on && "bg-veritas-tinta text-veritas-ouro dark:bg-superficie-alta")}><Icon className="h-[18px] w-[18px]" /></span>
              {label}
            </Link>
          );
        })}
        <button onClick={() => setAberto(true)} className="flex flex-col items-center gap-1 py-2 text-[0.6875rem] font-medium text-texto-suave">
          <span className="grid h-8 w-12 place-items-center"><Menu className="h-[18px] w-[18px]" /></span>
          Menu
        </button>
      </nav>

      <StudyTimer />
    </div>
  );
}
