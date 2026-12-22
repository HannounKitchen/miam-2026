"use client";

import { useEffect } from "react";
import { addRecent, type Recent } from "@/lib/recent";

/** Retient la recette ouverte (pas pendant un aperçu ni la visite guidée). */
export default function RecordRecent({ slug, fr, he, cover }: Recent) {
  useEffect(() => {
    if (location.search.includes("preview=") || sessionStorage.getItem("hk_touring")) return;
    addRecent({ slug, fr, he, cover });
  }, [slug, fr, he, cover]);
  return null;
}
