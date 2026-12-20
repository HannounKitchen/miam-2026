"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Labels = {
  email: string;
  send: string;
  sending: string;
  sentTitle: string;
  sentBody: string;
  other: string;
  google: string;
  or: string;
  error: string;
  errorLink: string;
  privacy: string;
};

export default function LoginForm({
  labels: L,
  next,
  showGoogle,
  linkError,
}: {
  labels: Labels;
  next: string;
  showGoogle: boolean;
  linkError: boolean;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [gErr, setGErr] = useState(false);

  const redirect = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setState("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirect(), shouldCreateUser: true },
    });
    setState(error ? "error" : "sent");
  };

  const google = async () => {
    setGErr(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirect() },
    });
    if (error) setGErr(true);
  };

  if (state === "sent") {
    return (
      <div className="lg-card lg-sent" role="status">
        <div className="lg-mail">✉️</div>
        <h2 className="serif">{L.sentTitle}</h2>
        <p>{L.sentBody.replace("{email}", email.trim())}</p>
        <button type="button" className="lg-link" onClick={() => setState("idle")}>
          {L.other}
        </button>
      </div>
    );
  }

  return (
    <div className="lg-card">
      {linkError && <p className="lg-err">{L.errorLink}</p>}
      {showGoogle && (
        <>
          <button type="button" className="lg-google" onClick={google}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
              <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.600 0-4.800-1.800-5.600-4.100H3.100v2.600A10 10 0 0 0 12 22z" />
              <path fill="#FBBC05" d="M6.400 13.900a6 6 0 0 1 0-3.800V7.500H3.100a10 10 0 0 0 0 9z" />
              <path fill="#EA4335" d="M12 6c1.500 0 2.800.5 3.900 1.500l2.900-2.900A10 10 0 0 0 3.100 7.500l3.300 2.600C7.200 7.800 9.400 6 12 6z" />
            </svg>
            {L.google}
          </button>
          {gErr && <p className="lg-err">{L.error}</p>}
        </>
      )}
      <details className="lg-more">
        <summary>{L.or} {L.email.toLowerCase()}</summary>
      <form onSubmit={sendLink}>
        <label className="lg-lbl" htmlFor="lg-email">{L.email}</label>
        <input
          id="lg-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="prenom@exemple.com"
        />
        <button type="submit" className="lg-send" disabled={state === "sending" || !email.trim()}>
          {state === "sending" ? L.sending : L.send}
        </button>
        {state === "error" && <p className="lg-err">{L.error}</p>}
      </form>
      </details>
      <p className="lg-note">{L.privacy}</p>
    </div>
  );
}
