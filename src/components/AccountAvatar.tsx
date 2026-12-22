"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { uploadPhoto } from "@/lib/photoUpload";
import ImageCrop, { AVATAR_RATIOS } from "@/components/ImageCrop";

/** Photo de profil : choisir, recadrer, enregistrer (profiles.avatar_url). */
export default function AccountAvatar({ userId, initial, letter, he }: { userId: string; initial: string | null; letter: string; he: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const save = async (next: string | null) => {
    const { error } = await createClient().from("profiles").update({ avatar_url: next }).eq("id", userId);
    if (error) throw error;
    setUrl(next);
    router.refresh();
  };
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setErr(false);
    try {
      await job();
    } catch {
      setErr(true);
    }
    setBusy(false);
  };

  return (
    <div className="acct-row">
      <span className="ravatar big">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="" referrerPolicy="no-referrer" /> : letter}
      </span>
      <span className="rinfo">
        <b>{he ? "תמונת פרופיל" : "Photo de profil"}</b>
        {busy && <small>{he ? "שומר…" : "Enregistrement…"}</small>}
        {err && <small className="acct-err">{he ? "השמירה נכשלה." : "Enregistrement impossible, réessayez."}</small>}
      </span>
      <label className="pbtn">
        {he ? "שינוי" : "Changer"}
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
      </label>
      {url && (
        <button type="button" className="pbtn" disabled={busy} onClick={() => run(() => save(null))}>
          {he ? "הסרה" : "Retirer"}
        </button>
      )}
      {file && (
        <ImageCrop
          file={file}
          he={he}
          round
          keepWhole={false}
          ratios={AVATAR_RATIOS}
          onCancel={() => setFile(null)}
          onDone={(f) => {
            setFile(null);
            run(async () => save(await uploadPhoto(f, userId)));
          }}
        />
      )}
    </div>
  );
}
