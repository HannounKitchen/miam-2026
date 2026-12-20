export type ImageWeight = { label: string; url: string; bytes: number | null };

/** Poids des images d'une recette (requête HEAD : on ne télécharge rien). Réservé à la modération. */
export async function imageWeights(items: { label: string; url: string | null | undefined }[]): Promise<ImageWeight[]> {
  const list = items.filter((i): i is { label: string; url: string } => !!i.url && /^https?:\/\//.test(i.url));
  return Promise.all(
    list.map(async (i) => {
      try {
        const r = await fetch(i.url, { method: "HEAD", signal: AbortSignal.timeout(6000), cache: "no-store" });
        const n = Number(r.headers.get("content-length"));
        return { ...i, bytes: r.ok && n > 0 ? n : null };
      } catch {
        return { ...i, bytes: null };
      }
    }),
  );
}

export const fmtBytes = (n: number | null) =>
  n == null ? "poids inconnu" : n < 1024 * 1024 ? `${Math.round(n / 1024)} Ko` : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
