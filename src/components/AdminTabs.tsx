import Link from "next/link";

export default function AdminTabs({ active }: { active: "gestion" | "stats" }) {
  return (
    <nav className="adm-tabs" aria-label="Sections de l'administration">
      <Link href="/admin" className={active === "gestion" ? "on" : undefined}>Gestion</Link>
      <Link href="/admin/statistiques" className={active === "stats" ? "on" : undefined}>Statistiques</Link>
    </nav>
  );
}
