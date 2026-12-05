/** Extrai o ID de 11 caracteres de um link do YouTube (watch, youtu.be, embed, shorts) ou de um ID puro. */
export function idDoYoutube(entrada: string): string | null {
  const t = entrada.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
  try {
    const u = new URL(t);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return /^[A-Za-z0-9_-]{11}$/.test(u.pathname.slice(1)) ? u.pathname.slice(1) : null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)?.[1];
      return v && /^[A-Za-z0-9_-]{11}$/.test(v) ? v : null;
    }
  } catch {}
  return null;
}

/** Valida o vídeo pelo oEmbed público do YouTube (sem chave) e devolve título/canal. */
export async function infoDoVideo(id: string): Promise<{ titulo: string; canal: string } | null> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { title?: string; author_name?: string };
    return { titulo: String(j.title ?? ""), canal: String(j.author_name ?? "") };
  } catch {
    return null;
  }
}

/** Lista os vídeos de uma playlist pública. Com YOUTUBE_API_KEY (Vercel) traz até 200; sem chave, os 15 mais recentes via feed RSS. */
export async function videosDaPlaylist(playlistId: string): Promise<{ id: string; titulo: string }[]> {
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(playlistId)) return [];
  const chave = process.env.YOUTUBE_API_KEY;
  if (chave) {
    const out: { id: string; titulo: string }[] = [];
    let token = "";
    for (let i = 0; i < 4; i++) {
      const u = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
      u.search = new URLSearchParams({ part: "snippet", maxResults: "50", playlistId, key: chave, ...(token ? { pageToken: token } : {}) }).toString();
      const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) break;
      const j = (await r.json()) as { nextPageToken?: string; items?: { snippet: { title: string; resourceId: { videoId: string } } }[] };
      for (const it of j.items ?? []) out.push({ id: it.snippet.resourceId.videoId, titulo: it.snippet.title });
      if (!j.nextPageToken) break;
      token = j.nextPageToken;
    }
    if (out.length) return out;
  }
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return [];
    const xml = await r.text();
    return [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)].map((m) => ({
      id: m[1],
      titulo: m[2].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">"),
    }));
  } catch {
    return [];
  }
}

/** Extrai o ID de uma playlist (parâmetro list=) ou aceita o ID puro. */
export function idDaPlaylist(entrada: string): string | null {
  const t = entrada.trim();
  if (/^(PL|UU|OL|FL|RD)[A-Za-z0-9_-]{10,62}$/.test(t)) return t;
  try { return new URL(t).searchParams.get("list"); } catch { return null; }
}
