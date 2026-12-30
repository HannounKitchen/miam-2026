// Fabrique les écrans de démarrage iOS (fond crème + logo) : node scripts/ecrans-demarrage.mjs
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const list = readFileSync("src/lib/splash.ts", "utf8").matchAll(/\[(\d+), (\d+), (\d)\]/g);
mkdirSync("public/splash", { recursive: true });
for (const [, w, h, r] of list) {
  const [W, H] = [w * r, h * r];
  const logo = await sharp("public/logo.png").resize(Math.round(W * (W > 1400 ? 0.28 : 0.46))).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#fcf9f4" } })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ palette: true })
    .toFile(`public/splash/${W}x${H}.png`);
}
