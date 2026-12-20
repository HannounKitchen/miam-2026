"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Ligne « Nom » modifiable (met à jour profiles.display_name). */
export default function AccountName({
  userId,
  initial,
  labels,
}: {
  userId: string;
  initial: string;
  labels: { title: string; edit: string; save: string; cancel: string; empty: string; error: string };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState(false);

  const save = async () => {
    const n = draft.trim().slice(0, 200);
    if (!n) return;
    const { error } = await createClient().from("profiles").update({ display_name: n }).eq("id", userId);
    if (error) return setErr(true);
    setErr(false);
    setName(n);
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="acct-row">
      <span className="rinfo">
        <b>{labels.title}</b>
        {editing ? (
          <input
            className="acct-input"
            autoFocus
            value={draft}
            maxLength={200}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
        ) : (
          <small>{name || labels.empty}</small>
        )}
        {err && <small className="acct-err">{labels.error}</small>}
      </span>
      {editing ? (
        <>
          <button type="button" className="pbtn primary" onClick={save}>{labels.save}</button>
          <button type="button" className="pbtn" onClick={() => { setEditing(false); setDraft(name); }}>{labels.cancel}</button>
        </>
      ) : (
        <button type="button" className="pbtn" onClick={() => setEditing(true)}>{labels.edit}</button>
      )}
    </div>
  );
}
