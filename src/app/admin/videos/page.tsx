import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CURSOS, aulasDoCurso } from "@/conteudo";
import { videosDasAulas } from "@/lib/questoes";
import { FormPlaylist, FormVideoAula } from "@/components/admin/formularios";

export const metadata = { title: "Vídeos das aulas" };
export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const videos = await videosDasAulas();
  const comChave = !!process.env.YOUTUBE_API_KEY;
  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-texto-suave hover:text-texto"><ArrowLeft className="h-4 w-4" /> Administração</Link>
      <h1 className="titulo-institucional text-3xl">Vídeos das aulas</h1>

      <section className="cartao-premium space-y-3 rounded-xl border border-borda p-5">
        <p className="font-semibold">Playlist inteira → curso</p>
        <p className="text-sm text-texto-suave">O 1º vídeo vai para a aula 1, o 2º para a aula 2, e assim por diante. {comChave ? "Chave da YouTube Data API ativa: até 200 vídeos." : "Sem chave da YouTube Data API: lê os 15 vídeos mais recentes da playlist (suficiente para os cursos atuais). Para mais, cadastre YOUTUBE_API_KEY na Vercel."}</p>
        <FormPlaylist cursos={CURSOS.map((c) => ({ slug: c.slug, titulo: c.titulo, aulas: aulasDoCurso(c).length }))} />
      </section>

      {CURSOS.map((c) => (
        <section key={c.slug} className="cartao-premium rounded-xl border border-borda p-5">
          <p className="font-semibold">{c.titulo}</p>
          <ol className="mt-3 space-y-3">
            {aulasDoCurso(c).map((a, i) => (
              <li key={a.id} className="space-y-1.5">
                <p className="text-sm"><span className="num mr-2 text-texto-suave">{i + 1}.</span>{a.titulo} {videos[a.id] && <span className="ml-1 rounded bg-acerto/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-acerto">com vídeo</span>}</p>
                <FormVideoAula aula={a.id} atual={videos[a.id]} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="text-[0.75rem] text-texto-suave">Os vídeos tocam no player oficial do YouTube (modo de privacidade aprimorada), de acordo com os <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">Termos de Serviço do YouTube</a>. Use vídeos do seu canal ou com autorização do autor; vídeos com incorporação desativada são recusados.</p>
    </div>
  );
}
