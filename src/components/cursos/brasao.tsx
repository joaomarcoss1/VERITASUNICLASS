/** Brasão-monograma de um órgão: escudo na cor da carreira com a sigla. Nunca o logotipo oficial. */
export function BrasaoOrgao({ sigla, cor, className }: { sigla: string; cor: string; className?: string }) {
  const tam = sigla.length <= 2 ? 26 : sigla.length <= 4 ? 19 : 15;
  return (
    <svg viewBox="0 0 96 110" className={className} role="img" aria-label={sigla}>
      <path d="M8 8 H88 V58 C88 84 68 98 48 106 C28 98 8 84 8 58 Z" fill={cor} />
      <path d="M8 8 H88 V58 C88 84 68 98 48 106 C28 98 8 84 8 58 Z" fill="url(#brilho-brasao)" />
      <defs>
        <linearGradient id="brilho-brasao" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".14" />
          <stop offset=".6" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M14 14 H82 V58 C82 80 65 92 48 99 C31 92 14 80 14 58 Z" fill="none" stroke="#D8B478" strokeOpacity=".75" strokeWidth="1.2" />
      <polygon points="48,22 49.6,26.6 54.4,25 51.6,29 55.6,31.6 50.8,32 51.6,36.8 48,33.6 44.4,36.8 45.2,32 40.4,31.6 44.4,29 41.6,25 46.4,26.6" fill="#D8B478" />
      <text x="48" y="66" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize={tam} letterSpacing=".5" fill="#FFFFFF">{sigla}</text>
    </svg>
  );
}
