// Writes resized WebP/AVIF derivatives of the supplied images. Originals stay untouched.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const source = "public/assets/images";
const out = `${source}/optimized`;
mkdirSync(out, { recursive: true });

// Email clients: compact PNG with a white background, embedded via CID.
await sharp(`${source}/ccslogo.png`)
    .trim()
    .resize(240, 240, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .png({ compressionLevel: 9 })
    .toFile("resources/images/ccs-email-logo.png");

// Supplied homepage models: preserve transparency and frame both people at the waist.
await sharp("public/images/ccs model.png")
    .extract({ left: 140, top: 0, width: 800, height: 790 })
    .webp({ quality: 85, alphaQuality: 95 })
    .toFile(`${out}/ccs-models-800.webp`);

for (const width of [768, 1280, 1920, 2560]) {
    const photo = sharp(`${source}/campus-background.jpg`).resize({ width });
    await photo
        .clone()
        .webp({ quality: 72 })
        .toFile(`${out}/campus-${width}.webp`);
    await photo
        .clone()
        .avif({ quality: 50 })
        .toFile(`${out}/campus-${width}.avif`);
}
for (const [file, name] of [
    ["ccslogo.png", "ccs-logo"],
    ["school logo.webp", "school-seal"],
]) {
    for (const width of [128, 256, 512]) {
        await sharp(`${source}/${file}`)
            .resize({ width })
            .webp({ quality: 90 })
            .toFile(`${out}/${name}-${width}.webp`);
    }
}

// Dean portrait: background-removed cutout kept in resources/images (not served directly).
for (const width of [480, 800]) {
    await sharp("resources/images/dean-cutout.png")
        .trim()
        .resize({ width })
        .webp({ quality: 82, alphaQuality: 90 })
        .toFile(`${out}/dean-${width}.webp`);
}
