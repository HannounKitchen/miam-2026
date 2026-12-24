import Link from "@/components/Link";
import Image from "next/image";
import {
  getFeaturedRecipes,
  getLatestRecipes,
  getPopularRecipes,
  getCategories,
  getCategoryCounts,
  getRecipesByCategory,
  hasRealPhoto,
} from "@/lib/recipes";
import { getSliderSettings } from "@/lib/siteSettings";
import { langAlternates } from "@/lib/langPath";
import { getLang, uiStrings, pick } from "@/lib/i18n";
import RecipeCard from "@/components/RecipeCard";
import Rail from "@/components/Rail";
import HomeFavorites from "@/components/HomeFavorites";
import HomeRecent from "@/components/HomeRecent";
import RandomButton from "@/components/RandomButton";
import TourButton from "@/components/TourButton";
import { mergeHolidays } from "@/lib/holidays";
import { categoryIcon } from "@/lib/categoryIcons";

// adresse officielle de la page (le reste des métadonnées vient du layout)
export async function generateMetadata() {
  const lang = await getLang();
  return { alternates: langAlternates("/", lang) };
}

export default async function Home() {
  const lang = await getLang();
  const s = uiStrings(lang);
  const [featured, latest, popular, categories, counts] = await Promise.all([
    getFeaturedRecipes(24),
    getLatestRecipes(6),
    getPopularRecipes(8),
    getCategories(),
    getCategoryCounts(),
  ]);

  // Slider : recettes choisies à la main (en tête, mises en avant) + recettes au hasard de la catégorie choisie
  const slider = await getSliderSettings();
  // pendant une programmation (ex. Shabbat), seules les recettes de sa catégorie sont montrées
  let railRecipes = slider?.scheduled ? [] : featured.slice(0, slider?.count ?? 12);
  if (slider?.category) {
    const pool = (await getRecipesByCategory(slider.category, 80)).filter((r) => hasRealPhoto(r.cover_image) && !featured.some((f) => f.id === r.id));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    railRecipes = [...railRecipes, ...pool.slice(0, Math.max(slider.count - railRecipes.length, 0))];
  }
  const season = slider ? ((lang === "he" ? slider.label_he : slider.label_fr) || slider.label_fr) : "";

  const courses = categories.filter((c) => c.type === "course" && (counts[c.id] ?? 0) > 0);
  const holidayTiles = mergeHolidays(
    categories.filter((c) => c.type === "holiday"),
    counts,
  );

  // slugs pour le bouton « au hasard »
  const randomSlugs = Array.from(
    new Set([...featured, ...popular, ...latest].map((r) => r.slug)),
  );

  return (
    <div className="wrap">
      {/* titre principal, pour Google et les lecteurs d'écran (invisible à l'œil) */}
      <h1 className="visually-hidden">
        {lang === "he" ? "Hannoun's Kitchen — מתכוני בישול משפחתיים" : "Hannoun's Kitchen — recettes de cuisine familiale"}
      </h1>

      {/* Accroche */}
      <div className="welcome">
        <div className="intro">
          <span className="kicker">{s["brand.tagline_kicker"]}</span>
          <p>{s["home.tagline"]}</p>
        </div>
        <div className="welcome-actions">
          <Link className="wbtn primary" href="/categories">
            {s["home.browse"]}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          {randomSlugs.length > 0 && (
            <RandomButton slugs={randomSlugs} label={s["home.random"]} />
          )}
          <TourButton label={lang === "he" ? "סיור מודרך" : "Visite guidée"} />
        </div>
      </div>

      {/* À la une — slider qui défile tout seul (drift) */}
      {railRecipes.length > 0 && (
        <div className="feat">
          <div className="top">
            <div className="ttl">
              <h2 className="serif">{s["home.featured"]}</h2>
            </div>
            <span className="theme">
              <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" />
              </svg>
              {season || s["season.pourim"]}
            </span>
          </div>
          <Rail drift>
            {railRecipes.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} lang={lang} index={i} showServings priority={i < 2} />
            ))}
          </Rail>
        </div>
      )}

      {/* Dernières recettes vues sur cet appareil */}
      <HomeRecent lang={lang} />

      {/* Mes recettes favorites — petites tuiles, nombre limité */}
      <HomeFavorites lang={lang} />

      {/* Dernières recettes */}
      {latest.length > 0 && (
        <div className="sec">
          <div className="head">
            <h2 className="serif">{s["home.latest"]}</h2>
            <Link href="/recherche">{s["home.seeAll"]}</Link>
          </div>
          <div className="grid">
            {latest.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Parcourir par catégorie */}
      {courses.length > 0 && (
        <div className="sec">
          <div className="head">
            <h2 className="serif">{s["home.byCategory"]}</h2>
          </div>
          <div className="cats">
            {courses.map((c) => {
              const name = pick(c.name_fr, c.name_he, lang);
              const n = counts[c.id] ?? 0;
              return (
                <Link
                  className={c.cover_image ? "cat has" : "cat"}
                  key={c.id}
                  href={`/categories/${c.slug}`}
                  style={c.cover_image ? ({ "--bg": `url("${c.cover_image}")` } as React.CSSProperties) : undefined}
                >
                  <div>
                    {name}
                    <small>
                      {n} {s["unit.recipesCount"]}
                    </small>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* À propos */}
      <div className="about">
        <div className="about-txt">
          <span className="kicker">{s["about.kicker"]}</span>
          <h2 className="serif">{s["about.title"]}</h2>
          <p>{s["about.body"]}</p>
          <Link className="about-link" href="/a-propos">
            {s["about.link"]}
          </Link>
        </div>
        <div className="about-photo">
          <Image
            src="/img/famille-cuisine.jpg"
            alt={s["about.title"]}
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
            style={{ objectFit: "cover", objectPosition: "center 18%" }}
          />
        </div>
      </div>

      {/* Cuisiner pour les fêtes — toutes les fêtes, même sans recette */}
      <div className="sec fetes">
        <div className="head">
          <h2 className="serif">{s["home.holidays"]}</h2>
        </div>
        <div className="fete-row">
          {holidayTiles.map((h) => (
            <Link className="fete" key={h.slug} href={`/categories/${h.slug}`}>
              <span className="femoji">{h.emoji}</span>
              <span className="fname">{lang === "he" ? h.name_he : h.name_fr}</span>
              <small>
                {h.count} {s["unit.recipesCount"]}
              </small>
            </Link>
          ))}
        </div>
      </div>

      {/* Les plus appréciées — lecture auto */}
      {popular.length > 0 && (
        <div className="sec">
          <div className="head">
            <h2 className="serif">{s["home.popular"]}</h2>
            <Link href="/recherche">{s["home.seeAll"]}</Link>
          </div>
          <div className="secsub">{s["home.popularSub"]}</div>
          <Rail drift>
            {popular.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
            ))}
          </Rail>
        </div>
      )}
    </div>
  );
}
