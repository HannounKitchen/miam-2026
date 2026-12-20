"use client";

import { useState } from "react";

/** Modération : la recette telle qu'elle s'affichera sur le site, ou l'éditeur, au même endroit de la page (sans rechargement).
 *  Les deux restent montés : ce qui est tapé dans l'éditeur n'est pas perdu quand on repasse en « Affichage normal ». */
export default function ModerationShell({
  view,
  editor,
  approve,
}: {
  view: React.ReactNode;
  editor: React.ReactNode;
  approve: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <button
        type="button"
        className={"mod-toggle" + (editing ? " on" : "")}
        onClick={() => setEditing((v) => !v)}
        aria-pressed={editing}
      >
        {editing ? "👁 Affichage normal" : "✎ Modifier"}
      </button>
      <div hidden={editing}>{view}</div>
      <div hidden={!editing}>{editor}</div>
      {!editing && approve}
    </>
  );
}
