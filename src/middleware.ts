import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBLIC_PREFIXES = ["/login", "/cadastro", "/auth", "/validar", "/recuperar-senha", "/api/saude", "/termos", "/privacidade"];

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    // Em produção, faltar a configuração do banco é falha de implantação: nunca abrir o modo demonstração.
    if (process.env.VERCEL_ENV === "production" || process.env.EXIGIR_SUPABASE === "1") {
      return new NextResponse("Plataforma em manutenção. Tente novamente em alguns minutos.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "300" } });
    }
    // Modo demonstração (desenvolvimento): nada a proteger
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isPublic = path === "/" || PUBLIC_PREFIXES.some((p) => path.startsWith(p));

  if (!data.user && !isPublic) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    to.searchParams.set("next", path);
    return NextResponse.redirect(to);
  }
  if (data.user && (path === "/login" || path === "/cadastro")) {
    const to = request.nextUrl.clone();
    to.pathname = "/inicio";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon|icon-|apple-touch|brand/|fonts/|manifest|sw\\.js|.*\\.(?:svg|png|jpg|webp|woff2)$).*)"],
};
