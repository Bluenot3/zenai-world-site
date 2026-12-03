import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";

// Display derivatives only: keep the generated transparent masters intact.
const manifest = JSON.parse(await readFile("design/flow-artwork-manifest.json", "utf8"));
await mkdir("public/media", { recursive: true });
for (const asset of manifest.assets) {
  const meta = await sharp(asset.master).metadata();
  if (!meta.hasAlpha) throw new Error(`${asset.kind} must retain transparency`);
  const corner = await sharp(asset.master).extract({ left: 0, top: 0, width: 1, height: 1 }).ensureAlpha().raw().toBuffer();
  if (corner[3] > 4) throw new Error(`${asset.kind} has an opaque exterior`);
  const sizes = [];
  for (const width of asset.widths) {
    const target = `public/media/zen-flow-${asset.kind}-v2-${width}.webp`;
    const image = await sharp(asset.master).resize(width, width, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: width >= 512 ? 96 : 89, alphaQuality: 100, effort: 6 }).toFile(target);
    const avif = await sharp(asset.master).resize(width, width, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .avif({ quality: width >= 512 ? 78 : 65, effort: width >= 512 ? 1 : 5, chromaSubsampling: "4:4:4" }).toFile(target.replace(".webp", ".avif"));
    sizes.push({ width, webpBytes: image.size, avifBytes: avif.size });
  }
  console.log(JSON.stringify({ kind: asset.kind, master: asset.master, variants: sizes }));
}
