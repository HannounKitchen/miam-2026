import Link from "@/components/Link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import AdminTabs from "@/components/AdminTabs";

export const metadata: Metadata = { title: "Statistiques — Hannoun's Kitchen", robots: { index: false } };
export const dynamic = "force-dynamic";

type Stats = {
  views: number;
  visitors: number;
  sessions: number;
  pages_per_session: number;
  avg_seconds: number;
  logged_visitors: number;
  returning_visitors: number;
  signups_total: number;
  signups_period: number;
  daily: { d: string; views: number; visitors: number }[];
  top_recipes: { slug: string; title: string | null; views: number }[];
  top_favs: { slug: string; title: string; n: number }[];
  sources: { k: string; n: number }[];
  langs: { k: string; n: number }[];
  devices: { k: string; n: number }[];
  // ajoutés par la migration 0013 (absents tant qu'elle n'est pas lancée)
  prev?: { views: number; visitors: number; sessions: number; avg_seconds: number; signups: number } | null;
  hours?: { k: number; n: number }[];
  dows?: { k: number; n: number }[];
  favs_period?: number;
  top_shop?: { slug: string; title: string; n: number }[];
  shop_period?: number;
  searches_total?: number;
  searches_empty?: number;
  top_searches?: { k: string; n: number; empty: boolean }[];
};

const PERIODS = [-1, 7, 30, 90, 0]; // -1 = aujourd'hui, 0 = tout l'historique
const periodLabel = (p: number) => (p === 0 ? "Tout" : p === -1 ? "Aujourd'hui" : `${p} jours`);
const periodParam = (p: number) => (p === 0 ? "tout" : p === -1 ? "jour" : String(p));
const nf = (n: number) => n.toLocaleString("fr-FR");
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)} %` : "—");
const dur = (s: number) => (s <= 0 ? "—" : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`);
const LANG: Record<string, string> = { fr: "Français", he: "Hébreu" };
const DEV: Record<string, string> = { mobile: "Téléphone", desktop: "Ordinateur" };

/** Évolution par rapport à la période précédente de même durée. */
function Delta({ cur, prev }: { cur: number; prev?: number | null }) {
  if (prev == null) return null;
  // rien sur la période précédente (ex. tôt le matin) : la flèche montre quand même la hausse
  if (prev === 0) return cur > 0 ? <em className="dl up">▲ +{cur.toLocaleString("fr-FR")}</em> : <em className="dl flat">= stable</em>;
  const p = Math.round(((cur - prev) / prev) * 100);
  if (p === 0) return <em className="dl flat">= stable</em>;
  return <em className={"dl " + (p > 0 ? "up" : "down")}>{p > 0 ? "▲ +" : "▼ "}{p} %</em>;
}

const DOW = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];

