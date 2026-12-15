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
    if (!mobile) return; // ordinateur : le lien normal (nouvel onglet) fait le travail
    e.preventDefault();
    const t = Date.now();
    window.location.href = `whatsapp://send?text=${text}`;
    // Si l'appli ne s'est pas ouverte (la page reste visible), on bascule sur le lien web
    window.setTimeout(() => {
      if (!document.hidden && Date.now() - t < 3000) window.location.href = web;
    }, 1400);
  };

  return (
    <a className="sharebtn" href={web} target="_blank" rel="noopener" title={title} onClick={onClick}>
      {children}
      <span>{label}</span>
    </a>
  );
}
