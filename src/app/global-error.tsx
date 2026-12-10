"use client";

/** Último recurso: falha no layout raiz. Sem dependências de tema ou componentes. */
export default function ErroGlobal({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#F5F0E6", color: "#0E1B2E", display: "grid", placeItems: "center", minHeight: "100dvh", margin: 0, padding: 16 }}>
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontSize: 20 }}>A plataforma encontrou um erro</h1>
          <p style={{ fontSize: 14, opacity: 0.75 }}>Seu progresso salvo não foi perdido. Tente recarregar.</p>
          {error.digest && <p style={{ fontSize: 12, opacity: 0.6 }}>Código: {error.digest}</p>}
          <button type="button" onClick={reset} style={{ marginTop: 16, padding: "10px 18px", borderRadius: 10, border: 0, background: "#0E1B2E", color: "#F5F0E6", fontWeight: 600, cursor: "pointer" }}>Tentar de novo</button>
        </div>
      </body>
    </html>
  );
}
