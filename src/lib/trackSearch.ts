/** Enregistre (de façon anonyme) ce que les visiteurs cherchent : texte, nombre de résultats. */
let last = "";
let timer: ReturnType<typeof setTimeout> | undefined;

export function trackSearch(q: string, results: number) {
  const text = q.trim().toLowerCase();
  clearTimeout(timer);
  if (text.length < 2) return;
  // on attend que la personne ait fini de taper
  timer = setTimeout(() => {
    if (text === last) return;
    if ((window as unknown as { __hkOff?: boolean }).__hkOff) return; // visites de l'admin non comptées
    const vid = document.cookie.match(/(?:^|; )hk_vid=([^;]+)/)?.[1];
    if (!vid) return;
    last = text;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/track_search`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_visitor: vid, p_q: text, p_results: results }),
      keepalive: true,
    }).catch(() => {});
  }, 1600);
}
