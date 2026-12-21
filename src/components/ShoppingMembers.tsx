"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cancelInvite, inviteMember, leaveList, type InviteResult, type Member } from "@/lib/shopping";

const T = {
  fr: {
    add: "Ajouter des membres",
    manage: "Gérer les membres",
    title: "Membres de la liste",
    sub: "Tous les membres voient la même liste, en direct, et ont les mêmes droits.",
    ph: "Adresse e-mail de la personne",
    invite: "Ajouter",
    me: "vous",
    pending: "En attente",
    pendingHint: "Rejoindra la liste en ouvrant le site avec cette adresse.",
    cancel: "Annuler l'invitation",
    leave: "Quitter la liste",
    leaveAsk: "Quitter cette liste ? Vous repartirez avec une liste vide ; les articles restent aux autres membres.",
    leaveYes: "Oui, quitter",
    leaveNo: "Annuler",
    close: "Fermer",
    ok: "✓ Invitation enregistrée. La personne rejoint la liste dès qu'elle ouvre le site, connectée avec cette adresse.",
    invalid: "Adresse e-mail invalide.",
    self: "C'est votre propre adresse.",
    already: "Cette personne est déjà dans la liste.",
    error: "Impossible pour le moment, réessayez.",
  },
  he: {
    add: "הוספת חברים",
    manage: "ניהול חברים",
    title: "חברי הרשימה",
    sub: "כל החברים רואים את אותה רשימה, בזמן אמת, ויש להם אותן הרשאות.",
    ph: "כתובת האימייל של האדם",
    invite: "הוספה",
    me: "אתם",
    pending: "ממתין",
    pendingHint: "יצטרף לרשימה כשייכנס לאתר עם כתובת זו.",
    cancel: "ביטול ההזמנה",
    leave: "יציאה מהרשימה",
    leaveAsk: "לצאת מהרשימה? תתחילו עם רשימה ריקה; הפריטים נשארים אצל שאר החברים.",
    leaveYes: "כן, לצאת",
    leaveNo: "ביטול",
    close: "סגירה",
    ok: "✓ ההזמנה נשמרה. האדם יצטרף לרשימה ברגע שייכנס לאתר עם כתובת זו.",
    invalid: "כתובת אימייל לא תקינה.",
    self: "זו הכתובת שלכם.",
    already: "האדם כבר ברשימה.",
    error: "לא ניתן כרגע, נסו שוב.",
  },
};

export function membersLabel(members: Member[], lang: "fr" | "he") {
  const t = T[lang];
  return members.length > 1 ? t.manage : t.add;
}

export default function ShoppingMembers({ lang, members, onClose }: { lang: "fr" | "he"; members: Member[]; onClose: () => void }) {
  const t = T[lang];
  const [mail, setMail] = useState("");
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const send = async () => {
    const v = mail.trim();
    if (!v || busy) return;
    setBusy(true);
    const r: InviteResult = await inviteMember(v);
    setBusy(false);
    if (r === "ok") setMail("");
    setMsg({ text: r === "ok" ? t.ok : t[r], good: r === "ok" });
  };

  const people = members.filter((m) => m.kind === "member").sort((a, b) => Number(b.me) - Number(a.me));
  const pending = members.filter((m) => m.kind === "invite");

  return createPortal(
    <div className="sm-back" onClick={onClose}>
      <div className="sm-box" role="dialog" aria-modal="true" aria-label={t.title} dir={lang === "he" ? "rtl" : "ltr"} onClick={(e) => e.stopPropagation()}>
        <div className="sm-head">
          <h2 className="serif">{t.title}</h2>
          <button type="button" className="sm-x" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>
        <p className="sm-sub">{t.sub}</p>

        <form
          className="sm-add"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            placeholder={t.ph}
            value={mail}
            onChange={(e) => setMail(e.target.value)}
          />
          <button type="submit" disabled={!mail.trim() || busy}>
            {t.invite}
          </button>
        </form>
        {msg && <p className={msg.good ? "sm-msg good" : "sm-msg"}>{msg.text}</p>}

        <ul className="sm-list">
          {people.map((m) => (
            <li key={m.ref}>
              <span className="sm-av">{(m.name || m.email).charAt(0).toUpperCase()}</span>
              <span className="sm-who">
                <b>{m.name || m.email}</b>
                {m.name && <small dir="ltr">{m.email}</small>}
              </span>
              {m.me && <span className="sm-tag">{t.me}</span>}
            </li>
          ))}
          {pending.map((m) => (
            <li key={m.ref} className="wait">
              <span className="sm-av">✉</span>
              <span className="sm-who">
                <b dir="ltr">{m.email}</b>
                <small>
                  {t.pending} · {t.pendingHint}
                </small>
              </span>
              <button type="button" className="sm-rm" aria-label={t.cancel} title={t.cancel} onClick={() => cancelInvite(m.ref)}>
                ×
              </button>
            </li>
          ))}
        </ul>

        {people.length > 1 &&
          (confirmLeave ? (
            <div className="sm-leave-ask">
              <p>{t.leaveAsk}</p>
              <div>
                <button
                  type="button"
                  className="sm-danger"
                  onClick={async () => {
                    await leaveList();
                    onClose();
                  }}
                >
                  {t.leaveYes}
                </button>
                <button type="button" onClick={() => setConfirmLeave(false)}>
                  {t.leaveNo}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="sm-leave" onClick={() => setConfirmLeave(true)}>
              {t.leave}
            </button>
          ))}
      </div>
    </div>,
    document.body,
  );
}
