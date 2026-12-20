"use client";

import { isBot } from "@/lib/bot";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Visite guidée : un projecteur glisse d'un élément du site à l'autre, une flèche rebondit dessus,
 * une phrase très courte + une mini-animation. Lancée uniquement par le bouton « Visite guidée »
 * (événement « hk:tour ») — jamais automatiquement.
 */

type Step = {
  sel: string[]; // sélecteurs essayés dans l'ordre (le premier visible gagne)
  page: "any" | "recipe";
  drawer?: boolean;
  above?: boolean; // carte placée AU-DESSUS de la cible (pour ne pas cacher ce qui est dessous)
  demo: "search" | "lang" | "login" | "add" | "install" | "portions" | "fav" | "list" | "notes";
  fr: [string, string];
  he: [string, string];
};

const STEPS: Step[] = [
  {
    sel: [".qsearch .searchbtn", ".searchbtn"],
    page: "any",
    demo: "search",
    fr: ["Recherche intelligente", "Fautes, pluriels, français ou hébreu : on trouve quand même."],
    he: ["חיפוש חכם", "טעויות, ריבוי, עברית או צרפתית — מוצאים בכל זאת."],
  },
  {
    sel: [".langtog"],
    page: "any",
    demo: "lang",
    fr: ["Le site en hébreu", "Un clic, et tout passe en עברית (de droite à gauche)."],
    he: ["האתר בצרפתית", "קליק אחד, וכל האתר עובר לצרפתית."],
  },
  {
    sel: [".bar .avatar", ".bar .burger"],
    page: "any",
    demo: "login",
    fr: ["Créez votre espace", "Gratuit. Vos recettes, favoris, notes et courses vous suivent partout."],
    he: ["פתחו אזור אישי", "בחינם. המתכונים, המועדפים, ההערות והקניות שלכם בכל מכשיר."],
  },
  {
    sel: [".fab"],
    page: "any",
    demo: "add",
    fr: ["Écrivez vos recettes", "Gardez-les pour vous, ou proposez-les au site."],
    he: ["כתבו מתכונים", "שמרו לעצמכם, או הציעו לאתר."],
  },
  {
    sel: [".drawer .install-btn"],
    page: "any",
    drawer: true,
    demo: "install",
    fr: ["Utilisez-le comme une appli", "Ajoutez le site à l'écran d'accueil : il s'ouvre en un tap, plein écran."],
    he: ["השתמשו באתר כמו באפליקציה", "הוסיפו את האתר למסך הבית: נפתח בנגיעה, במסך מלא."],
  },
  {
    sel: [".ingr .portions"],
    page: "recipe",
    above: true,
    demo: "portions",
    fr: ["Changez les portions", "Toutes les quantités se recalculent."],
    he: ["שנו מנות", "כל הכמויות מתעדכנות."],
  },
  {
    sel: [".favbtn"],
    page: "recipe",
    demo: "fav",
    fr: ["Vos favoris", "Un clic, et vous les retrouvez partout."],
    he: ["המועדפים שלכם", "קליק אחד, ומוצאים אותם בכל מקום."],
  },
  {
    sel: [".ingr .add"],
    page: "recipe",
    demo: "list",
    fr: ["Liste de courses", "Ajoutez les ingrédients d'un clic, puis envoyez-les vers vos applis de notes ou de tâches préférées."],
    he: ["רשימת קניות", "מוסיפים את המצרכים בקליק, ושולחים לאפליקציות הרשימות והמשימות האהובות עליכם."],
  },
  {
    sel: [".notes .nt", ".notes"],
    page: "recipe",
    above: true,
    demo: "notes",
    fr: ["Vos notes", "Vos astuces, rien que pour vous."],
    he: ["ההערות שלכם", "הטיפים שלכם, רק בשבילכם."],
  },
];

const SAMPLE = "/recettes/poulet-au-citron";

const L = {
  fr: { next: "Suivant", done: "Terminer", skip: "Passer", back: "Précédent", end: "C'est tout, bon appétit !" },
  he: { next: "הבא", done: "סיום", skip: "דלגו", back: "הקודם", end: "זה הכול, בתיאבון!" },
};

