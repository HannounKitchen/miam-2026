import thumbs from "./thumbs.json";

/** Images : au lieu du service d'optimisation de Vercel (quota limité), on sert nos miniatures
 *  préparées à l'avance dans public/t (voir scripts/miniatures.py). Une photo sans miniature
 *  (ex. tout juste ajoutée par l'éditeur, déjà compressée à l'envoi) s'affiche telle quelle. */
const HAS = new Set<string>(thumbs);
const WIDTHS = [400, 800, 1200];

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  const key = src.split("?")[0].split("/").pop()!.replace(/\.[a-zA-Z]+$/, "");
  const ours = src.startsWith("/img/") || src.includes("/storage/v1/object/public/");
  if (ours && HAS.has(key)) {
    const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
    return `/t/${key}-${w}.jpg`;
  }
  // « ?w= » : exigé par Next pour distinguer les tailles ; le fichier servi reste le même
  return src.startsWith("data:") ? src : `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
