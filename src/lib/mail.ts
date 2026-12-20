/** Envoi d'e-mails via Resend (https://resend.com). Sans clé configurée, rien n'est envoyé et on le signale. */
export type MailResult = { sent: true } | { sent: false; reason: "not_configured" | "failed" };

export async function sendMail(to: string, subject: string, text: string, html: string): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, reason: "not_configured" };
  const from = process.env.MAIL_FROM || "Hannoun's Kitchen <onboarding@resend.dev>";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
    });
    return r.ok ? { sent: true } : { sent: false, reason: "failed" };
  } catch {
    return { sent: false, reason: "failed" };
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** E-mail « votre recette est en ligne », avec les modifications éventuelles. */
export function approvalMail(opts: { name: string; title: string; url: string; changes: string[]; message: string }) {
  const hello = opts.name ? `Bonjour ${opts.name},` : "Bonjour,";
  const edited = opts.changes.length > 0;
  const subject = `Votre recette « ${opts.title} » est en ligne`;
  const intro = edited
    ? "Bonne nouvelle : votre recette a été acceptée et publiée sur Hannoun's Kitchen, avec quelques modifications de notre part."
    : "Bonne nouvelle : votre recette a été acceptée et publiée sur Hannoun's Kitchen, telle que vous l'aviez envoyée.";
  const text = [
    hello,
    "",
    intro,
    ...(opts.message ? ["", opts.message] : []),
    ...(edited ? ["", "Modifications apportées :", ...opts.changes.map((c) => `- ${c}`)] : []),
    "",
    `Voir la recette : ${opts.url}`,
    "",
    "Merci pour votre contribution !",
    "Hannoun's Kitchen",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#241c17;max-width:560px">
<p>${esc(hello)}</p><p>${esc(intro)}</p>
${opts.message ? `<p style="background:#fcf3e6;border-radius:10px;padding:10px 14px">${esc(opts.message)}</p>` : ""}
${edited ? `<p><b>Modifications apportées :</b></p><ul>${opts.changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
<p><a href="${esc(opts.url)}" style="display:inline-block;background:#dd6b1f;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:600">Voir la recette</a></p>
<p>Merci pour votre contribution !<br>Hannoun's Kitchen</p></div>`;
  return { subject, text, html };
}
