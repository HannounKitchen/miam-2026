"use client";

/** Lien interne : quand le site est en hébreu, les pages publiques pointent vers leur adresse /he/…. */
import NextLink from "next/link";
import { createContext, useContext, type ComponentProps } from "react";
import { langPath } from "@/lib/langPath";
import type { Lang } from "@/lib/types";

const LangContext = createContext<Lang>("fr");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = useContext(LangContext);
  const to = typeof href === "string" && href.startsWith("/") ? langPath(href, lang) : href;
  return <NextLink href={to} {...rest} />;
}
