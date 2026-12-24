import { Fragment } from "react";
import Link from "@/components/Link";
import Image from "next/image";
import type { Lang, RecipeCard as RecipeCardData } from "@/lib/types";
import { difficultyLabel, formatTime, pick } from "@/lib/i18n";
import FavStar from "@/components/FavStar";

const FALLBACKS = ["a", "b", "c", "d", "e", "f"];

export default function RecipeCard({
  recipe,
  lang,
  index = 0,
  showServings = false,
  priority = false,
}: {
  recipe: RecipeCardData;
  lang: Lang;
  index?: number;
  showServings?: boolean;
  priority?: boolean;
}) {
  const title = pick(recipe.title_fr, recipe.title_he, lang);
  const total =
    (recipe.prep_time_min ?? 0) + (recipe.cook_time_min ?? 0) + (recipe.rest_time_min ?? 0);
  const time = formatTime(total || null, lang);
  const diff = difficultyLabel(recipe.difficulty, lang);
  const servings =
    showServings && recipe.servings
      ? `${recipe.servings} ${lang === "he" ? "סועדים" : "pers."}`
      : null;
  const meta = [time, diff, servings].filter(Boolean);

  const phClass = `ph ${FALLBACKS[index % FALLBACKS.length]}`;

  return (
    <Link className="card" href={`/recettes/${recipe.slug}`}>
      <div className={phClass}>
        {recipe.cover_image && (
          <Image
            src={recipe.cover_image}
            alt={title}
            fill
            sizes="(max-width:760px) 45vw, 360px"
            quality={65}
            priority={priority}
            style={{ objectFit: "cover" }}
          />
        )}
        {recipe.is_featured && (
          <span className="badge">{lang === "he" ? "מומלץ" : "Coup de cœur"}</span>
        )}
        <FavStar recipeId={recipe.id} label={lang === "he" ? "הוספה למועדפים" : "Ajouter aux favoris"} />
      </div>
      <div className="body">
        <h3 className="serif">{title}</h3>
        <div className="m">
          {meta.map((part, i) => (
            <Fragment key={i}>
              {i > 0 && <span aria-hidden>·</span>}
              <span>{part}</span>
            </Fragment>
          ))}
        </div>
      </div>
    </Link>
  );
}
