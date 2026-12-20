export default function AdminLoading() {
  return (
    <div className="wrap adm" aria-busy="true">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">Chargement…</h1>
      </header>
      <div className="adm-stats">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="st-skel" />
        ))}
      </div>
    </div>
  );
}
