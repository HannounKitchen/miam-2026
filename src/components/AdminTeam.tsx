import { setTeamRole } from "@/app/admin/actions";

export type TeamMember = { email: string; name: string | null; role: "admin" | "super_admin" };

/** Qui est admin : liste, ajout par adresse e-mail, retrait (super admin seulement). */
export default function AdminTeam({ members, flag }: { members: TeamMember[] | null; flag?: string }) {
  const msg: Record<string, string> = {
    ok: "✓ Équipe mise à jour.",
    introuvable: "Aucun compte avec cette adresse : la personne doit d'abord se connecter une fois sur le site.",
    erreur: "La modification a échoué.",
  };
  return (
    <section className="adm-card" id="equipe">
      <h2 className="serif">Mes admins</h2>
      {flag && msg[flag] && <p className="ed-flash">{msg[flag]}</p>}
      {!members ? (
        <p className="adm-hint">Cette section s&apos;active après la migration 0026.</p>
      ) : (
        <>
          <ul className="adm-list compact">
            {members.map((m) => (
              <li key={m.email}>
                <div className="adm-main">
                  <b>{m.name || m.email}</b>
                  <small>{m.email} · {m.role === "super_admin" ? "super admin" : "admin"}</small>
                </div>
                {m.role === "admin" && (
                  <div className="adm-acts row">
                    <form action={setTeamRole}>
                      <input type="hidden" name="email" value={m.email} />
                      <input type="hidden" name="role" value="member" />
                      <button className="adm-btn ghost" type="submit">Retirer</button>
                    </form>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <form action={setTeamRole} className="team-add">
            <input type="email" name="email" required placeholder="Adresse e-mail du futur admin" />
            <input type="hidden" name="role" value="admin" />
            <button className="adm-btn ok" type="submit">Nommer admin</button>
          </form>
        </>
      )}
    </section>
  );
}
