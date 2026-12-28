"use client";

/**
 * Dictée des courses avec la reconnaissance vocale du navigateur (pas d'IA de notre côté).
 * Une seule langue à la fois : le bouton FR / עב bascule en cours de route, ce qui a été dit reste.
 */
import { useEffect, useRef, useState } from "react";
import { extractProducts } from "@/lib/phrase";

type Result = { isFinal: boolean; 0: { transcript: string } };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type Lang = "fr" | "he";

// « c'est bon » (ou « זהו ») en fin de phrase : on ajoute tout et on arrête
const STOP_WORDS = /(?:(?<![\p{L}])c['’]?\s?est bon|(?<![\p{L}])ו?(?:זהו|זה הכל|סיימתי))[\s.!]*$/iu;

const getRecognition = (): (new () => Rec) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** Certains Android répètent la phrase en l'allongeant : on ne garde que la version la plus longue. */
function phrases(results: ArrayLike<Result>): string[] {
  const out: string[] = [];
  for (const r of Array.from(results)) {
    const t = r[0].transcript.trim();
    if (!t) continue;
    const last = out[out.length - 1];
    if (last && t.toLowerCase().startsWith(last.toLowerCase())) out[out.length - 1] = t;
    else out.push(t);
  }
  return out;
}

const T = {
  fr: {
    start: "Dicter mes courses",
    listening: "Je vous écoute…",
    resume: "Micro en pause, reprendre",
    add: (n: number) => (n > 1 ? `Ajouter les ${n} articles` : n === 1 ? "Ajouter l'article" : "Terminé"),
    cancel: "Annuler",
    remove: "Retirer",
    unknown: "Pas reconnu (touchez pour ajouter) :",
    stopWord: "Dites « c'est bon » pour ajouter et arrêter.",
    hint: "Parlez normalement, par exemple : « il me faudrait 10 boîtes de thon et des poivrons, rouges c'est mieux ».",
    denied: "Le micro n'est pas autorisé. Autorisez-le dans les réglages du téléphone, ou utilisez le micro du clavier dans la case ci-dessus.",
    unsupported: "La dictée n'est pas disponible ici. Touchez la case ci-dessus puis le micro de votre clavier : les articles seront séparés de la même façon.",
    network: "La reconnaissance vocale ne répond pas. Vérifiez la connexion internet.",
  },
  he: {
    start: "הכתבת רשימת הקניות",
    listening: "מקשיבים לכם…",
    resume: "המיקרופון בהשהיה, להמשיך",
    add: (n: number) => (n > 1 ? `הוספת ${n} פריטים` : n === 1 ? "הוספת הפריט" : "סיום"),
    cancel: "ביטול",
    remove: "הסרה",
    unknown: "לא זוהה (געו כדי להוסיף):",
    stopWord: "אמרו „זהו” כדי להוסיף ולסיים.",
    hint: "דברו כרגיל, למשל: „אני צריך 10 קופסאות טונה ופלפלים אדומים”.",
    denied: "אין הרשאה למיקרופון. אשרו אותה בהגדרות הטלפון, או השתמשו במיקרופון של המקלדת בתיבה למעלה.",
    unsupported: "ההכתבה לא זמינה כאן. געו בתיבה למעלה ואז במיקרופון של המקלדת: הפריטים יופרדו באותה דרך.",
    network: "זיהוי הדיבור לא מגיב. בדקו את החיבור לאינטרנט.",
  },
};

export default function Dictation({ lang, onAdd }: { lang: Lang; onAdd: (parts: string[]) => void }) {
  const t = T[lang];
  const [on, setOn] = useState(false);
  const [voice, setVoice] = useState<Lang>(lang);
  const [done, setDone] = useState<string[]>([]); // phrases des écoutes précédentes
  const [live, setLive] = useState<string[]>([]); // phrases de l'écoute en cours
  const [removed, setRemoved] = useState<string[]>([]);
  const [kept, setKept] = useState<string[]>([]); // mots non reconnus qu'on garde quand même
  const [left, setLeft] = useState<string[]>([]); // non reconnus restés après « c'est bon »
  const [error, setError] = useState("");
  const [paused, setPaused] = useState(false);

  const rec = useRef<Rec | null>(null);
  const liveRef = useRef<string[]>([]);
  const wanted = useRef(false);
  const failures = useRef(0);
  const heardOnce = useRef(false);

  // tout ce qui a été dit dans une même langue est relu d'un bloc : une précision peut suivre une pause
  const heard = extractProducts([...done, ...live].join(", "));
  const keys = [
    ...heard.items.map((text, i) => ({ key: `${i}.${text.split(" ")[0]}`, text })),
    ...kept.map((text) => ({ key: `+${text}`, text })),
  ];
  const items = keys.filter((k) => !removed.includes(k.key));
  const unknown = [...new Set(heard.unknown)].filter((u) => !kept.includes(u));

  /** Met de côté ce qui a été entendu et coupe l'écoute en cours. */
  const drop = () => {
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    }
    const heard = liveRef.current;
    liveRef.current = [];
    setLive([]);
    if (heard.length) setDone((d) => [...d, ...heard]);
  };

  const listen = (l: Lang) => {
    const SR = getRecognition();
    if (!SR) return setError(t.unsupported);
    const r = new SR();
    rec.current = r;
    r.lang = l === "he" ? "he-IL" : "fr-FR";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      failures.current = 0;
      heardOnce.current = true;
      liveRef.current = phrases(e.results);
      setLive(liveRef.current);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      wanted.current = false;
      // iPhone : une relance automatique peut être refusée, un toucher suffit alors pour reprendre
      if (heardOnce.current && e.error !== "network") return;
      setError(e.error === "network" ? t.network : t.denied);
    };
    // le téléphone coupe l'écoute après un silence : on relance tant qu'on n'a pas touché le bouton
    r.onend = () => {
      drop();
      if (wanted.current && ++failures.current < 5) listen(l);
      else setPaused(true);
    };
    setPaused(false);
    try {
      r.start();
    } catch {
      wanted.current = false;
      setPaused(true);
      if (!heardOnce.current) setError(t.unsupported);
    }
  };

  const resume = () => {
    setError("");
    wanted.current = true;
    failures.current = 0;
    listen(voice);
  };

  const reset = () => {
    wanted.current = false;
    drop();
    setDone([]);
    setRemoved([]);
    setKept([]);
    setOn(false);
  };

  const start = () => {
    setError("");
    setLeft([]);
    if (!getRecognition()) return setError(t.unsupported);
    wanted.current = true;
    failures.current = 0;
    heardOnce.current = false;
    setVoice(lang);
    setOn(true);
    listen(lang);
  };

  const switchTo = (l: Lang) => {
    if (l === voice) return;
    drop();
    setVoice(l);
    setError("");
    wanted.current = true;
    failures.current = 0;
    listen(l);
  };

  const finish = () => {
    if (items.length) onAdd(items.map((i) => i.text));
    reset();
  };

  // petite attente : « c'est bon » peut être le début de « c'est bon marché »
  const said = [...done, ...live].join(", ");
  useEffect(() => {
    if (!on || !STOP_WORDS.test(said)) return;
    const timer = setTimeout(() => {
      setLeft(unknown);
      finish();
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, said, removed, kept]);

  useEffect(
    () => () => {
      wanted.current = false;
      const r = rec.current;
      if (!r) return;
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    },
    [],
  );

  return (
    <div className="sl-dict">
      {!on ? (
        <button type="button" className="pbtn sl-dict-start" onClick={start}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
          {t.start}
        </button>
      ) : (
        <div className="sl-dict-panel">
          <div className="sl-dict-head">
            {paused ? (
              <button type="button" className="sl-dict-state paused" onClick={resume}>
                <i />
                {t.resume}
              </button>
            ) : (
              <span className="sl-dict-state" role="status">
                <i />
                {t.listening}
              </span>
            )}
            <span className="sl-dict-lang">
              {(["fr", "he"] as const).map((l) => (
                <button key={l} type="button" aria-pressed={voice === l} onClick={() => switchTo(l)}>
                  {l === "fr" ? "FR" : "עב"}
                </button>
              ))}
            </span>
          </div>
          {items.length === 0 ? (
            <p className="sl-dict-hint">{t.hint}</p>
          ) : (
            <ul>
              {items.map((i) => (
                <li key={i.key}>
                  <span dir="auto">{i.text}</span>
                  <button type="button" aria-label={`${t.remove} ${i.text}`} onClick={() => setRemoved((r) => [...r, i.key])}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {unknown.length > 0 && (
            <div className="sl-dict-unknown">
              <span>{t.unknown}</span>
              {unknown.map((u) => (
                <button key={u} type="button" dir="auto" onClick={() => setKept((k) => [...k, u])}>
                  + {u}
                </button>
              ))}
            </div>
          )}
          <p className="sl-dict-tip">{t.stopWord}</p>
          <div className="sl-dict-actions">
            <button type="button" className="pbtn" onClick={reset}>
              {t.cancel}
            </button>
            <button type="button" className="pbtn primary" onClick={finish}>
              {t.add(items.length)}
            </button>
          </div>
        </div>
      )}
      {!on && left.length > 0 && (
        <div className="sl-dict-unknown after">
          <span>{t.unknown}</span>
          {left.map((u) => (
            <button
              key={u}
              type="button"
              dir="auto"
              onClick={() => {
                onAdd([u]);
                setLeft((l) => l.filter((x) => x !== u));
              }}
            >
              + {u}
            </button>
          ))}
        </div>
      )}
      {error && <p className="sl-copied">{error}</p>}
    </div>
  );
}
