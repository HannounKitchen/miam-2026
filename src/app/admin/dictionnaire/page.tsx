import Link from "@/components/Link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAccount, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import AdminTabs from "@/components/AdminTabs";
import type { GlossEntry } from "@/lib/glossary";
import { saveEntry, deleteEntry } from "./actions";

export const metadata: Metadata = { title: "Dictionnaire — Hannoun's Kitchen", robots: { index: false } };
export const dynamic = "force-dynamic";

const MSG: Record<string, string> = {
  ajoute: "✓ Mot ajouté.",
  modifie: "✓ Mot modifié.",
  supprime: "✓ Mot supprimé.",
  vide: "Le mot et son explication en français sont obligatoires.",
  erreur: "L'enregistrement a échoué.",
};

function Fields({ e }: { e?: GlossEntry }) {
  return (
    <div className="dico-fields">
      {e && <input type="hidden" name="id" value={e.id} />}
      <label>
        <span>Mot (français)</span>
        <input name="term_fr" defaultValue={e?.term_fr ?? ""} maxLength={80} placeholder="Émincer" required />
      </label>
      <label>
        <span>Autres formes à reconnaître (séparées par des virgules)</span>
        <input name="variants_fr" defaultValue={e?.variants_fr ?? ""} maxLength={600} placeholder="émincer, émincé, émincés, émincez" />
      </label>
      <label>
        <span>Explication (français)</span>
        <textarea name="def_fr" defaultValue={e?.def_fr ?? ""} maxLength={800} rows={3} placeholder="Couper en lamelles fines et régulières." required />
      </label>
      <label>
        <span>Mot en hébreu</span>
        <input name="term_he" dir="rtl" defaultValue={e?.term_he ?? ""} maxLength={80} />
      </label>
      <label>
        <span>Formes en hébreu à reconnaître (virgules)</span>
        <input name="variants_he" dir="rtl" defaultValue={e?.variants_he ?? ""} maxLength={600} />
      </label>
      <label>
        <span>Explication (hébreu)</span>
        <textarea name="def_he" dir="rtl" defaultValue={e?.def_he ?? ""} maxLength={800} rows={3} />
      </label>
    </div>
  );
}

export default async function DictionnairePage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const me = await getAccount();
  if (!me) redirect("/connexion?next=/admin/dictionnaire");
  if (!isAdmin(me)) redirect("/admin");
  const sb = await createClient();
  const r = await sb.from("glossary").select("id,term_fr,variants_fr,def_fr,term_he,variants_he,def_he").order("term_fr");
  const missing = !!r.error;
  const entries = (r.data ?? []) as GlossEntry[];
  const sp = await searchParams;

  return (
    <div className="wrap adm">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">Dictionnaire de cuisine</h1>
        <p className="pagehead-sub">
          Chaque mot de cette liste est expliqué automatiquement dans les étapes des recettes : souligné en pointillés
          (explication au toucher) et, la première fois dans la recette, une petite ligne grise sous l&apos;étape.
        </p>
      </header>

      <AdminTabs active="dico" />

      {sp.r && MSG[sp.r] && <p className="ed-flash">{MSG[sp.r]}</p>}

      {missing ? (
        <p className="adm-hint">
          Le dictionnaire s&apos;active après la migration 0020 (fichier <code>supabase/migrations/0020_dictionnaire.sql</code> à
          lancer dans le SQL Editor de Supabase).
        </p>
      ) : (
        <>
          <section className="adm-card">
            <h2 className="serif">Ajouter un mot</h2>
            <form action={saveEntry} className="dico-form">
              <Fields />
              <button className="adm-btn ok" type="submit">Ajouter au dictionnaire</button>
            </form>
          </section>

          <section className="adm-card">
            <h2 className="serif">Mots du dictionnaire <em>{entries.length}</em></h2>
            {entries.length === 0 ? (
              <p className="adm-empty">Aucun mot pour l&apos;instant.</p>
            ) : (
              <ul className="adm-list dico-list">
                {entries.map((e) => (
                  <li key={e.id}>
                    <details className="dico-item">
                      <summary>
                        <b>{e.term_fr}</b>
                        <small>{e.def_fr}</small>
                      </summary>
                      <form action={saveEntry} className="dico-form">
                        <Fields e={e} />
                        <div className="adm-acts row">
                          <button className="adm-btn ok" type="submit">Enregistrer</button>
                          <button className="adm-btn no" type="submit" formAction={deleteEntry}>Supprimer</button>
                        </div>
                      </form>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      <p className="adm-hint"><Link href="/admin">← Retour à la gestion</Link></p>
    </div>
  );
}
