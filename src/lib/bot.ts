/** Robots (Google, PageSpeed, Lighthouse…) : on ne leur montre ni choix de langue, ni visite guidée, ni bannière d'installation. */
export const isBot = () => typeof navigator !== "undefined" && /bot|crawl|spider|lighthouse|pagespeed|headlesschrome|gtmetrix|slurp/i.test(navigator.userAgent || "");
