import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 1600;

/** Réduit la photo (≤ 1600 px, JPEG ~82 %) avant l'envoi : une photo de téléphone de 5 Mo pèse ~300 Ko. */
async function compress(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k);
    const h = Math.round(bmp.height * k);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const out: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.82));
    return out && out.size < file.size ? out : file.size < 6_000_000 ? file : (out ?? file);
  } catch {
    return file;
  }
}

/** Envoie une photo dans Supabase Storage (bucket « recipe-photos », dossier = id de l'utilisateur) → URL publique. */
export async function uploadPhoto(file: Blob, userId: string): Promise<string> {
  const blob = await compress(file);
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const sb = createClient();
  const { error } = await sb.storage
    .from("recipe-photos")
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
  if (error) throw error;
  return sb.storage.from("recipe-photos").getPublicUrl(path).data.publicUrl;
}