function Bars({ rows, label }: { rows: { k: string; n: number }[]; label?: (k: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="adm-empty">Pas encore de données.</p>;
  return (
    <ul className="st-bars">
      {rows.map((r) => (
        <li key={r.k}>
          <span className="n">{label ? label(r.k) : r.k}</span>
          <span className="bar"><i style={{ width: `${(r.n / max) * 100}%` }} /></span>
          <b>{nf(r.n)}</b>
        </li>
      ))}
    </ul>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  const me = await getAccount();
  if (!me) redirect("/connexion?next=/admin/statistiques");
  if (!isAdmin(me)) redirect("/admin");

  const j = (await searchParams).j;
  const days = j === "tout" ? 0 : j === "jour" ? -1 : PERIODS.includes(Number(j)) ? Number(j) : 30;
  const sb = await createClient();
  const r = await sb.rpc("admin_stats", { p_days: days });
  const st = r.data as Stats | null;

  return (
    <div className="wrap adm">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">Statistiques</h1>
        <p className="pagehead-sub">L&apos;audience du site et la vie des comptes, sur la période choisie.</p>
      </header>
      <AdminTabs active="stats" />

      {!st ? (
        <section className="adm-card">
          <h2 className="serif">Compteur pas encore activé</h2>
          <p className="adm-empty">
            Lancez la migration <b>0009_statistiques.sql</b> dans Supabase (SQL Editor). Les chiffres apparaîtront
            ensuite au fil des visites.
          </p>
        </section>
      ) : (
        <Content st={st} days={days} />
      )}
    </div>
  );
}

function Hist({ rows, every }: { rows: { k: string; n: number }[]; every: number }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <div className="st-hist">
      {rows.map((r, i) => (
        <div key={r.k} className="hc" title={`${r.k} : ${r.n} pages vues`}>
          <i style={{ height: `${Math.max(3, (r.n / max) * 100)}%` }} />
          <small>{i % every === 0 ? r.k : ""}</small>
        </div>
      ))}
    </div>
  );
}

function Content({ st, days }: { st: Stats; days: number }) {
  // Série du graphique : jours sans visite = 0. Sur « Tout », on part de la 1re visite ;
  // au-delà de 120 jours, on regroupe par mois (barres plus lisibles).
  const fmtDay = (dt: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(dt);
  const byDay = new Map(st.daily.map((d) => [d.d, d]));
  const span = days === -1 ? 1 : days > 0 ? days : st.daily.length ? Math.ceil((Date.now() - new Date(st.daily[0].d).getTime()) / 86400000) + 1 : 1;
  let series: { d: string; views: number; visitors: number }[] = [];
  for (let i = span - 1; i >= 0; i--) {
    const key = fmtDay(new Date(Date.now() - i * 86400000));
    series.push(byDay.get(key) ?? { d: key, views: 0, visitors: 0 });
  }
  if (series.length > 120) {
    const months = new Map<string, { d: string; views: number; visitors: number }>();
    for (const s of series) {
      const k = s.d.slice(0, 7);
      const m = months.get(k) ?? { d: k, views: 0, visitors: 0 };
      m.views += s.views;
      m.visitors += s.visitors;
      months.set(k, m);
    }
    series = [...months.values()];
  }
  const maxV = Math.max(1, ...series.map((s) => s.views));
  const newVisitors = st.visitors - st.returning_visitors;

  return (
    <>
      <div className="st-period">
        {PERIODS.map((p) => (
          <Link key={p} href={`/admin/statistiques?j=${periodParam(p)}`} className={p === days ? "on" : undefined}>
            {periodLabel(p)}
          </Link>
        ))}
      </div>

      <h2 className="st-h serif">Audience</h2>
      <div className="adm-stats st-grid">
        <div><b>{nf(st.visitors)}</b><span>visiteurs différents</span><Delta cur={st.visitors} prev={st.prev?.visitors} /></div>
        <div><b>{nf(st.views)}</b><span>pages vues</span><Delta cur={st.views} prev={st.prev?.views} /></div>
        <div><b>{nf(st.sessions)}</b><span>visites</span><Delta cur={st.sessions} prev={st.prev?.sessions} /></div>
        <div><b>{st.pages_per_session || "—"}</b><span>pages par visite</span></div>
        <div><b>{dur(st.avg_seconds)}</b><span>temps moyen par visite</span><Delta cur={st.avg_seconds} prev={st.prev?.avg_seconds} /></div>
        <div><b>{days !== 0 ? nf(newVisitors) : nf(st.visitors)}</b><span>{days !== 0 ? "nouveaux visiteurs" : "visiteurs depuis le début"}</span></div>
        <div><b>{days !== 0 ? nf(st.returning_visitors) : "—"}</b><span>visiteurs qui reviennent</span></div>
      </div>

      {days !== -1 && (
      <section className="adm-card">
        <h2 className="serif">{series.length > 0 && series[0].d.length === 7 ? "Pages vues par mois" : "Pages vues par jour"}</h2>
        <div className="st-chart" role="img" aria-label="Pages vues par jour">
          {series.map((s) => (
            <div key={s.d} className="col" title={`${s.d} : ${s.views} pages vues${s.d.length === 7 ? "" : `, ${s.visitors} visiteurs`}`}>
              <i style={{ height: `${Math.max(2, (s.views / maxV) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="st-axis"><span>{series[0].d}</span><span>{series[series.length - 1].d}</span></div>
      </section>
      )}

      {days !== 0 && st.prev && (
        <p className="st-note">{days === -1 ? "Les flèches comparent avec hier, à la même heure." : `Les flèches comparent avec les ${days} jours précédents.`}</p>
      )}

      {st.hours && st.dows && (
        <div className="st-two">
          <section className="adm-card">
            <h2 className="serif">Heures d&apos;affluence</h2>
            <Hist rows={Array.from({ length: 24 }, (_, h) => ({ k: `${h} h`, n: st.hours!.find((x) => x.k === h)?.n ?? 0 }))} every={3} />
          </section>
          <section className="adm-card">
            <h2 className="serif">Jours de la semaine</h2>
            <Hist rows={DOW.map((d, i) => ({ k: d, n: st.dows!.find((x) => x.k === i + 1)?.n ?? 0 }))} every={1} />
          </section>
        </div>
      )}

      <h2 className="st-h serif">Comptes</h2>
      <div className="adm-stats st-grid">
        <div><b>{nf(st.signups_total)}</b><span>inscrits au total</span></div>
        <div><b>{nf(st.signups_period)}</b><span>nouveaux inscrits{days > 0 ? ` (${days} j)` : days === -1 ? " (aujourd'hui)" : " (depuis le début)"}</span><Delta cur={st.signups_period} prev={st.prev?.signups} /></div>
        <div><b>{pct(st.logged_visitors, st.visitors)}</b><span>des visiteurs se sont connectés</span></div>
        <div><b>{pct(st.signups_period, st.visitors)}</b><span>visiteurs devenus inscrits</span></div>
      </div>

      <div className="st-two">
        <section className="adm-card">
          <h2 className="serif">Recettes les plus vues</h2>
          {st.top_recipes.length === 0 ? (
            <p className="adm-empty">Pas encore de données.</p>
          ) : (
            <Bars
              rows={st.top_recipes.map((x) => ({ k: x.title || x.slug, n: x.views }))}
            />
          )}
        </section>
        <section className="adm-card">
          <h2 className="serif">Recettes les plus mises en favori</h2>
          {st.top_favs.length === 0 ? (
            <p className="adm-empty">Aucun favori pour l&apos;instant.</p>
          ) : (
            <Bars rows={st.top_favs.map((x) => ({ k: x.title, n: x.n }))} />
          )}
        </section>
      </div>

      {st.top_searches && (
        <div className="st-two">
          <section className="adm-card">
            <h2 className="serif">Ce que les visiteurs cherchent</h2>
            {st.top_searches.length === 0 ? (
              <p className="adm-empty">Pas encore de recherche enregistrée.</p>
            ) : (
              <>
                <Bars rows={st.top_searches.map((x) => ({ k: x.empty ? `${x.k} (aucun résultat)` : x.k, n: x.n }))} />
                <p className="adm-hint">
                  {nf(st.searches_total ?? 0)} recherches, dont {nf(st.searches_empty ?? 0)} sans résultat : ce sont des
                  idées de recettes à ajouter.
                </p>
              </>
            )}
          </section>
          <section className="adm-card">
            <h2 className="serif">Favoris et listes de courses</h2>
            <div className="adm-stats st-mini">
              <div><b>{nf(st.favs_period ?? 0)}</b><span>ajouts en favori</span></div>
              <div><b>{nf(st.shop_period ?? 0)}</b><span>recettes mises en liste de courses</span></div>
            </div>
            <h3 className="sl-sub">Les plus ajoutées en liste de courses</h3>
            {(st.top_shop ?? []).length === 0 ? (
              <p className="adm-empty">Aucune pour l&apos;instant.</p>
            ) : (
              <Bars rows={(st.top_shop ?? []).map((x) => ({ k: x.title, n: x.n }))} />
            )}
            <p className="adm-hint">Seuls les membres connectés sont comptés ici : la liste d&apos;un visiteur reste sur son téléphone.</p>
          </section>
        </div>
      )}

      <div className="st-three">
        <section className="adm-card"><h2 className="serif">D&apos;où ils viennent</h2><Bars rows={st.sources} /></section>
        <section className="adm-card"><h2 className="serif">Langue</h2><Bars rows={st.langs} label={(k) => LANG[k] ?? k} /></section>
        <section className="adm-card"><h2 className="serif">Appareil</h2><Bars rows={st.devices} label={(k) => DEV[k] ?? k} /></section>
      </div>
      <p className="st-note">
        Vos propres visites (connecté en administrateur) ne sont pas comptées. Un « visiteur » = un appareil
        (identifiant anonyme gardé 13 mois sur l'appareil). Les statistiques sont conservées sans limite de durée.
      </p>
    </>
  );
}
