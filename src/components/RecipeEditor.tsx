"use client";

import { createPortal } from "react-dom";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { saveRecipe, type Intent, type SaveInput } from "@/app/ajouter/actions";
import { approveWithEdits, saveHebrew } from "@/app/admin/actions";
import LeaveGuard from "./LeaveGuard";
import { discardDraft } from "@/app/ajouter/actions";
import RecipePreview from "./RecipePreview";
import { missingForPublish } from "@/lib/recipeRules";
import { frSig, outAsIn, polishIn, type PolishOut } from "@/lib/aiPolish";
import type { EditorInitial } from "@/lib/editorInitial";
import { uploadPhoto } from "@/lib/photoUpload";
import ImageCrop from "@/components/ImageCrop";
import PhotoWeight from "./PhotoWeight";

export type EditorLabels = {
  photo: string;
  photoChange: string;
  photoRemove: string;
  title: string;
  titlePh: string;
  desc: string;
  descPh: string;
  info: string;
  prep: string;
  cook: string;
  rest: string;
  min: string;
  hour: string;
  servings: string;
  servingsPh: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  category: string;
  ingredients: string;
  ingPh: string;
  addIng: string;
  steps: string;
  stepPh: string;
  addStep: string;
  addSection: string;
  sectionPh: string;
  removeSection: string;
  stepPhoto: string;
  reorder: string;
  timeTitle: string;
  classTitle: string;
  holidaysLbl: string;
  originLbl: string;
  chooseMany: string;
  holidays: { value: string; label: string }[];
  origins: { value: string; label: string }[];
  isHe: boolean;
  linkBtn: string;
  linkPhrase: string;
  linkPh: string;
  linkNone: string;
  linkRemove: string;
  linkExt: string;
  linkExtUrl: string;
  linkExtLabel: string;
  linkExtOk: string;
  tip: string;
  tipOpt: string;
  tipPh: string;
  remove: string;
  needLogin: string;
  loginCta: string;
  needTitle: string;
  failed: string;
  savedDb: string;
  viewIt: string;
  busy: string;
  ingNote: string;
  ingNotePh: string;
  stepNote: string;
  stepNotePh: string;
  kosherWarn: string;
  saveTitle: string;
  infoMember: string;
  infoAdmin: string;
  draft: string;
  saved: string;
  publishMine: string;
  publishedMine: string;
  publishAll: string;
  publishedAll: string;
  toModeration: string;
  sentModeration: string;
  stTitle: string;
  stDraft: string;
  stPrivate: string;
  stPending: string;
  stPublished: string;
  stSave: string;
  stSaved: string;
  roleLabel: string;
  roleMember: string;
  roleAdmin: string;
  categories: { value: string; label: string }[];
};

