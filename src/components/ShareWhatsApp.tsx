"use client";

import type { ReactNode } from "react";

/** Bouton « Partager sur WhatsApp ».
 *  Téléphone : ouvre directement l'appli WhatsApp sur le choix du contact (schéma natif, sans page
 *  intermédiaire du navigateur) ; repli sur le lien web si l'appli ne s'ouvre pas.
 *  Ordinateur : lien web WhatsApp dans un nouvel onglet. */
export default function ShareWhatsApp({
  text,
  title,
  label,
  children,
}: {
  text: string; // message déjà encodé (encodeURIComponent)
  title: string;
  label: string;
  children: ReactNode;
}) {
  const web = `https://wa.me/?text=${text}`;

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const mobile = /android|iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!mobile) return; // ordinateur : le lien normal s'ouvre dans un nouvel onglet
    e.preventDefault();
    // Téléphone : l'appli WhatsApp prend la main (choix du contact) ; la recette reste intacte derrière.
    let left = false;
    const mark = () => {
      left = true;
    };
    window.addEventListener("pagehide", mark, { once: true });
    document.addEventListener("visibilitychange", mark, { once: true });
    window.addEventListener("blur", mark, { once: true });
    window.location.href = `whatsapp://send?text=${text}`;
    // Seulement si l'appli ne s'est vraiment pas ouverte : le lien web, dans un AUTRE onglet
    window.setTimeout(() => {
      if (!left && !document.hidden) window.open(web, "_blank", "noopener");
    }, 2500);
  };

  return (
    <a className="sharebtn" href={web} target="_blank" rel="noopener" title={title} onClick={onClick}>
      {children}
      <span>{label}</span>
    </a>
  );
}
