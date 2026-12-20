"use client";

import { useEffect, useState } from "react";
import { isBot } from "@/lib/bot";
import type { Lang } from "@/lib/types";

const KEY = "hk_a2hs_dismissed"; // date (ms) du dernier refus / de la dernière proposition
const INSTALLED = "hk_a2hs_installed";
const REPROPOSE_DAYS = 7;

/** Doit-on (re)proposer ? Jamais si installé ; sinon seulement 7 jours après la dernière proposition. */
function due(): boolean {
  try {
    if (localStorage.getItem(INSTALLED) === "1") return false;
    const v = localStorage.getItem(KEY);
    if (!v) return true;
    if (v === "1") {
      // ancien format : on repart de maintenant
      localStorage.setItem(KEY, String(Date.now()));
      return false;
    }
    return Date.now() - Number(v) > REPROPOSE_DAYS * 24 * 3600 * 1000;
  } catch {
    return true;
  }
}

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Invite « Ajouter à l'écran d'accueil » (PWA).
 *  Android/Chrome : bouton Installer réel. iOS : mode d'emploi (pas d'API).
 *  Se ferme, puis revient après 7 jours tant que le site n'est pas installé ; réaffichable via « hk:install ». */
export default function AddToHome({ lang }: { lang: Lang }) {
  const he = lang === "he";
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [show, setShow] = useState(false);
  const [forced, setForced] = useState(false);

  useEffect(() => {
    if (isBot()) return;
    // Déjà installé → ne rien montrer
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      // Ouvert depuis l'écran d'accueil → installé : on ne le reproposera plus
      try {
        localStorage.setItem(INSTALLED, "1");
      } catch {}
      return;
    }
    const onInstalled = () => {
      try {
        localStorage.setItem(INSTALLED, "1");
      } catch {}
      setShow(false);
    };
    window.addEventListener("appinstalled", onInstalled);

    const ua = navigator.userAgent || "";
    const ios = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
    setIsIOS(ios);

    // Quand la proposer : jamais pendant le choix de langue ni la visite guidée ; ensuite on laisse le visiteur respirer
    let timer = 0;
    const arm = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (due()) setShow(true);
      }, ms);
    };
    const firstVisit = !/(?:^|; )hk_lang=(fr|he)/.test(document.cookie);
    if (!firstVisit) arm(6000); // visiteur déjà venu : quelques secondes après l'arrivée
    const onLangChosen = () => arm(20000); // première visite sans visite guidée (page recette) : un peu plus tard
    const onTourStart = () => {
      window.clearTimeout(timer);
      setShow(false);
    };
    const onTourDone = () => arm(45000); // 45 s après la fin de la visite guidée
    window.addEventListener("hk:langchosen", onLangChosen);
    window.addEventListener("hk:tour", onTourStart);
    window.addEventListener("hk:tourdone", onTourDone);

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // Réouverture depuis le menu (toujours afficher, instructions génériques au besoin)
    const onForce = () => {
      setForced(true);
      setShow(true);
    };
    window.addEventListener("hk:install", onForce);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("hk:install", onForce);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("hk:langchosen", onLangChosen);
      window.removeEventListener("hk:tour", onTourStart);
      window.removeEventListener("hk:tourdone", onTourDone);
      window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice.catch(() => {});
    setDeferred(null);
    dismiss();
  };

  if (!show || (!deferred && !isIOS && !forced)) return null;
  const generic = !deferred && !isIOS; // navigateur sans API → mode d'emploi

  return (
    <div className="a2hs" role="dialog" aria-label={he ? "הוספה למסך הבית" : "Ajouter à l'écran d'accueil"}>
      <div className="a2hs-ic">
        <img src="/icon-192.png" alt="" width={40} height={40} />
      </div>
      <div className="a2hs-tx">
        <b>{he ? "הוסיפו למסך הבית" : "Ajouter à l'écran d'accueil"}</b>
        {isIOS ? (
          <span className="a2hs-ios">
            <span className="a2hs-step">
              <span className="a2hs-n">1</span>
              <span className="a2hs-t">
                {he ? "הקישו על" : "Appuyez sur"} <svg className="a2hs-g" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 7h14M5 12h14M5 17h9" /></svg> {he ? "משמאל לכתובת האתר, בתחתית המסך" : "à gauche du lien du site, en bas de l'écran"}
              </span>
            </span>
            <span className="a2hs-step">
              <span className="a2hs-n">2</span>
              <span className="a2hs-t">
                {he ? "בחרו « שיתוף »" : "Choisissez « Partager »"} <svg className="a2hs-g" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 12H5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2h-1" /></svg>
              </span>
            </span>
            <span className="a2hs-step">
              <span className="a2hs-n">3</span>
              <span className="a2hs-t">
                {he ? "גללו למטה ובחרו « הוספה למסך הבית »" : "Faites défiler vers le bas, puis « Sur l'écran d'accueil »"} <svg className="a2hs-g" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8v8M8 12h8" /></svg>
              </span>
            </span>
          </span>
        ) : generic ? (
          <span>
            {he
              ? "בתפריט הדפדפן, בחרו « התקנת האפליקציה » או « הוספה למסך הבית »."
              : "Dans le menu de votre navigateur, choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil »."}
          </span>
        ) : (
          <span>
            {he
              ? "גישה מהירה למתכונים, כמו אפליקציה."
              : "Accès rapide aux recettes, comme une appli."}
          </span>
        )}
      </div>
      <div className="a2hs-act">
        {!isIOS && deferred && (
          <button type="button" className="a2hs-go" onClick={install}>
            {he ? "התקנה" : "Installer"}
          </button>
        )}
        <button type="button" className="a2hs-x" aria-label={he ? "סגירה" : "Fermer"} onClick={dismiss}>
          ×
        </button>
      </div>
      {isIOS && <span className="a2hs-arrow" aria-hidden="true" />}
    </div>
  );
}