function findEl(sels: string[]): HTMLElement | null {
  for (const s of sels) {
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(s))) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

function Demo({ kind, lang }: { kind: Step["demo"]; lang: "fr" | "he" }) {
  switch (kind) {
    case "search":
      return (
        <div className={`td td-search${lang === "he" ? " he" : ""}`}>
          <span className="td-type" style={lang === "he" ? { animationTimingFunction: "steps(14)" } : undefined}>
            {lang === "he" ? "עוגת שוקולד חמה" : "tarte au citron"}
          </span>
          <i className="td-res">{lang === "he" ? "✓ עוגת שוקולד חמה עם גלידה" : "✓ Tarte au citron meringuée"}</i>
        </div>
      );
    case "lang":
      return (
        <div className="td td-lang">
          <span className="a">Français</span>
          <b>⇄</b>
          <span className="b" dir="rtl">עברית</span>
        </div>
      );
    case "login":
      return (
        <div className="td td-chips">
          <span>★</span>
          <span>✎</span>
          <span>🛒</span>
          <span>📝</span>
        </div>
      );
    case "add":
      return (
        <div className="td td-add">
          <span>Pâte à crêpes</span>
          <i />
          <i />
          <i />
        </div>
      );
    case "install":
      return (
        <div className="td td-install">
          <span className="ph">
            <i />
            <i />
            <i />
            <i />
            <b>＋</b>
          </span>
        </div>
      );
    case "portions":
      return (
        <div className="td td-port">
          <span className="p1">{lang === "he" ? "4 מנות · 200 גר׳" : "4 pers. · 200 g"}</span>
          <b>→</b>
          <span className="p2">{lang === "he" ? "8 מנות · 400 גר׳" : "8 pers. · 400 g"}</span>
        </div>
      );
    case "fav":
      return (
        <div className="td td-fav">
          <span>★</span>
        </div>
      );
    case "list":
      return (
        <div className="td td-list">
          <span>{lang === "he" ? "קמח" : "farine"}</span>
          <span>{lang === "he" ? "ביצים" : "œufs"}</span>
          <span>{lang === "he" ? "סוכר" : "sucre"}</span>
          <b>{lang === "he" ? "← האפליקציות" : "→ vos applis"}</b>
        </div>
      );
    default:
      return (
        <div className={`td td-notes${lang === "he" ? " he" : ""}`}>
          <span className="td-type" style={lang === "he" ? { animationTimingFunction: "steps(14)" } : undefined}>
            {lang === "he" ? "קצת פחות סוכר…" : "Un peu moins de sucre…"}
          </span>
        </div>
      );
  }
}

