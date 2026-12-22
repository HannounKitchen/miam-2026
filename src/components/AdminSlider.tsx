import FeaturedPicker from "@/components/FeaturedPicker";
import { addFeatured, moveFeatured, removeFeatured, saveSlider } from "@/app/admin/actions";
import type { SliderSettings } from "@/lib/siteSettings";

type Opt = { id: string; title: string };
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

/** Slider « À la une » : replié par défaut, tout tient dans un seul formulaire. */
export default function AdminSlider({
  cfg,
  live,
  saved,
  cats,
  featured,
  candidates,
}: {
  cfg: SliderSettings | null;
  live: boolean;
  saved: boolean;
  cats: { slug: string; name: string }[];
  featured: Opt[];
  candidates: Opt[];
}) {
  const p = cfg?.schedule;
  const catSelect = (name: string, value: string) => (
    <select name={name} defaultValue={value}>
      <option value="">Aucune</option>
      {cats.map((c) => (
        <option key={c.slug} value={c.slug}>{c.name}</option>
      ))}
    </select>
  );
  const daySelect = (name: string, value: number) => (
    <select name={name} defaultValue={value}>
      {DAYS.map((d, i) => (
        <option key={d} value={i}>{d}</option>
      ))}
    </select>
  );
  return (
    <section className="adm-card" id="une">
      <details className="sl-compact" open={saved}>
        <summary>
          <div>
            <h2 className="serif">Slider « À la une »</h2>
            <small>
              {(live ? p?.label_fr : cfg?.label_fr) || "Sans texte"} · {featured.length} recette{featured.length > 1 ? "s" : ""} choisie{featured.length > 1 ? "s" : ""}
              {live && <span className="sl-live">programmation en cours</span>}
            </small>
          </div>
          <span className="sl-open">Modifier</span>
        </summary>
        {saved && <p className="ed-flash">✓ Slider enregistré.</p>}
        {!cfg || !p ? (
          <p className="adm-hint">Les réglages s&apos;activent après la migration 0012.</p>
        ) : (
          <form action={saveSlider}>
            <div className="sl-grid">
              <label><span>Catégorie</span>{catSelect("category", cfg.category ?? "")}</label>
              <label><span>Nombre de recettes</span><input name="count" type="number" min={4} max={24} defaultValue={cfg.count} /></label>
              <label><span>Texte affiché</span><input name="label_fr" defaultValue={cfg.label_fr} maxLength={40} /></label>
              <label><span>En hébreu</span><input name="label_he" dir="rtl" defaultValue={cfg.label_he} maxLength={40} /></label>
            </div>
            <div className="sl-block">
              <label className="sl-check">
                <input type="checkbox" name="p_on" value="1" defaultChecked={p.on} /> Programmation chaque semaine (ex. Shabbat)
              </label>
              <div className="sl-grid">
                <label><span>Du</span>{daySelect("p_from_day", p.fromDay)}</label>
                <label><span>à (heure de Paris)</span><input type="time" name="p_from_time" defaultValue={p.fromTime} /></label>
                <label><span>Au</span>{daySelect("p_to_day", p.toDay)}</label>
                <label><span>à</span><input type="time" name="p_to_time" defaultValue={p.toTime} /></label>
                <label><span>Catégorie</span>{catSelect("p_category", p.category)}</label>
                <span />
                <label><span>Texte affiché</span><input name="p_label_fr" defaultValue={p.label_fr} maxLength={40} /></label>
                <label><span>En hébreu</span><input name="p_label_he" dir="rtl" defaultValue={p.label_he} maxLength={40} /></label>
              </div>
            </div>
            <button className="adm-btn ok sl-save" type="submit">Enregistrer</button>
          </form>
        )}

        <h3 className="sl-sub">Recettes mises en avant à la main</h3>
        {featured.length > 0 && (
          <ol className="sl-feat">
            {featured.map((r, i) => (
              <li key={r.id}>
                <span>{r.title}</span>
                <form action={moveFeatured}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="dir" value="-1" />
                  <button className="adm-ico" type="submit" disabled={i === 0} aria-label="Monter">↑</button>
                </form>
                <form action={moveFeatured}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="dir" value="1" />
                  <button className="adm-ico" type="submit" disabled={i === featured.length - 1} aria-label="Descendre">↓</button>
                </form>
                <form action={removeFeatured}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="adm-ico" type="submit" aria-label="Retirer">×</button>
                </form>
              </li>
            ))}
          </ol>
        )}
        <FeaturedPicker options={candidates} action={addFeatured} />
      </details>
    </section>
  );
}
