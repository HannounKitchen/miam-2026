import Link from "@/components/Link";

export default function AdminTabs({ active }: { active: "gestion" | "stats" | "dico" }) {
  return (
    <nav className="adm-tabs" aria-label="Sections de l'administration">
      <Link href="/admin" className={active === "gestion" ? "on" : undefined}>Gestion</Link>
      <Link href="/admin/statistiques" className={active === "stats" ? "on" : undefined}>Statistiques</Link>
      <Link href="/admin/dictionnaire" className={active === "dico" ? "on" : undefined}>Dictionnaire</Link>
    </nav>
  );
}