export default function Tour({ lang, auto = false }: { lang: "fr" | "he"; auto?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [finished, setFinished] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [ch, setCh] = useState(290); // hauteur réelle de la carte (mesurée)
  const chRef = useRef(290);
  const targetRef = useRef<HTMLElement | null>(null);
  const t = L[lang];
  const he = lang === "he";

  const wentSample = useRef(false);
  const stop = useCallback(() => {
    window.dispatchEvent(new CustomEvent("hk:drawer", { detail: false }));
    setOn(false);
    setFinished(false);
    setRect(null);
    targetRef.current?.classList.remove("tour-zoom");
    targetRef.current = null;
    document.body.classList.remove("tour-on");
    window.dispatchEvent(new Event("hk:tourdone")); // la bannière « écran d'accueil » peut alors se préparer
    if (wentSample.current) {
      // la visite nous a emmenés sur une recette d'exemple : on revient à l'accueil
      wentSample.current = false;
      router.push("/");
      window.scrollTo({ top: 0 });
    }
  }, [router]);

  // Première visite (page d'accueil, visiteur non connecté) : la visite démarre toute seule, une seule fois,
  // dès que la langue est choisie (fenêtre « Choisissez votre langue »).
  const [wait, setWait] = useState<string | null>(null);
  useEffect(() => {
    const h = (e: Event) => setWait((e as CustomEvent).detail as string);
    window.addEventListener("hk:langchosen", h);
    return () => window.removeEventListener("hk:langchosen", h);
  }, []);
  const seenTour = () => {
    if (isBot()) return true;
    let seen = /(?:^|; )hk_tour_seen=1/.test(document.cookie);
    try {
      seen = seen || !!localStorage.getItem("hk_tour_seen");
    } catch {}
    return seen;
  };
  useEffect(() => {
    // le choix vient d'être fait : on attend que la page soit rendue dans cette langue
    if (!wait || wait !== lang) return;
    setWait(null);
    if (auto && pathname === "/" && !seenTour()) {
      window.setTimeout(() => window.dispatchEvent(new Event("hk:tour")), 150);
    }
  }, [wait, lang, auto, pathname]);
  useEffect(() => {
    if (!auto || pathname !== "/") return;
    if (!/(?:^|; )hk_lang=(fr|he)/.test(document.cookie)) return; // langue pas encore choisie : le choix déclenchera la visite
    if (seenTour()) return;
    const id = window.setTimeout(() => window.dispatchEvent(new Event("hk:tour")), 0);
    return () => window.clearTimeout(id);
  }, [auto, pathname]);

  useEffect(() => {
    const start = () => {
      try {
        localStorage.setItem("hk_tour_seen", "1");
      } catch {}
      document.cookie = `hk_tour_seen=1; max-age=${395 * 24 * 3600}; path=/; SameSite=Lax; Secure`;
      setI(0);
      setFinished(false);
      setOn(true);
      document.body.classList.add("tour-on");
    };
    window.addEventListener("hk:tour", start);
    return () => window.removeEventListener("hk:tour", start);
  }, []);

  // Cherche l'élément de l'étape (va sur une recette d'exemple si besoin) puis le met en valeur
  useEffect(() => {
    if (!on || finished) return;
    const step = STEPS[i];
    window.dispatchEvent(new CustomEvent("hk:drawer", { detail: !!step.drawer }));
    const isRecipe = pathname?.startsWith("/recettes/");
    if (step.page === "recipe" && !isRecipe) {
      wentSample.current = true;
      router.push(SAMPLE);
      return;
    }
    let tries = 0;
    let raf = 0;
    const seek = () => {
      const el = findEl(step.sel);
      if (!el) {
        if (++tries > 40) {
          // élément introuvable : on passe à la suite
          setI((n) => (n + 1 < STEPS.length ? n + 1 : n));
          if (i + 1 >= STEPS.length) setFinished(true);
          return;
        }
        raf = window.setTimeout(seek, 100);
        return;
      }
      targetRef.current?.classList.remove("tour-zoom");
      targetRef.current = el;
      el.classList.add("tour-zoom");
      const r0 = el.getBoundingClientRect();
      const fixed = !!el.closest(".bar, .fab, .drawer");
      if (!fixed && step.above) {
        // cible dans le bas de l'écran, avec la place de la carte au-dessus
        const want = Math.min(chRef.current + 80, window.innerHeight * 0.55);
        if (Math.abs(r0.top - want) > 40) window.scrollTo({ top: Math.max(0, window.scrollY + r0.top - want), behavior: "smooth" });
      } else if (!fixed && (r0.top < 90 || r0.bottom > window.innerHeight - 200)) {
        const y = window.scrollY + r0.top - (window.innerHeight / 2 - Math.min(r0.height, 300) / 2);
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    };
    seek();
    return () => window.clearTimeout(raf);
  }, [on, i, finished, pathname, router]);

  // Suit l'élément pendant le défilement / redimensionnement
  useEffect(() => {
    if (!on || finished) return;
    const update = () => {
      const el = targetRef.current;
      if (el && document.contains(el)) {
        const r = el.getBoundingClientRect();
        setRect((p) =>
          p && Math.abs(p.x - r.left) < 0.5 && Math.abs(p.y - r.top) < 0.5 && Math.abs(p.w - r.width) < 0.5 && Math.abs(p.h - r.height) < 0.5
            ? p
            : { x: r.left, y: r.top, w: r.width, h: r.height },
        );
      }
    };
    let raf = 0;
    const loop = () => {
      update();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const iv = window.setInterval(update, 120); // filet de sécurité si l'onglet est en arrière-plan
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [on, finished]);

  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop();
      if (e.key === "Enter") next();
      if (e.key === (he ? "ArrowLeft" : "ArrowRight")) next();
      if (e.key === (he ? "ArrowRight" : "ArrowLeft")) prev();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, i]);

  function prev() {
    if (i > 0) setI(i - 1);
  }

  function next() {
    if (i + 1 >= STEPS.length) {
      window.dispatchEvent(new CustomEvent("hk:drawer", { detail: false }));
      targetRef.current?.classList.remove("tour-zoom");
      setFinished(true);
      setRect(null);
    } else setI(i + 1);
  }

  // mesure la carte après chaque affichage (sa hauteur change selon la langue et l'étape)
  useEffect(() => {
    const h = cardRef.current?.offsetHeight;
    if (h && Math.abs(h - chRef.current) > 2) {
      chRef.current = h;
      setCh(h);
    }
  });

  if (!on) return null;

  if (finished) {
    return (
      <div className="tour-ov tour-end" onClick={stop}>
        <div className="tour-confetti" aria-hidden>
          {Array.from({ length: 28 }).map((_, k) => (
            <i key={k} style={{ ["--k" as string]: k }} />
          ))}
        </div>
        <div className="tour-fin" onClick={(e) => e.stopPropagation()}>
          <div className="tour-fin-ic">✦</div>
          <h3 className="serif">{t.end}</h3>
          <button type="button" className="tour-btn" onClick={stop}>
            OK
          </button>
        </div>
      </div>
    );
  }

  const step = STEPS[i];
  const [title, text] = he ? step.he : step.fr;
  const pad = 8;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  // Hauteur réellement visible : la barre d'adresse flottante de Safari / Chrome mobile masque le bas de l'écran
  const vv = typeof window !== "undefined" ? window.visualViewport : null;
  const vh =
    typeof window !== "undefined"
      ? Math.min(window.innerHeight, vv ? vv.height : window.innerHeight) - (vw < 768 ? 96 : 0)
      : 800;
  const cardW = Math.min(320, vw - 24);
  let below = true;
  let cx = 12;
  let cy = 0;
  let arrowX = 0;
  if (rect) {
    below = step.above ? rect.y < ch + 40 : rect.y + rect.h + ch + 24 < vh || rect.y < ch + 50;
    cx = Math.max(12, Math.min(vw - cardW - 12, rect.x + rect.w / 2 - cardW / 2));
    cy = below ? rect.y + rect.h + pad + 48 : rect.y - pad - 48 - ch;
    cy = Math.max(12, Math.min(vh - ch - 8, cy));
    arrowX = rect.x + rect.w / 2;
  }

  return (
    <div className="tour-ov" onClick={(e) => e.stopPropagation()}>
      {rect && (
        <>
          <div
            className="tour-hole"
            style={{ left: rect.x - pad, top: rect.y - pad, width: rect.w + pad * 2, height: rect.h + pad * 2 }}
          />
          <svg
            className={`tour-arrow ${below ? "up" : "down"}`}
            style={{ left: arrowX - 14, top: below ? rect.y + rect.h + pad + 4 : rect.y - pad - 40 }}
            width="28"
            height="36"
            viewBox="0 0 28 36"
            aria-hidden
          >
            <path d={below ? "M14 34V6M4 15l10-11 10 11" : "M14 2v28M4 21l10 11 10-11"} fill="none" stroke="#dd6b1f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div ref={cardRef} className="tour-card" key={i} dir={he ? "rtl" : "ltr"} style={{ left: cx, top: cy, width: cardW }}>
            <h3 className="serif">{title}</h3>
            <p>{text}</p>
            <Demo kind={step.demo} lang={lang} />
            <div className="tour-foot">
              <button type="button" className="tour-skip" onClick={stop}>
                {t.skip}
              </button>
              <button type="button" className="tour-back" onClick={prev} disabled={i === 0} aria-label={t.back}>
                {he ? "→" : "←"}
              </button>
              <span className="tour-dots" aria-hidden>
                {STEPS.map((_, k) => (
                  <i key={k} className={k === i ? "on" : k < i ? "past" : ""} />
                ))}
              </span>
              <button type="button" className="tour-btn" onClick={next}>
                {i + 1 === STEPS.length ? t.done : t.next} {he ? "←" : "→"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
