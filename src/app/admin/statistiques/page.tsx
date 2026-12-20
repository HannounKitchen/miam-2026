import Link from "next/link";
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
};

const PERIODS = [7, 30, 90, 0]; // 0 = tout l'historique
const periodLabel = (p: number) => (p === 0 ? "Tout" : `${p} jours`);
const periodParam = (p: number) => (p === 0 ? "tout" : String(p));
const nf = (n: number) => n.toLocaleString("fr-FR");
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)} %` : "—");
const dur = (s: number) => (s <= 0 ? "—" : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`);
const LANG: Record<string, string> = { fr: "Français", he: "Hébreu" };
const DEV: Record<string, string> = { mobile: "Téléphone", desktop: "Ordinateur" };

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
  const days = j === "tout" ? 0 : PERIODS.includes(Number(j)) ? Number(j) : 30;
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

function Content({ st, days }: { st: Stats; days: number }) {
  // Série du graphique : jours sans visite = 0. Sur « Tout », on part de la 1re visite ;
  // au-delà de 120 jours, on regroupe par mois (barres plus lisibles).
  const fmtDay = (dt: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(dt);
  const byDay = new Map(st.daily.map((d) => [d.d, d]));
  const span = days > 0 ? days : st.daily.length ? Math.ceil((Date.now() - new Date(st.daily[0].d).getTime()) / 86400000) + 1 : 1;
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
        <div><b>{nf(st.visitors)}</b><span>visiteurs différents</span></div>
        <div><b>{nf(st.views)}</b><span>pages vues</span></div>
        <div><b>{nf(st.sessions)}</b><span>visites</span></div>
        <div><b>{st.pages_per_session || "—"}</b><span>pages par visite</span></div>
        <div><b>{dur(st.avg_seconds)}</b><span>temps moyen par visite</span></div>
        <div><b>{days > 0 ? nf(newVisitors) : nf(st.visitors)}</b><span>{days > 0 ? "nouveaux visiteurs" : "visiteurs depuis le début"}</span></div>
        <div><b>{days > 0 ? nf(st.returning_visitors) : "—"}</b><span>visiteurs qui reviennent</span></div>
      </div>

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

      <h2 className="st-h serif">Comptes</h2>
      <div className="adm-stats st-grid">
        <div><b>{nf(st.signups_total)}</b><span>inscrits au total</span></div>
        <div><b>{nf(st.signups_period)}</b><span>nouveaux inscrits{days > 0 ? ` (${days} j)` : " (depuis le début)"}</span></div>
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
          <h2 className="serif">Recettes les plus en favori</h2>
          {st.top_favs.length === 0 ? (
            <p className="adm-empty">Aucun favori pour l&apos;instant.</p>
          ) : (
            <Bars rows={st.top_favs.map((x) => ({ k: x.title, n: x.n }))} />
          )}
        </section>
      </div>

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
