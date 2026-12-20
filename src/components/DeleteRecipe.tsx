"use client";

import { useState } from "react";
import { deleteRecipe } from "@/app/admin/actions";

/** Suppression définitive, en deux temps (clic, puis confirmation). Visible seulement pour le super admin. */
export default function DeleteRecipe({ id, title }: { id: string; title: string }) {
  const [ask, setAsk] = useState(false);
  return (
    <section className="adm-card adm-danger">
      <h2 className="serif">Supprimer la recette</h2>
      {!ask ? (
        <>
          <p className="adm-hint">Supprime « {title} » du site, avec ses favoris, ses notes et ses suggestions. Action définitive.</p>
          <button type="button" className="adm-btn no" onClick={() => setAsk(true)}>
            Supprimer cette recette…
          </button>
        </>
      ) : (
        <form action={deleteRecipe} className="adm-del-confirm">
          <input type="hidden" name="id" value={id} />
          <p>
            <b>Supprimer définitivement « {title} » ?</b> Impossible de revenir en arrière.
          </p>
          <div className="adm-acts row">
            <button type="submit" className="adm-btn no">Oui, supprimer définitivement</button>
            <button type="button" className="adm-btn ghost" onClick={() => setAsk(false)}>Annuler</button>
          </div>
        </form>
      )}
    </section>
  );
}