type RLink = { slug: string; title: string; title_he?: string | null; url?: string };
type Row = { id: number; text: string; note?: string | null; photo?: string | null; link?: RLink | null };
/** Zone de texte qui grandit avec son contenu (pas de barre de défilement interne, taille exacte du texte). */
function AutoArea({ value, onChange, ...rest }: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fit = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  };
  useLayoutEffect(fit, [value]);
  useEffect(() => {
    // la largeur change (rotation du téléphone, fenêtre) : le texte passe à la ligne autrement
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return <textarea ref={ref} rows={1} style={{ overflow: "hidden", resize: "none" }} {...rest} value={value} onChange={(e) => onChange(e.target.value)} />;
}

type IndexItem = { slug: string; fr: string; he: string | null };
const norm = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
type Group = { id: number; name: string; rows: Row[] };
type Time = { h: string; m: string };
type Role = "member" | "admin";
type Pub = null | "mine" | "all" | "mod";

const DRAFT_KEY = "hk_recipe_draft_v2";
const HE_MSG = "Publication impossible sans version hébreu à jour : lancez « Corriger, traduire et calculer » (carte ci-dessus), appliquez, puis publiez.";
const numOnly = (s: string) => s.replace(/[^\d]/g, "");

/** Déplace l'élément `from` à la place de l'élément `to`. */
function reorderBy<T extends { id: number }>(arr: T[], from: number, to: number): T[] {
  const i = arr.findIndex((x) => x.id === from);
  const j = arr.findIndex((x) => x.id === to);
  if (i < 0 || j < 0 || i === j) return arr;
  const c = [...arr];
  const [m] = c.splice(i, 1);
  c.splice(j, 0, m);
  return c;
}

/** Défini HORS du composant : sinon il est recréé à chaque frappe et le champ perd le focus. */
function TimeField({
  label,
  val,
  set,
  min,
  hour,
}: {
  label: string;
  val: Time;
  set: (v: Time) => void;
  min: string;
  hour: string;
}) {
  return (
    <div className="fld">
      <span>{label}</span>
      <span className="ed-time">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="0"
          aria-label={`${label} ${hour}`}
          value={val.h}
          onChange={(e) => set({ ...val, h: numOnly(e.target.value) })}
        />
        <em>{hour}</em>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="0"
          aria-label={`${label} ${min}`}
          value={val.m}
          onChange={(e) => set({ ...val, m: numOnly(e.target.value) })}
        />
        <em>{min}</em>
      </span>
    </div>
  );
}

type Opt = { value: string; label: string };

/** Menu déroulant à choix multiples (autant d'options que l'on veut). Défini hors du composant principal. */
function MultiSelect({
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  options: Opt[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const nameOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  return (
    <div className="fld ed-ms" ref={ref}>
      <span>{label}</span>
      <button
        type="button"
        className={open ? "ed-msbtn open" : "ed-msbtn"}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {value.length === 0 ? (
          <em className="ph">{placeholder}</em>
        ) : (
          <span className="ed-chips">
            {value.map((v) => (
              <i key={v}>{nameOf(v)}</i>
            ))}
          </span>
        )}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="ed-mspanel" role="listbox" aria-multiselectable="true">
          {options.map((o) => (
            <li key={o.value}>
              <label>
                <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
                <span className="cb" aria-hidden="true" />
                <span>{o.label}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const GRIP = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="9" cy="6" r="1.7" />
    <circle cx="15" cy="6" r="1.7" />
    <circle cx="9" cy="12" r="1.7" />
    <circle cx="15" cy="12" r="1.7" />
    <circle cx="9" cy="18" r="1.7" />
    <circle cx="15" cy="18" r="1.7" />
  </svg>
);
const CROSS = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);

const CHECK = (
  <svg className="ed-check" viewBox="0 0 52 52" aria-hidden="true">
    <circle className="ed-check-c" cx="26" cy="26" r="23" fill="none" />
    <path className="ed-check-p" fill="none" d="M15 27l8 8 15-17" />
  </svg>
);

/** Éditeur de recette (interface active ; l'enregistrement en base arrive avec la connexion). */
export type EditorAccount = { id: string; admin: boolean } | null;

export default function RecipeEditor({
  labels: L,
  account = null,
  initial = null,
  moderation = null,
  quickEdit = false,
  statusEdit = null,
}: {
  labels: EditorLabels;
  account?: EditorAccount;
  /** Modération : valeurs de départ = la recette proposée. */
  initial?: EditorInitial | null;
  moderation?: { recipeId: string; authorName: string } | null;
  quickEdit?: boolean;
  /** « Mes recettes » : modifier une de ses recettes et choisir son statut. */
  statusEdit?: { current: string } | null;
}) {
  const files = useRef(new Map<string, File>()); // blob: -> fichier choisi
  const uploaded = useRef(new Map<string, string>()); // blob: -> URL publique (évite de renvoyer 2 fois)
  const recipeId = useRef<string | null>(initial?.id ?? null);
  const [modMsg, setModMsg] = useState("");
  const [modDone, setModDone] = useState<{ slug: string; mail: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(initial ? 5000 : 10);
  const [photo, setPhoto] = useState<string | null>(initial?.photo ?? null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [desc, setDesc] = useState(initial?.desc ?? "");
  const [aliases, setAliases] = useState(initial?.aliases ?? "");
  const [prep, setPrep] = useState<Time>(initial?.prep ?? { h: "", m: "" });
  const [cook, setCook] = useState<Time>(initial?.cook ?? { h: "", m: "" });
  const [rest, setRest] = useState<Time>(initial?.rest ?? { h: "", m: "" });
  const [servings, setServings] = useState(initial?.servings ?? "");
  const [difficulty, setDifficulty] = useState<string>(initial?.difficulty ?? "");
  const [fetes, setFetes] = useState<string[]>(initial?.fetes ?? []);
  const [origins, setOrigins] = useState<string[]>(initial?.origins ?? []);
  const [categories, setCategories] = useState<string[]>(initial?.categories ?? []);
  const [ings, setIngs] = useState<Group[]>(
    initial?.ings ?? [{ id: 1, name: "", rows: [{ id: 2, text: "" }, { id: 3, text: "" }, { id: 4, text: "" }] }],
  );
  const [steps, setSteps] = useState<Group[]>(
    initial?.steps ?? [{ id: 5, name: "", rows: [{ id: 6, text: "" }, { id: 7, text: "" }] }],
  );
  const [tip, setTip] = useState(initial?.tip ?? "");
  const [flash, setFlash] = useState("");
  // « Corriger, traduire et calculer » : résultat valable tant que le français n'a pas changé depuis
  const [ai, setAi] = useState<{ out: PolishOut; sig: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMsg, setAiMsg] = useState("");
  const [pendingPreview, setPendingPreview] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);
  const lastSlug = useRef<string | null>(null);
  const [previewNonce, setPreviewNonce] = useState(0);
  // ---- IA : écrire la recette à partir d'une photo (nouvelle recette, admin)
  const [imp, setImp] = useState<"closed" | "form" | "ask" | "reading" | "polish">("closed");
  const [impFile, setImpFile] = useState<File | null>(null);
  const [crop, setCrop] = useState<File | null>(null);
  const [impUrl, setImpUrl] = useState<string | null>(null);
  const [impNotes, setImpNotes] = useState("");
  const [impMsg, setImpMsg] = useState("");
  const [impMode, setImpMode] = useState<"photo" | "voice">("photo");
  const [impText, setImpText] = useState(""); // recette dictée
  const [impQ, setImpQ] = useState<{ qs: string[]; i: number; answers: { q: string; a: string }[]; cur: string } | null>(null);
  const [pendingRun, setPendingRun] = useState(false);
  // dictée vocale des directives (Web Speech API : Chrome, Edge, Safari)
  type Rec = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((ev: { error: string }) => void) | null; start: () => void; stop: () => void };
  const recRef = useRef<Rec | null>(null);
  const [listening, setListening] = useState(false);
  const stopMic = () => {
    try {
      recRef.current?.stop();
    } catch {}
    setListening(false);
  };
  const toggleMic = (cur: string = impNotes, put: (v: string) => void = setImpNotes) => {
    if (listening) {
      stopMic();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setImpMsg("La dictée vocale n'est pas disponible sur ce navigateur. Écrivez vos directives, ou utilisez le micro du clavier de votre téléphone.");
      return;
    }
    setImpMsg("");
    const r = new SR();
    r.lang = "fr-FR";
    r.interimResults = true;
    r.continuous = true;
    const base = cur.trim();
    r.onresult = (ev) => {
      let t = "";
      for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
      put(((base ? base + " " : "") + t.trim()).slice(0, 6000));
    };
    r.onend = () => setListening(false);
    r.onerror = (ev) => {
      setListening(false);
      // sans message, un micro refusé donne l'impression que le bouton ne fait rien
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") setImpMsg("Le micro n'est pas autorisé. Autorisez-le dans les réglages, ou utilisez le micro du clavier.");
      else if (ev.error !== "aborted" && ev.error !== "no-speech") setImpMsg("La dictée ne répond pas. Écrivez, ou utilisez le micro du clavier.");
    };
    recRef.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setListening(false);
      setImpMsg("La dictée ne répond pas. Écrivez, ou utilisez le micro du clavier.");
    }
  };
  // assistant « il manque … » : une question à la fois, dans une fenêtre, sans quitter l'écran
  type WStep = "title" | "servings" | "difficulty" | "time" | "categories" | "photo";
  const [wiz, setWiz] = useState<{ steps: WStep[]; i: number } | null>(null);
  const photoAsked = useRef(false);
  const reuseHe = useRef(false); // modification sans IA : les blocs modifiés gardent leur ancien hébreu
  const lastHeOk = useRef(true);
  const curIn = () =>
    polishIn({ title, desc, tip, servings: parseInt(servings, 10) || null, ings: ings.map((g) => ({ name: g.name, rows: g.rows })), steps: steps.map((g) => ({ name: g.name, rows: g.rows })) });
  const aiReady = !!ai && ai.sig === frSig(curIn());
  // modification d'une recette en ligne : texte (et portions) inchangés → rien à corriger ni à retraduire
  const baseSig = useRef<string | null>(null);
  if (baseSig.current === null) baseSig.current = frSig(curIn()) + "|" + servings;
  const editing = quickEdit && !!initial;
  const textUnchanged = editing && frSig(curIn()) + "|" + servings === baseSig.current;
  const applyAi = (out: PolishOut) => {
    const sv = parseInt(servings, 10) || null;
    // le texte corrigé remplace celui de l'éditeur, ligne par ligne (les lignes vides sont ignorées, comme à l'enregistrement)
    const merge = (gs: Group[], og: { name: string; rows: { text: string; note: string }[] }[]): Group[] => {
      let gi = 0;
      return gs.map((g) => {
        if (!g.rows.some((r) => r.text.trim())) return g;
        const o = og[gi++];
        let ri = 0;
        return {
          ...g,
          name: o.name,
          rows: g.rows.map((r) => {
            if (!r.text.trim()) return r;
            const x = o.rows[ri++];
            return { ...r, text: x.text, note: x.note };
          }),
        };
      });
    };
    setTitle(out.title);
    setDesc(out.desc);
    setTip(out.tip);
    setIngs((g) => merge(g, out.ings));
    setSteps((g) => merge(g, out.steps));
    setAi({ out, sig: frSig(outAsIn(out, sv)) });
  };
  const [dragId, setDragId] = useState<number | null>(null);
  const [over, setOver] = useState<{ id: number; after: boolean } | null>(null);
  const [role, setRole] = useState<Role>(account?.admin ? "admin" : "member");
  const [pub, setPub] = useState<Pub>(null);
  const [stChoice, setStChoice] = useState<Intent>(
    statusEdit?.current === "published" ? "all" : statusEdit?.current === "pending" ? "mod" : statusEdit?.current === "private" ? "mine" : "draft",
  );
  const [stDone, setStDone] = useState(false);
  const [focusId, setFocusId] = useState<number | null>(null);
  const [linkOpen, setLinkOpen] = useState<number | null>(null);
  const [linkQ, setLinkQ] = useState("");
  const [extUrl, setExtUrl] = useState("");
  const [extLabel, setExtLabel] = useState("");
  const [index, setIndex] = useState<IndexItem[] | null>(null);

  // ---- Annuler / rétablir (flèches flottantes) : instantanés du contenu, pris 0,5 s après la dernière frappe
  type Snap = {
    photo: string | null; title: string; desc: string; prep: Time; cook: Time; rest: Time; servings: string;
    difficulty: string; fetes: string[]; origins: string[]; categories: string[]; ings: Group[]; steps: Group[]; tip: string; aliases: string;
  };
  const snap: Snap = { photo, title, desc, prep, cook, rest, servings, difficulty, fetes, origins, categories, ings, steps, tip, aliases };
  const snapRef = useRef(snap);
  const baseSnap = useRef<Snap | null>(null);
  if (baseSnap.current === null) baseSnap.current = snap;
  const baseline = useRef<string | null>(null);
  if (baseline.current === null) baseline.current = JSON.stringify(snap);
  const heKey = () => `hk_he_draft_${recipeId.current ?? ""}`;
  const isDirty = () => {
    if (JSON.stringify(snapRef.current) !== baseline.current) return true;
    try {
      return !!recipeId.current && !!localStorage.getItem(heKey());
    } catch {
      return false;
    }
  };
  snapRef.current = snap;
  const hist = useRef<{ past: Snap[]; future: Snap[]; last: Snap | null; skip: boolean }>({ past: [], future: [], last: null, skip: false });
  const [, bumpHist] = useState(0);
  const commitPending = () => {
    const h = hist.current;
    const cur = snapRef.current;
    if (h.last && JSON.stringify(h.last) !== JSON.stringify(cur)) {
      h.past.push(h.last);
      if (h.past.length > 100) h.past.shift();
      h.future = [];
    }
    h.last = cur;
  };
  useEffect(() => {
    const t = window.setTimeout(() => {
      const h = hist.current;
      if (h.skip) {
        h.skip = false;
        h.last = snapRef.current;
      } else {
        commitPending();
      }
      bumpHist((n) => n + 1);
    }, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, title, desc, prep, cook, rest, servings, difficulty, fetes, origins, categories, ings, steps, tip, aliases]);
  // Le bloc annuler / rétablir disparaît quand le clavier est ouvert
  const [kb, setKb] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const vv = window.visualViewport;
    const check = () => {
      const a = document.activeElement as HTMLElement | null;
      const typing = !!a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && !["checkbox", "radio", "button", "file", "submit"].includes((a as HTMLInputElement).type)) || a.isContentEditable);
      // caché seulement si on tape ET que le clavier réduit vraiment l'écran (un champ resté actif après fermeture du clavier ne cache plus rien)
      const open = vv ? window.innerHeight - vv.height > 150 : true;
      setKb(typing && open && window.matchMedia("(pointer: coarse)").matches);
    };
    window.addEventListener("focusin", check);
    window.addEventListener("focusout", () => setTimeout(check, 50));
    vv?.addEventListener("resize", check);
    return () => {
      window.removeEventListener("focusin", check);
      vv?.removeEventListener("resize", check);
    };
  }, []);
  const applySnap = (x: Snap) => {
    hist.current.skip = true;
    setPhoto(x.photo); setTitle(x.title); setDesc(x.desc); setPrep(x.prep); setCook(x.cook); setRest(x.rest);
    setServings(x.servings); setDifficulty(x.difficulty); setFetes(x.fetes); setOrigins(x.origins);
    setCategories(x.categories); setIngs(x.ings); setSteps(x.steps); setTip(x.tip); setAliases(x.aliases);
  };
  const undo = () => {
    commitPending();
    const h = hist.current;
    const prev = h.past.pop();
    if (!prev) return;
    h.future.push(snapRef.current);
    h.last = prev;
    applySnap(prev);
    bumpHist((n) => n + 1);
  };
  const redo = () => {
    const h = hist.current;
    const next = h.future.pop();
    if (!next) return;
    h.past.push(snapRef.current);
    h.last = next;
    applySnap(next);
    bumpHist((n) => n + 1);
  };

  type SetG = React.Dispatch<React.SetStateAction<Group[]>>;
  const newId = () => nextId.current++;

  // ---- lien vers une autre recette (index chargé à la première ouverture)
  const openLink = (id: number) => {
    setLinkOpen((cur) => (cur === id ? null : id));
    setLinkQ("");
    if (index === null) {
      fetch("/api/search-index")
        .then((r) => r.json())
        .then((d: IndexItem[]) => setIndex(d))
        .catch(() => setIndex([]));
    }
  };
  const suggestions = (() => {
    const q = norm(linkQ.trim());
    if (!index || !q) return [];
    return index
      .map((it) => ({ slug: it.slug, fr: it.fr, he: it.he, title: (L.isHe && it.he ? it.he : it.fr) || it.fr }))
      .filter((it) => norm(it.fr).includes(q) || (it.he ? norm(it.he).includes(q) : false))
      .slice(0, 6);
  })();

  // Entrée : passe à la case suivante ; s'il n'y en a plus, crée une nouvelle case.
  // (Étapes : Maj+Entrée = retour à la ligne.)
  useEffect(() => {
    if (focusId === null) return;
    document.querySelector<HTMLElement>(`[data-rid="${focusId}"]`)?.focus();
    setFocusId(null);
  }, [focusId, ings, steps]);
  const onRowEnter = (
    e: React.KeyboardEvent<HTMLElement>,
    kind: "ing" | "step",
    set: React.Dispatch<React.SetStateAction<Group[]>>,
    groups: Group[],
  ) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    if (kind === "step" && e.shiftKey) return;
    e.preventDefault();
    const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-nav="${kind}"]`));
    const i = all.indexOf(e.currentTarget);
    if (i >= 0 && i < all.length - 1) {
      all[i + 1].focus();
      return;
    }
    const last = groups[groups.length - 1];
    const id = nextId.current++;
    set((g) => g.map((x) => (x.id === last.id ? { ...x, rows: [...x.rows, { id, text: "" }] } : x)));
    setFocusId(id);
  };

  // ---- photo principale
  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = ""; // permet de rechoisir la même photo
    setCrop(f);
  };
  const useCropped = (f: File) => {
    setCrop(null);
    if (photo) URL.revokeObjectURL(photo);
    const u = URL.createObjectURL(f);
    files.current.set(u, f);
    setPhoto(u);
  };

  // ---- lignes / sections
  const addRow = (set: SetG, gid: number) =>
    set((g) => g.map((x) => (x.id === gid ? { ...x, rows: [...x.rows, { id: newId(), text: "" }] } : x)));
  const delRow = (set: SetG, gid: number, id: number) =>
    set((g) =>
      g.map((x) =>
        x.id === gid && x.rows.length > 1 ? { ...x, rows: x.rows.filter((r) => r.id !== id) } : x,
      ),
    );
  const editRow = (set: SetG, gid: number, id: number, patch: Partial<Row>) =>
    set((g) =>
      g.map((x) =>
        x.id === gid ? { ...x, rows: x.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) } : x,
      ),
    );
  const addGroup = (set: SetG) =>
    set((g) => [...g, { id: newId(), name: "", rows: [{ id: newId(), text: "" }] }]);
  const delGroup = (set: SetG, gid: number) =>
    set((g) => (g.length > 1 ? g.filter((x) => x.id !== gid) : g));
  const nameGroup = (set: SetG, gid: number, name: string) =>
    set((g) => g.map((x) => (x.id === gid ? { ...x, name } : x)));
  const pickStepPhoto = (gid: number, id: number, f?: File) => {
    if (f) {
      const u = URL.createObjectURL(f);
      files.current.set(u, f);
      editRow(setSteps, gid, id, { photo: u });
    }
  };

  // ---- glisser-déposer (souris + tactile) via une poignée.
  // L'élément suit le doigt par translation (le DOM ne bouge pas pendant le geste, sinon le
  // navigateur tactile annule le glissement) ; l'ordre n'est changé qu'au relâchement.
  const startDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: string,
    id: number,
    commit: (from: number, to: number, after: boolean) => void,
  ) => {
    e.preventDefault();
    const handle = e.currentTarget;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {}
    const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-dk="${key}"]`));
    const from = els.findIndex((el) => Number(el.dataset.did) === id);
    if (from < 0) return;
    const el = els[from];
    const sy0 = window.scrollY;
    const tops = els.map((x) => {
      const r = x.getBoundingClientRect();
      return { t: r.top + sy0, b: r.bottom + sy0 };
    });
    const startPageY = e.clientY + sy0;
    let clientY = e.clientY;
    let overIdx = from;
    setDragId(id);
    setOver(null);

    const update = () => {
      const pageY = clientY + window.scrollY;
      el.style.transform = `translateY(${pageY - startPageY}px)`;
      let idx = tops.findIndex((r) => pageY >= r.t && pageY <= r.b);
      if (idx < 0) idx = pageY < tops[0].t ? 0 : tops.length - 1;
      if (idx !== overIdx) {
        overIdx = idx;
        setOver(idx === from ? null : { id: Number(els[idx].dataset.did), after: idx > from });
      }
    };
    const onMove = (ev: PointerEvent) => {
      clientY = ev.clientY;
      update();
    };
    // défilement automatique près des bords, même doigt immobile
    const timer = window.setInterval(() => {
      if (clientY < 100) window.scrollBy(0, -10);
      else if (clientY > window.innerHeight - 100) window.scrollBy(0, 10);
      else return;
      update();
    }, 16);
    const end = () => {
      window.clearInterval(timer);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      el.style.transform = "";
      setDragId(null);
      setOver(null);
      if (overIdx !== from) commit(id, Number(els[overIdx].dataset.did), overIdx > from);
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };
  // Déplace une ligne vers une autre place, y compris dans une AUTRE section.
  const moveRow = (set: SetG) => (from: number, to: number, after: boolean) =>
    set((groups) => {
      const sg = groups.find((g) => g.rows.some((r) => r.id === from));
      const tg = groups.find((g) => g.rows.some((r) => r.id === to));
      if (!sg || !tg) return groups;
      const row = sg.rows.find((r) => r.id === from)!;
      if (sg.id === tg.id) return groups.map((g) => (g.id === sg.id ? { ...g, rows: reorderBy(g.rows, from, to) } : g));
      return groups.map((g) => {
        if (g.id === sg.id) {
          const rows = g.rows.filter((r) => r.id !== from);
          return { ...g, rows: rows.length ? rows : [{ id: newId(), text: "" }] }; // une section n'est jamais vide
        }
        if (g.id === tg.id) {
          const rows = [...g.rows];
          rows.splice(rows.findIndex((r) => r.id === to) + (after ? 1 : 0), 0, row);
          return { ...g, rows };
        }
        return g;
      });
    });
  const moveGroup = (set: SetG) => (from: number, to: number) => set((g) => reorderBy(g, from, to));

  // ---- enregistrement réel (compte connecté)
  const toMin = (t: Time) => (parseInt(t.h || "0", 10) || 0) * 60 + (parseInt(t.m || "0", 10) || 0);
  const submit = async (intent: Intent, mode?: "preview"): Promise<boolean> => {
    if (!account) {
      setNeedLogin(true);
      return false;
    }
    if (!title.trim()) {
      say(L.needTitle);
      return false;
    }
    if (intent === "mod" && !photo) {
      say("Une photo est obligatoire pour proposer la recette au site. Ajoutez-en une, ou enregistrez la recette pour vous seulement.");
      document.querySelector(".ed-photo")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    setBusy(true);
    try {
      const up = async (u: string | null | undefined) => {
        if (!u) return null;
        const f = files.current.get(u);
        if (!f) return u; // déjà une URL publique
        const done = uploaded.current.get(u);
        if (done) return done;
        const url = await uploadPhoto(f, account.id);
        uploaded.current.set(u, url);
        return url;
      };
      const cover = await up(photo);
      const stepsOut = [];
      for (const g of steps) {
        const rows = [];
        for (const r of g.rows) rows.push({ text: r.text, note: r.note ?? "", photo: await up(r.photo), link: r.link ?? null });
        stepsOut.push({ name: g.name, rows });
      }
      const input: SaveInput = {
        id: recipeId.current,
        intent,
        title,
        desc,
        aliases,
        prepMin: toMin(prep),
        cookMin: toMin(cook),
        restMin: toMin(rest),
        servings: parseInt(servings, 10) || null,
        difficulty: difficulty as "easy" | "medium" | "hard",
        categories,
        fetes,
        origins,
        tip,
        cover,
        ings: ings.map((g) => ({ name: g.name, rows: g.rows.map((r) => ({ text: r.text, note: r.note ?? "" })) })),
        steps: stepsOut,
        ai: aiReady ? ai!.out : null,
        keepHe: reuseHe.current && !aiReady,
      };
      if (mode === "preview") {
        // aperçu : version en cours d'écriture gardée à part (une nouvelle recette est créée en brouillon)
        const rp = await saveRecipe(input, true, "preview");
        if (!rp.ok) {
          setAiMsg(rp.error === "preview" ? "Aperçu indisponible : le SQL 0024 n'a pas encore été lancé dans Supabase." : "L'aperçu n'a pas pu être préparé, réessayez.");
          return false;
        }
        recipeId.current = rp.id;
        lastHeOk.current = rp.heOk ?? true;
        setSavedSlug(rp.slug);
        setPreviewSlug(rp.slug);
        setPreviewNonce(Date.now());
        return true;
      }
      if (moderation && intent === "draft") {
        const r0 = await saveRecipe({ ...input, id: moderation.recipeId, intent: "draft" }, true);
        if (!r0.ok) {
          say("Enregistrement impossible, réessayez.");
          return false;
        }
        baseline.current = JSON.stringify(snapRef.current);
        return true;
      }
      if (moderation) {
        // modération : enregistre les corrections, publie, et prévient l'auteur
        const r = await approveWithEdits({ ...input, intent: "all" }, moderation.recipeId, modMsg);
        if (!r.ok) {
          say(r.error === "hebrew" ? HE_MSG : "Enregistrement impossible, réessayez.");
          if (r.error === "hebrew") document.getElementById("ed-ai")?.scrollIntoView({ behavior: "smooth", block: "center" });
          return false;
        }
        lastSlug.current = r.slug;
        setModDone({ slug: r.slug, mail: r.mail });
        baseline.current = JSON.stringify(snapRef.current);
        return true;
      }
      const res = await saveRecipe(input);
      if (!res.ok) {
        say(res.error === "auth" ? L.needLogin : res.error === "hebrew" ? HE_MSG : res.error === "photo" ? "Une photo est obligatoire pour proposer la recette au site." : res.error === "incomplete" ? "Recette incomplète : titre, ingrédients, étapes, difficulté, un temps et une catégorie sont obligatoires." : L.failed);
        if (res.error === "auth") setNeedLogin(true);
        if (res.error === "hebrew") document.getElementById("ed-ai")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return false;
      }
      recipeId.current = res.id;
      lastSlug.current = res.slug;
      setSavedSlug(res.slug);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      baseline.current = JSON.stringify(snapRef.current);
      // Modifications hébreu gardées depuis la page hébreu : enregistrées avec la recette
      if (quickEdit) {
        try {
          const hd = localStorage.getItem(heKey());
          if (hd) {
            const r2 = await saveHebrew(res.id, JSON.parse(hd));
            if (r2.ok) localStorage.removeItem(heKey());
            else say("Recette enregistrée, mais l'hébreu n'a pas pu l'être (la structure a changé). Il reste gardé sur cet appareil.");
          }
        } catch {
          say("Recette enregistrée, mais l'hébreu n'a pas pu l'être (la structure a changé). Il reste gardé sur cet appareil.");
        }
      }
      return true;
    } catch {
      say(L.failed);
      return false;
    } finally {
      setBusy(false);
    }
  };

  // ---- brouillon local
  const say = (m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(""), 3500);
  };
  const saveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title, desc, aliases, prep, cook, rest, servings, difficulty, categories, fetes, origins, ings, tip,
          steps: steps.map((g) => ({ ...g, rows: g.rows.map((r) => ({ id: r.id, text: r.text, note: r.note ?? null, link: r.link ?? null })) })),
        }),
      );
    } catch {}
    say(L.saved);
  };
  useEffect(() => {
    if (initial) return; // modération : on part de la recette proposée, pas d'un brouillon local
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      setTitle(d.title ?? "");
      setDesc(d.desc ?? "");
      const conv = (t: { h?: string; m?: string; v?: string; u?: string } | undefined): Time =>
        !t ? { h: "", m: "" } : "v" in t ? (t.u === "h" ? { h: t.v ?? "", m: "" } : { h: "", m: t.v ?? "" }) : { h: t.h ?? "", m: t.m ?? "" };
      setPrep(conv(d.prep));
      setCook(conv(d.cook));
      setRest(conv(d.rest));
      setServings(d.servings ?? "");
      if (d.difficulty) setDifficulty(d.difficulty);
      if (Array.isArray(d.categories)) setCategories(d.categories);
      else if (d.category) setCategories([d.category]);
      if (Array.isArray(d.fetes)) setFetes(d.fetes);
      if (Array.isArray(d.origins)) setOrigins(d.origins);
      if (Array.isArray(d.ings) && d.ings.length) setIngs(d.ings);
      if (Array.isArray(d.steps) && d.steps.length) setSteps(d.steps);
      setTip(d.tip ?? "");
      nextId.current = 1000;
    } catch {}
  }, []);

  // ---- blocs réutilisables
  const renderHead = (set: SetG, g: Group) => (
    <div className="ed-ghead" key="head">
      <button
        type="button"
        className="ed-grip"
        onContextMenu={(e) => e.preventDefault()}
        aria-label={L.reorder}
        title={L.reorder}
        onPointerDown={(e) => startDrag(e, set === setIngs ? "ingG" : "stepG", g.id, moveGroup(set))}
      >
        {GRIP}
      </button>
      <input
        type="text"
        className="ed-gname"
        placeholder={L.sectionPh}
        value={g.name}
        onChange={(e) => nameGroup(set, g.id, e.target.value)}
      />
      <button type="button" className="ed-del" aria-label={L.removeSection} onClick={() => delGroup(set, g.id)}>
        {CROSS}
      </button>
    </div>
  );

  const cls = (id: number, base: string) =>
    dragId === id
      ? `${base} dragging`
      : over && over.id === id
        ? `${base} ${over.after ? "drop-after" : "drop-before"}`
        : base;

  // Admin : deux boutons d'enregistrement, « Publier sur le site » et « Enregistrer en brouillon »
  // ---- Bouton unique « Corriger, traduire et calculer » → aperçu visiteur → Publier
  const changed = editing && JSON.stringify(snap) !== JSON.stringify(baseSnap.current);
  const revertAll = () => {
    if (!baseSnap.current || !window.confirm("Annuler toutes vos modifications et revenir à la recette telle qu'elle est en ligne ?")) return;
    applySnap(baseSnap.current);
    setAi(null);
    setAiMsg("");
    setPreviewOpen(false);
  };
  const runAi = async () => {
    setAiMsg("");
    if (!account) {
      setNeedLogin(true);
      return;
    }
    const miss = missingForPublish({
      title,
      difficulty,
      servings: parseInt(servings, 10) || null,
      prepMin: toMin(prep),
      cookMin: toMin(cook),
      restMin: toMin(rest),
      categories,
      ings,
      steps,
    });
    const ask: WStep[] = [];
    const hard: string[] = [];
    for (const m of miss) {
      if (m === "le titre") ask.push("title");
      else if (m === "le nombre de portions") ask.push("servings");
      else if (m === "la difficulté") ask.push("difficulty");
      else if (m.startsWith("au moins un temps")) ask.push("time");
      else if (m === "au moins une catégorie") ask.push("categories");
      else hard.push(m);
    }
    if (hard.length) {
      setAiMsg(`Pour continuer, il manque : ${hard.join(", ")}.`);
      return;
    }
    if (!photo && !initial && !photoAsked.current) ask.push("photo");
    if (ask.length) {
      setWiz({ steps: ask, i: 0 });
      return;
    }
    if (aiReady || textUnchanged) {
      // texte inchangé depuis la dernière correction : on rouvre simplement l'aperçu
      setAiBusy(true);
      const ok = await submit("draft", "preview");
      setAiBusy(false);
      if (ok) setPreviewOpen(true);
      return;
    }
    if (editing) {
      // recette en ligne : si chaque bloc modifié a déjà une traduction, on publie sans IA (l'ancien hébreu est gardé)
      reuseHe.current = true;
      setAiBusy(true);
      const ok = await submit("draft", "preview");
      if (ok && lastHeOk.current) {
        setAiBusy(false);
        setPreviewOpen(true);
        return;
      }
      reuseHe.current = false;
      if (!ok) {
        setAiBusy(false);
        return;
      }
    } else reuseHe.current = false;
    setAiBusy(true);
    try {
      const r = await fetch("/api/ai/polish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing && initial ? { ...curIn(), recipeId: initial.id } : curIn()) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = (d as { error?: string }).error ?? "";
        setAiMsg(
          ({
            "no-key": "La clé de l'IA n'est pas configurée sur le site.",
            forbidden: "Réservé aux administrateurs.",
            refusal: "L'IA a refusé de traiter cette recette. Corrigez à la main ou réessayez.",
            "too-long": "La recette est trop longue pour être traitée en une fois.",
            shape: "L'IA a renvoyé une recette de forme différente. Réessayez.",
          } as Record<string, string>)[e] ?? "L'IA n'a pas répondu. Réessayez dans un instant.",
        );
        setAiBusy(false);
        return;
      }
      applyAi(d as PolishOut);
      setPendingPreview(true); // l'aperçu s'enregistre dès que le texte corrigé est dans l'éditeur (effet ci-dessous)
    } catch {
      setAiMsg("L'IA n'a pas répondu. Réessayez dans un instant.");
      setAiBusy(false);
    }
  };
  useEffect(() => {
    if (!pendingPreview || !aiReady) return;
    (async () => {
      setPendingPreview(false);
      const ok = await submit("draft", "preview");
      setAiBusy(false);
      if (ok) setPreviewOpen(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPreview, aiReady]);

  // ---- IA : photo → recette écrite dans l'éditeur → correction/traduction → aperçu
  const pickImpFile = (f: File | null) => {
    if (impUrl) URL.revokeObjectURL(impUrl);
    setImpFile(f);
    setImpUrl(f ? URL.createObjectURL(f) : null);
    setImpMsg("");
  };
  const shrinkImage = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const img = new Image();
      const u = URL.createObjectURL(f);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => {
        URL.revokeObjectURL(u);
        reject(new Error("img"));
      };
      img.src = u;
    });
  const runImport = async (answers: { q: string; a: string }[] = []) => {
    // sans photo, ce qui est écrit ou dicté dans « Directives » est la recette elle-même
    const photoFile = impMode === "photo" ? impFile : null;
    const told = impMode === "voice" ? impText : impNotes;
    if (!photoFile && !told.trim()) return;
    if (!account) {
      setNeedLogin(true);
      return;
    }
    const hasContent = title.trim() || ings.some((g) => g.rows.some((r) => r.text.trim())) || steps.some((g) => g.rows.some((r) => r.text.trim()));
    if (!answers.length && hasContent && !window.confirm("L'IA va remplacer ce que vous avez déjà écrit dans cette recette. Continuer ?")) return;
    stopMic();
    setImp("reading");
    setImpMsg("");
    try {
      const image = photoFile ? await shrinkImage(photoFile) : undefined;
      const r = await fetch("/api/ai/import-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, text: photoFile ? undefined : told, answers, notes: photoFile ? impNotes : "", categories: L.categories }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        const er = (d as { error?: string }).error ?? "";
        setImpMsg(
          ({
            "no-key": "La clé de l'IA n'est pas configurée sur le site.",
            forbidden: "Réservé aux administrateurs.",
            "bad-image": "Cette image n'a pas pu être lue. Essayez une photo JPEG ou PNG.",
            "too-big": "La photo est trop lourde. Essayez-en une autre.",
            refusal: "L'IA a refusé de traiter cette photo.",
          } as Record<string, string>)[er] ?? "L'IA n'a pas répondu. Réessayez dans un instant.",
        );
        setImp("form");
        return;
      }
      type Imp = { questions?: string[]; title: string; desc: string; tip: string; servings: number | null; prep_min: number | null; cook_min: number | null; rest_min: number | null; difficulty: string; categories: string[]; ings: { name: string; rows: { text: string; note: string }[] }[]; steps: { name: string; rows: { text: string; note: string }[] }[]; remarks: string };
      const x = d as Imp;
      if (!photoFile && !answers.length && Array.isArray(x.questions) && x.questions.length) {
        // il manque des informations : l'IA pose ses questions, une par une
        setImpQ({ qs: x.questions.slice(0, 4), i: 0, answers: [], cur: "" });
        setImp("ask");
        return;
      }
      const tm = (n: number | null): Time => (!n ? { h: "", m: "" } : { h: n >= 60 ? String(Math.floor(n / 60)) : "", m: n % 60 ? String(n % 60) : "" });
      const grp = (gs: Imp["ings"]): Group[] => {
        const out = gs.filter((g) => g.rows.length).map((g) => ({ id: newId(), name: g.name, rows: g.rows.map((rw) => ({ id: newId(), text: rw.text, note: rw.note || null })) }));
        return out.length ? out : [{ id: newId(), name: "", rows: [{ id: newId(), text: "" }] }];
      };
      setTitle(x.title);
      setDesc(x.desc);
      setTip(x.tip);
      setServings(x.servings ? String(x.servings) : "");
      setPrep(tm(x.prep_min));
      setCook(tm(x.cook_min));
      setRest(tm(x.rest_min));
      setDifficulty(["easy", "medium", "hard"].includes(x.difficulty) ? x.difficulty : "medium");
      setCategories(x.categories.filter((c) => L.categories.some((o) => o.value === c)));
      setIngs(grp(x.ings));
      setSteps(grp(x.steps));
      setAi(null);
      setAiMsg("");
      setImp("polish");
      setPendingRun(true); // le texte est dans l'éditeur : on enchaîne correction, hébreu et aperçu (effet ci-dessous)
    } catch {
      setImpMsg("L'IA n'a pas répondu. Réessayez dans un instant.");
      setImp("form");
    }
  };
  useEffect(() => {
    if (!pendingRun) return;
    setPendingRun(false);
    runAi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRun]);
  useEffect(() => {
    if (imp === "polish" && previewOpen) {
      setImp("closed");
      pickImpFile(null);
      setImpNotes("");
      setImpText("");
      setImpQ(null);
      setImpMode("photo");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imp, previewOpen]);

  const wizNext = () => {
    if (!wiz) return;
    if (wiz.steps[wiz.i] === "photo") photoAsked.current = true;
    if (wiz.i + 1 < wiz.steps.length) setWiz({ ...wiz, i: wiz.i + 1 });
    else {
      setWiz(null);
      setPendingRun(true); // tout est là : on relance la correction / traduction
    }
  };
  const minToTime = (v: string): Time => {
    const n = parseInt(v, 10) || 0;
    return n ? { h: n >= 60 ? String(Math.floor(n / 60)) : "", m: n % 60 ? String(n % 60) : "" } : { h: "", m: "" };
  };
  const wizValid = (s: WStep) =>
    s === "title" ? !!title.trim() : s === "servings" ? (parseInt(servings, 10) || 0) > 0 : s === "difficulty" ? !!difficulty : s === "time" ? toMin(prep) + toMin(cook) + toMin(rest) > 0 : s === "categories" ? categories.length > 0 : true;

  const publishFromPreview = async () => {
    const ok = await submit("all");
    if (!ok) {
      setPreviewOpen(false);
      return;
    }
    if (!lastSlug.current) {
      setPreviewOpen(false);
      if (!moderation) setPub("all");
      return;
    }
    // publiée : on ouvre la vraie page, telle que la voit un visiteur (sans l'alerte « modifications non enregistrées »)
    baseline.current = JSON.stringify(snapRef.current);
    try {
      localStorage.removeItem(heKey());
    } catch {}
    window.location.replace(`/recettes/${lastSlug.current}`);
  };

  const draftFromPreview = async () => {
    if (await submit("draft")) {
      setPreviewOpen(false);
      say(L.savedDb);
    }
  };

  const aiButton = (
    <div className="ed-center">
      <button type="button" className="pbtn primary big" disabled={aiBusy || busy} onClick={runAi}>
        {aiBusy ? (
          editing ? "Préparation de l'aperçu…" : "L'IA travaille… (jusqu'à une minute)"
        ) : aiReady || textUnchanged ? (
          "👁 Voir l'aperçu et publier"
        ) : editing ? (
          "👁 Voir l'aperçu avant publication"
        ) : (
          <>
            <span className="ai-star" aria-hidden="true">✦</span>
            <span>{editing ? "Corriger et traduire mes modifications avant publication" : "Corriger, traduire et calculer avant publication"}</span>
          </>
        )}
      </button>
      {editing && (
        <button type="button" className="pbtn ed-revert" disabled={!changed || aiBusy || busy} onClick={revertAll}>
          ↩ Annuler mes modifications
        </button>
      )}
      {aiMsg && <p className="ed-ai-msg">{aiMsg}</p>}
      {!moderation && (
        <button
          type="button"
          className="ed-draftlink"
          disabled={busy}
          onClick={async () => {
            if (account) {
              if (await submit("draft")) say(L.savedDb);
            } else saveDraft();
          }}
        >
          Enregistrer en brouillon
        </button>
      )}
    </div>
  );

  const adminButtons = (after: "pub" | "st") => (
    <>
      <div className="ed-pub-actions">
        <button
          type="button"
          className="pbtn"
          disabled={busy}
          onClick={async () => {
            if (await submit("draft")) {
              if (after === "st") setStDone(true);
              else say("✓ Enregistré en brouillon");
            }
          }}
        >
          Enregistrer en brouillon
        </button>
        <button
          type="button"
          className="pbtn primary"
          disabled={busy}
          onClick={async () => {
            if (await submit("all")) {
              if (after === "st") setStDone(true);
              else setPub("all");
            }
          }}
        >
          {busy ? L.busy : "Publier sur le site"}
        </button>
      </div>
      {quickEdit && <small className="ed-kosher">En brouillon, la recette n&apos;est plus visible sur le site.</small>}
    </>
  );

  return (
    <form className={dragId ? "ed-form is-dragging" : "ed-form"} onSubmit={(e) => e.preventDefault()}>
      {wiz &&
        mounted &&
        createPortal(
          (() => {
            const s = wiz.steps[wiz.i];
            const n = wiz.steps.length;
            return (
              <div className="lg-back" role="dialog" aria-modal="true" aria-label="Information manquante">
                <div className="lg-modal wiz-modal">
                  <div className="wiz-step">
                    {wiz.i + 1} / {n}
                  </div>
                  {s === "title" && (
                    <>
                      <h3 className="serif">Quel est le titre de la recette ?</h3>
                      <input className="wiz-in" type="text" autoFocus value={title} placeholder={L.titlePh} onChange={(ev) => setTitle(ev.target.value)} />
                    </>
                  )}
                  {s === "servings" && (
                    <>
                      <h3 className="serif">Pour combien de personnes ?</h3>
                      <p>Nombre de portions de la recette. Il sert à calculer calories et protéines par portion.</p>
                      <input className="wiz-in wiz-num" type="text" inputMode="numeric" autoFocus value={servings} placeholder="4" onChange={(ev) => setServings(numOnly(ev.target.value))} />
                    </>
                  )}
                  {s === "difficulty" && (
                    <>
                      <h3 className="serif">Quelle est la difficulté ?</h3>
                      <div className="wiz-choices">
                        {(
                          [
                            ["easy", L.easy],
                            ["medium", L.medium],
                            ["hard", L.hard],
                          ] as const
                        ).map(([v, lbl]) => (
                          <button key={v} type="button" className={difficulty === v ? "on" : undefined} onClick={() => setDifficulty(v)}>
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {s === "time" && (
                    <>
                      <h3 className="serif">Combien de temps ?</h3>
                      <p>Au moins un des trois, en minutes.</p>
                      <div className="wiz-times">
                        <label>
                          Préparation
                          <input className="wiz-in" type="text" inputMode="numeric" value={toMin(prep) ? String(toMin(prep)) : ""} placeholder="min" onChange={(ev) => setPrep(minToTime(numOnly(ev.target.value)))} />
                        </label>
                        <label>
                          Cuisson
                          <input className="wiz-in" type="text" inputMode="numeric" value={toMin(cook) ? String(toMin(cook)) : ""} placeholder="min" onChange={(ev) => setCook(minToTime(numOnly(ev.target.value)))} />
                        </label>
                        <label>
                          Repos
                          <input className="wiz-in" type="text" inputMode="numeric" value={toMin(rest) ? String(toMin(rest)) : ""} placeholder="min" onChange={(ev) => setRest(minToTime(numOnly(ev.target.value)))} />
                        </label>
                      </div>
                    </>
                  )}
                  {s === "categories" && (
                    <>
                      <h3 className="serif">Dans quelle catégorie ?</h3>
                      <div className="wiz-chips">
                        {L.categories.map((o) => (
                          <button
                            key={o.value}
                            type="button"
                            className={categories.includes(o.value) ? "on" : undefined}
                            onClick={() => setCategories((c) => (c.includes(o.value) ? c.filter((x) => x !== o.value) : [...c, o.value]))}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {s === "photo" && (
                    <>
                      <h3 className="serif">Photo du plat</h3>
                      <label className={photo ? "wiz-drop has" : "wiz-drop"}>
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photo} alt="Photo du plat" />
                        ) : (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
                            <circle cx="12" cy="13.5" r="3.5" />
                          </svg>
                        )}
                        <span className="wiz-drop-btn">{photo ? "Changer la photo" : "Importer ou prendre une photo du plat"}</span>
                        <input type="file" accept="image/*" hidden onChange={onFile} />
                      </label>
                      <p className="wiz-hint">Facultatif : sans photo, « Photo à venir » s&apos;affiche.</p>
                    </>
                  )}
                  <div className="lg-actions">
                    <button type="button" className={s === "photo" && !photo ? "pbtn" : "pbtn primary"} disabled={!wizValid(s)} onClick={wizNext}>
                      {s === "photo" && !photo ? "Passer (Photo à venir)" : wiz.i + 1 < n ? "Continuer" : "Terminer"}
                    </button>
                    <button type="button" className="lg-stay" onClick={() => { setWiz(null); setImp("closed"); }}>
                      Revenir à la modification
                    </button>
                  </div>
                </div>
              </div>
            );
          })(),
          document.body,
        )}
      {imp !== "closed" &&
        !wiz &&
        mounted &&
        createPortal(
          <div className="lg-back" role="dialog" aria-modal="true" aria-label="Recette depuis une photo">
            <div className="lg-modal imp-simple">
              {imp === "ask" && impQ ? (
                <>
                  <div className="wiz-step">
                    Question {impQ.i + 1} / {impQ.qs.length}
                  </div>
                  <h3 className="serif imp-q">{impQ.qs[impQ.i]}</h3>
                  <div className="imp-notes-wrap">
                    <textarea
                      className="imp-notes"
                      rows={2}
                      autoFocus
                      aria-label="Votre réponse"
                      placeholder={listening ? "Je vous écoute…" : "Votre réponse"}
                      value={impQ.cur}
                      onChange={(ev) => setImpQ({ ...impQ, cur: ev.target.value })}
                    />
                    <button type="button" className={listening ? "imp-mic on" : "imp-mic"} onClick={() => toggleMic(impQ.cur, (v) => setImpQ((q) => (q ? { ...q, cur: v } : q)))} aria-label="Dicter la réponse" title="Dicter la réponse">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="9" y="3" width="6" height="11" rx="3" />
                        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                      </svg>
                    </button>
                  </div>
                  <div className="lg-actions">
                    <button
                      type="button"
                      className="pbtn primary"
                      disabled={!impQ.cur.trim()}
                      onClick={() => {
                        stopMic();
                        const answers = [...impQ.answers, { q: impQ.qs[impQ.i], a: impQ.cur.trim() }];
                        if (impQ.i + 1 < impQ.qs.length) setImpQ({ ...impQ, i: impQ.i + 1, answers, cur: "" });
                        else {
                          setImpQ(null);
                          runImport(answers);
                        }
                      }}
                    >
                      {impQ.i + 1 < impQ.qs.length ? "Continuer" : "Écrire la recette"}
                    </button>
                    <button
                      type="button"
                      className="lg-stay"
                      onClick={() => {
                        stopMic();
                        const answers = [...impQ.answers, { q: impQ.qs[impQ.i], a: "(non précisé)" }];
                        if (impQ.i + 1 < impQ.qs.length) setImpQ({ ...impQ, i: impQ.i + 1, answers, cur: "" });
                        else {
                          setImpQ(null);
                          runImport(answers);
                        }
                      }}
                    >
                      Passer cette question
                    </button>
                  </div>
                </>
              ) : imp === "form" && impMode === "voice" ? (
                <>
                  <h3 className="serif">Dicter la recette</h3>
                  <div className="imp-notes-wrap">
                    <textarea
                      className="imp-notes imp-dict"
                      rows={6}
                      maxLength={6000}
                      aria-label="Recette dictée"
                      placeholder={listening ? "Je vous écoute…" : "Ingrédients et ce que vous avez fait"}
                      value={impText}
                      onChange={(ev) => setImpText(ev.target.value)}
                    />
                    <button type="button" className={listening ? "imp-mic on" : "imp-mic"} onClick={() => toggleMic(impText, setImpText)} aria-label="Dicter la recette" title="Dicter la recette">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="9" y="3" width="6" height="11" rx="3" />
                        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                      </svg>
                    </button>
                  </div>
                  {impMsg && <p className="lg-err">{impMsg}</p>}
                  <div className="lg-actions">
                    <button type="button" className="pbtn primary" disabled={!impText.trim()} onClick={() => runImport()}>
                      Écrire la recette
                    </button>
                    <button type="button" className="lg-stay" onClick={() => { stopMic(); setImpMode("photo"); }}>
                      Retour
                    </button>
                  </div>
                </>
              ) : imp === "form" ? (
                <>
                  <h3 className="serif">Recette depuis une photo</h3>
                  {impUrl ? (
                    <div className="imp-shot">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={impUrl} alt="Photo choisie" />
                    </div>
                  ) : null}
                  <label className="pbtn imp-photo">
                    {impUrl ? "Changer la photo des instructions" : "Importer ou prendre une photo des instructions"}
                    <input type="file" accept="image/*" hidden onChange={(ev) => pickImpFile(ev.target.files?.[0] ?? null)} />
                  </label>
                  <div className="imp-notes-wrap">
                    <textarea
                      className="imp-notes"
                      rows={2}
                      maxLength={impFile ? 600 : 6000}
                      aria-label="Directives ou recette"
                      placeholder={listening ? "Je vous écoute…" : impFile ? "Directives" : "Directives, ou la recette sans photo"}
                      value={impNotes}
                      onChange={(ev) => setImpNotes(ev.target.value)}
                    />
                    <button type="button" className={listening ? "imp-mic on" : "imp-mic"} onClick={() => toggleMic()} aria-label={listening ? "Arrêter la dictée" : "Dicter les directives"} title={listening ? "Arrêter la dictée" : "Dicter les directives"}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="9" y="3" width="6" height="11" rx="3" />
                        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                      </svg>
                    </button>
                  </div>
                  {impMsg && <p className="lg-err">{impMsg}</p>}
                  <div className="lg-actions">
                    <button type="button" className="pbtn primary" disabled={!impFile && !impNotes.trim()} onClick={() => runImport()}>
                      Écrire la recette
                    </button>
                    <button type="button" className="imp-voice-opt" onClick={() => { stopMic(); setImpMsg(""); setImpMode("voice"); }}>
                      🎙 Ou dicter la recette à voix haute
                    </button>
                    <button type="button" className="lg-stay" onClick={() => { stopMic(); setImp("closed"); pickImpFile(null); }}>
                      Annuler
                    </button>
                  </div>
                </>
              ) : aiMsg && !aiBusy && imp === "polish" ? (
                <>
                  <h3 className="serif">Recette écrite</h3>
                  <p className="lg-err">{aiMsg}</p>
                  <div className="lg-actions">
                    <button type="button" className="pbtn primary" onClick={() => { setImp("closed"); pickImpFile(null); }}>
                      Compléter la recette
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="serif">{imp === "reading" ? (impMode === "voice" || !impFile ? "Rédaction de la recette…" : "Lecture de la photo…") : "Correction et traduction…"}</h3>
                  <div className="lg-spin" aria-hidden="true" />
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
      {previewOpen && previewSlug && (
        <RecipePreview
          slug={previewSlug}
          nonce={previewNonce}
          corrections={ai?.out.corrections ?? []}
          busy={busy}
          publishLabel={moderation ? "Approuver et publier" : "Publier"}
          onBack={() => setPreviewOpen(false)}
          onPublish={publishFromPreview}
          onDraft={moderation ? null : draftFromPreview}
        />
      )}
      {mounted && createPortal(
        <div className={kb ? "ed-undo kb" : "ed-undo"} role="toolbar" aria-label="Annuler / rétablir">

          <button type="button" onClick={undo} disabled={hist.current.past.length === 0 && JSON.stringify(hist.current.last) === JSON.stringify(snap)} aria-label="Annuler la dernière modification" title="Annuler">
            ←
          </button>
          <button type="button" onClick={redo} disabled={hist.current.future.length === 0} aria-label="Rétablir" title="Rétablir">
            →
          </button>
        </div>,
        document.body,
      )}
      {mounted && role === "admin" && !initial && !moderation && !quickEdit && !statusEdit &&
        createPortal(
          <button
            type="button"
            className={kb ? "ed-aifab kb" : "ed-aifab"}
            onClick={() => setImp("form")}
            aria-label="Écrire la recette à partir d'une photo (IA)"
            title="Écrire la recette à partir d'une photo (IA)"
          >
            <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M5 11V7a2 2 0 0 1 2-2h4M21 5h4a2 2 0 0 1 2 2v4M27 21v4a2 2 0 0 1-2 2h-4M11 27H7a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M16 9.5c.7 3.9 2.6 5.8 6.5 6.5-3.9.7-5.8 2.6-6.5 6.5-.7-3.9-2.6-5.8-6.5-6.5 3.9-.7 5.8-2.6 6.5-6.5z" fill="currentColor" />
              <circle cx="23.4" cy="8.6" r="1.5" fill="currentColor" />
            </svg>
            <span className="ed-aifab-t">
              <b>Recette IA</b>
              <small>depuis une photo</small>
            </span>
          </button>,
          document.body,
        )}
      <LeaveGuard
        he={L.isHe}
        isDirty={isDirty}
        onSave={moderation || role === "admin" ? null : () => submit(statusEdit ? stChoice : "draft")}
        fresh={
          role === "admin" && !moderation && !quickEdit && !statusEdit
            ? {
                draft: () => submit("draft"),
                discard: async () => {
                  try {
                    localStorage.removeItem(DRAFT_KEY);
                  } catch {}
                  baseline.current = JSON.stringify(snapRef.current); // plus de « modifications non enregistrées »
                  if (recipeId.current) await discardDraft(recipeId.current);
                },
              }
            : null
        }
        ai={role === "admin" && quickEdit && !moderation ? { run: runAi, busy: aiBusy, msg: aiMsg } : null}
        mod={
          moderation || role === "admin"
            ? {
                publish: () => submit("all"),
                draft: () => submit("draft"),
                draftHint: quickEdit || moderation ? "Attention : en brouillon, la recette n'est plus visible sur le site." : undefined,
              }
            : null
        }
      />
      <section className="ed-card">
        <div className="ed-top">
          <button
            type="button"
            className={photo ? "ed-photo has" : "ed-photo"}
            onClick={() => fileRef.current?.click()}
            aria-label={photo ? L.photoChange : L.photo}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" />
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7h3l2-2h8l2 2h3v12H3z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
                <span>{L.photo}</span>
              </>
            )}
            {photo && <span className="ed-photo-chg">{L.photoChange}</span>}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          <div className="ed-top-fields">
            <label className="fld">
              <span>{L.title}</span>
              <input type="text" placeholder={L.titlePh} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="fld">
              <span>{L.desc}</span>
              <AutoArea placeholder={L.descPh} value={desc} onChange={setDesc} />
            </label>
            <label className="fld">
              <span>{L.isHe ? "כתיבים נוספים (לחיפוש)" : "Autres orthographes (pour la recherche)"}</span>
              <input
                type="text"
                dir="auto"
                placeholder={L.isHe ? "למשל: תפינה, טפינה, tfina, tefina" : "Ex. tfina, tefina, tafina, תפינה"}
                value={aliases}
                onChange={(e) => setAliases(e.target.value)}
              />
              <small className="ed-hint">
                {L.isHe
                  ? "הפרידו בפסיקים. לא יוצג במתכון, רק עוזר למצוא אותו בחיפוש."
                  : "Séparez par des virgules (espaces facultatifs). Jamais affiché sur la recette : sert seulement à la retrouver dans la recherche."}
              </small>
            </label>
          </div>
        </div>
        {/* dans le body, au-dessus de l'assistant « photo du plat » : sinon le recadrage s'ouvre caché derrière lui */}
        {crop && mounted && createPortal(<ImageCrop file={crop} he={L.isHe} onDone={useCropped} onCancel={() => setCrop(null)} />, document.body)}
        {photo && <PhotoWeight src={photo} he={L.isHe} />}
        {photo && (
          <button type="button" className="ed-photo-rm" onClick={() => setPhoto(null)}>
            {L.photoRemove}
          </button>
        )}
      </section>

      <section className="ed-card ed-info">
        <h2 className="ed-ttl">{L.info}</h2>

        <div className="ed-blk">
          <h3 className="ed-sub">{L.timeTitle}</h3>
          <div className="ed-times">
            <TimeField label={L.prep} val={prep} set={setPrep} min={L.min} hour={L.hour} />
            <TimeField label={L.cook} val={cook} set={setCook} min={L.min} hour={L.hour} />
            <TimeField label={L.rest} val={rest} set={setRest} min={L.min} hour={L.hour} />
          </div>
        </div>

        <div className="ed-blk">
          <h3 className="ed-sub">{L.classTitle}</h3>
          <div className="ed-class">
            <MultiSelect
              label={L.category}
              placeholder={L.chooseMany}
              options={L.categories}
              value={categories}
              onChange={setCategories}
            />
            <MultiSelect
              label={L.holidaysLbl}
              placeholder={L.chooseMany}
              options={L.holidays}
              value={fetes}
              onChange={setFetes}
            />
            <MultiSelect
              label={L.originLbl}
              placeholder={L.chooseMany}
              options={L.origins}
              value={origins}
              onChange={setOrigins}
            />
          </div>
        </div>

        <div className="ed-blk">
          <h3 className="ed-sub">{L.difficulty}</h3>
          <div className="ed-seg" role="group" aria-label={L.difficulty}>
            {(
              [
                ["easy", L.easy],
                ["medium", L.medium],
                ["hard", L.hard],
              ] as const
            ).map(([v, lbl]) => (
              <button
                key={v}
                type="button"
                className={difficulty === v ? "on" : undefined}
                aria-pressed={difficulty === v}
                onClick={() => setDifficulty(v)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-card">
        <div className="ed-ttlrow">
          <h2 className="ed-ttl">{L.ingredients}</h2>
          <label className={servings.trim() ? "ed-serv" : "ed-serv empty"}>
            <span><span className="sv-long">{L.isHe ? "מספר מנות" : "Nombre de portions"}</span><span className="sv-short">{L.isHe ? "מנות" : "Portions"}</span> *</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder={L.servingsPh}
              value={servings}
              onChange={(e) => setServings(numOnly(e.target.value))}
            />
          </label>
        </div>
        {ings.map((g) => (
          <div className={cls(g.id, "ed-group")} key={g.id} data-dk="ingG" data-did={g.id}>
            {ings.length > 1 && renderHead(setIngs, g)}
            <div className="ed-list">
              {g.rows.map((r) => (
                <div className={cls(r.id, "ed-row")} key={r.id} data-dk="ing" data-did={r.id}>
                  <button
                    type="button"
                    className="ed-grip"
                    onContextMenu={(e) => e.preventDefault()}
                    aria-label={L.reorder}
                    title={L.reorder}
                    onPointerDown={(e) => startDrag(e, "ing", r.id, moveRow(setIngs))}
                  >
                    {GRIP}
                  </button>
                  <div className="ed-ingcol">
                    <input
                      type="text"
                      data-nav="ing"
                      data-rid={r.id}
                      enterKeyHint="next"
                      onKeyDown={(e) => onRowEnter(e, "ing", setIngs, ings)}
                      placeholder={L.ingPh}
                      value={r.text}
                      onChange={(e) => editRow(setIngs, g.id, r.id, { text: e.target.value })}
                    />
                    {typeof r.note === "string" ? (
                      <div className="ed-stepnotebox">
                        <AutoArea
                          autoFocus={r.note === ""}
                          placeholder={L.ingNotePh}
                          value={r.note}
                          onChange={(v) => editRow(setIngs, g.id, r.id, { note: v })}
                        />
                        <button type="button" aria-label={L.remove} title={L.remove} onClick={() => editRow(setIngs, g.id, r.id, { note: null })}>
                          ×
                        </button>
                      </div>
                    ) : (
                      <button type="button" className="ed-addnote" onClick={() => editRow(setIngs, g.id, r.id, { note: "" })}>
                        + {L.stepNote}
                      </button>
                    )}
                  </div>
                  <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setIngs, g.id, r.id)}>
                    {CROSS}
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="ed-add" onClick={() => addRow(setIngs, g.id)}>
              + {L.addIng}
            </button>
          </div>
        ))}
        <button type="button" className="ed-add ed-add-sec" onClick={() => addGroup(setIngs)}>
          + {L.addSection}
        </button>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">{L.steps}</h2>
        {steps.map((g, gi) => {
          const before = steps.slice(0, gi).reduce((n, x) => n + x.rows.length, 0);
          return (
            <div className={cls(g.id, "ed-group")} key={g.id} data-dk="stepG" data-did={g.id}>
              {steps.length > 1 && renderHead(setSteps, g)}
              <div className="ed-list">
                {g.rows.map((r, i) => (
                  <div className={cls(r.id, "ed-stepwrap")} key={r.id} data-dk="step" data-did={r.id}>
                    <div className="ed-step">
                      <div className="ed-lcol">
                        <span className="ed-num">{before + i + 1}</span>
                        <button
                          type="button"
                          className="ed-grip"
                          onContextMenu={(e) => e.preventDefault()}
                          aria-label={L.reorder}
                          title={L.reorder}
                          onPointerDown={(e) => startDrag(e, "step", r.id, moveRow(setSteps))}
                        >
                          {GRIP}
                        </button>
                      </div>
                      <div className="ed-stepcol">
                        <AutoArea
                          data-nav="step"
                          data-rid={r.id}
                          enterKeyHint="next"
                          onKeyDown={(e) => onRowEnter(e, "step", setSteps, steps)}
                          placeholder={L.stepPh}
                          value={r.text}
                          onChange={(v) => editRow(setSteps, g.id, r.id, { text: v })}
                        />
                        {typeof r.note === "string" ? (
                          <div className="ed-stepnotebox">
                            <AutoArea
                              autoFocus={r.note === ""}
                              placeholder={L.stepNotePh}
                              value={r.note}
                              onChange={(v) => editRow(setSteps, g.id, r.id, { note: v })}
                            />
                            <button type="button" aria-label={L.remove} title={L.remove} onClick={() => editRow(setSteps, g.id, r.id, { note: null })}>
                              ×
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="ed-addnote" onClick={() => editRow(setSteps, g.id, r.id, { note: "" })}>
                            + {L.stepNote}
                          </button>
                        )}
                      </div>
                      <div className="ed-rcol">
                        <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setSteps, g.id, r.id)}>
                          {CROSS}
                        </button>
                        <label className="ed-del ed-gal" title={L.stepPhoto} aria-label={L.stepPhoto}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="16" rx="2.5" />
                            <circle cx="9" cy="10" r="1.7" />
                            <path d="M21 16l-5-5-8 8" />
                          </svg>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              pickStepPhoto(g.id, r.id, e.target.files?.[0]);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          className={r.link || linkOpen === r.id ? "ed-del ed-lnk on" : "ed-del ed-lnk"}
                          title={L.linkBtn}
                          aria-label={L.linkBtn}
                          onClick={() => openLink(r.id)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
                            <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {linkOpen === r.id && (
                      <div className="ed-linkpick">
                        <span className="ed-linkphrase">{L.linkPhrase}</span>
                        <input
                          type="text"
                          autoFocus
                          placeholder={L.linkPh}
                          value={linkQ}
                          onChange={(e) => setLinkQ(e.target.value)}
                        />
                        {linkQ.trim() && index !== null && (
                          <ul className="ed-linklist">
                            {suggestions.length === 0 && <li className="none">{L.linkNone}</li>}
                            {suggestions.map((sg) => (
                              <li key={sg.slug}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    editRow(setSteps, g.id, r.id, { link: { slug: sg.slug, title: sg.fr, title_he: sg.he ?? null } });
                                    setLinkOpen(null);
                                  }}
                                >
                                  {sg.title}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <span className="ed-linkphrase ed-linkext-t">{L.linkExt}</span>
                        <input
                          type="url"
                          dir="ltr"
                          inputMode="url"
                          placeholder={L.linkExtUrl}
                          value={extUrl}
                          onChange={(e) => setExtUrl(e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder={L.linkExtLabel}
                          value={extLabel}
                          onChange={(e) => setExtLabel(e.target.value)}
                        />
                        <button
                          type="button"
                          className="ed-linkext-ok"
                          disabled={!/^https?:\/\/\S+$/i.test(extUrl.trim()) || !extLabel.trim()}
                          onClick={() => {
                            const t = extLabel.trim();
                            editRow(setSteps, g.id, r.id, { link: { slug: "", title: t, title_he: L.isHe ? t : null, url: extUrl.trim() } });
                            setExtUrl("");
                            setExtLabel("");
                            setLinkOpen(null);
                          }}
                        >
                          {L.linkExtOk}
                        </button>
                      </div>
                    )}
                    {r.link && (
                      <div className="ed-linkchip">
                        <span>
                          {r.link.url ? "↗" : L.linkPhrase} <b>«&nbsp;{(L.isHe && r.link.title_he) || r.link.title}&nbsp;»</b>
                        </span>
                        <button type="button" aria-label={L.linkRemove} title={L.linkRemove} onClick={() => editRow(setSteps, g.id, r.id, { link: null })}>
                          {CROSS}
                        </button>
                      </div>
                    )}
                    {r.photo && (
                      <div className="ed-stepimg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.photo} alt="" />
                        <PhotoWeight src={r.photo} he={L.isHe} />
                        <button type="button" onClick={() => editRow(setSteps, g.id, r.id, { photo: null })}>
                          {L.photoRemove}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="ed-add" onClick={() => addRow(setSteps, g.id)}>
                + {L.addStep}
              </button>
            </div>
          );
        })}
        <button type="button" className="ed-add ed-add-sec" onClick={() => addGroup(setSteps)}>
          + {L.addSection}
        </button>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">
          {L.tip} <small>({L.tipOpt})</small>
        </h2>
        <AutoArea placeholder={L.tipPh} value={tip} onChange={setTip} />
      </section>

      {moderation ? (
        <section className="ed-publish ed-mod">
          {modDone ? (
            <div className="ed-done" role="status" aria-live="polite">
              {CHECK}
              <div>
                <b>Recette corrigée et publiée</b>
                <small className="ed-kosher">
                  {modDone.mail === "sent"
                    ? `E-mail envoyé à ${moderation.authorName || "l'auteur"}.`
                    : modDone.mail === "off"
                      ? "E-mail non envoyé : l'envoi d'e-mails n'est pas encore activé sur le site."
                      : modDone.mail === "none"
                        ? "Pas d'e-mail envoyé : adresse de l'auteur introuvable."
                        : "L'e-mail n'a pas pu être envoyé."}
                </small>
                <Link className="ed-viewit" href={`/recettes/${modDone.slug}`}>Voir la recette →</Link>{" "}
                <Link className="ed-viewit" href="/admin">Retour à l&apos;administration →</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="ed-pub-info">
                <b>Corriger puis approuver</b>
                <small>
                  La recette sera publiée avec vos corrections, et {moderation.authorName || "l'auteur"} recevra un e-mail
                  qui liste ce que vous avez modifié.
                </small>
                <textarea
                  rows={2}
                  placeholder="Un petit mot pour l'auteur (facultatif)"
                  value={modMsg}
                  onChange={(e) => setModMsg(e.target.value)}
                />
              </div>
              {aiButton}
            </>
          )}
          {flash && <p className="ed-flash">{flash}</p>}
        </section>
      ) : role === "admin" && pub === null ? (
        <section className="ed-publish ed-center-sec">
          {aiButton}
          {flash && <p className="ed-flash">{flash}</p>}
        </section>
      ) : (
      <section className="ed-publish">
        {statusEdit ? (
          <>
            <div className="ed-pub-info">
              <b>{L.stTitle}</b>
            </div>
            {role === "admin" ? (
              adminButtons("st")
            ) : (
              <>
            <div className="ed-status">
              {(
                [
                  ["draft", L.stDraft],
                  ["mine", L.stPrivate],
                  ["mod", L.stPending],
                ] as [Intent, string][]
              ).map(([v, label]) => (
                <label key={v} className={stChoice === v ? "on" : undefined}>
                  <input
                    type="radio"
                    name="ed-status"
                    checked={stChoice === v}
                    onChange={() => {
                      setStChoice(v);
                      setStDone(false);
                    }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="ed-pub-actions">
              <button
                type="button"
                className="pbtn primary"
                disabled={busy}
                onClick={async () => {
                  setStDone(false);
                  if (await submit(stChoice)) setStDone(true);
                }}
              >
                {busy ? L.busy : L.stSave}
              </button>
            </div>
              </>
            )}
            {stDone && (
              <p className="sugg-ok" role="status">
                {L.stSaved}
                {savedSlug && (
                  <>
                    {" "}
                    <Link className="ed-viewit" href="/mes-recettes">
                      ← {L.viewIt.includes("הצג") ? "המתכונים שלי" : "Mes recettes"}
                    </Link>
                  </>
                )}
              </p>
            )}
          </>
        ) : pub === null && quickEdit ? (
          <>
            <div className="ed-pub-info">
              <b>Enregistrer les modifications</b>
              <small>« Publier » met la recette à jour sur le site tout de suite.</small>
            </div>
            {adminButtons("pub")}
          </>
        ) : pub === null ? (
          <>
            <div className="ed-pub-info">
              <b>{L.saveTitle}</b>
              <small>{role === "admin" ? L.infoAdmin : L.infoMember}</small>
            </div>
            {role === "admin" ? (
              adminButtons("pub")
            ) : (
            <div className="ed-pub-actions">
              <button
                type="button"
                className="pbtn"
                disabled={busy}
                onClick={async () => {
                  if (account) {
                    if (await submit("draft")) say(L.savedDb);
                  } else saveDraft();
                }}
              >
                {L.draft}
              </button>
              <button
                type="button"
                className="pbtn primary"
                disabled={busy}
                onClick={async () => {
                  if (await submit("mine")) setPub("mine");
                }}
              >
                {busy ? L.busy : L.publishMine}
              </button>
            </div>
            )}
          </>
        ) : (
          <div className="ed-done" role="status" aria-live="polite" key={pub}>
            {CHECK}
            <div>
              <b>{pub === "mine" ? L.publishedMine : pub === "all" ? L.publishedAll : L.sentModeration}</b>
              {pub === "mine" && (
                <button
                  type="button"
                  className="ed-moderation"
                  disabled={busy}
                  onClick={async () => {
                    const admin = role === "admin";
                    if (await submit(admin ? "all" : "mod")) setPub(admin ? "all" : "mod");
                  }}
                >
                  {role === "admin" ? L.publishAll : L.toModeration}
                </button>
              )}
              {pub === "mine" && role !== "admin" && <small className="ed-kosher">{L.kosherWarn}</small>}
            </div>
          </div>
        )}
        {needLogin && !account && (
          <p className="ed-login">
            {L.needLogin}{" "}
            <Link href="/connexion?next=/ajouter">{L.loginCta}</Link>
          </p>
        )}
        {flash && <p className="ed-flash">{flash}</p>}
        {savedSlug && pub !== null && (
          <Link className="ed-viewit" href={`/recettes/${savedSlug}`}>
            {L.viewIt} →
          </Link>
        )}
      </section>
      )}
    </form>
  );
}
