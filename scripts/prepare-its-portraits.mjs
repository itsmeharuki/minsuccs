import { readFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";

// Input: a private JSON map from sourceIndex to the imagegen output file.
// Image edits are produced with imagegen; this step only encodes web-sized assets.
const outputs = JSON.parse(readFileSync(process.argv[2], "utf8"));
const roster = JSON.parse(
    readFileSync("resources/its-officers-supplied.json", "utf8"),
).officers;
mkdirSync("resources/officers/supplied", { recursive: true });
for (const officer of roster) {
    const source = outputs[officer.sourceIndex];
    if (!source)
        throw new Error(`Missing cleaned portrait for ${officer.name}`);
    const metadata = await sharp(source).metadata();
    if (metadata.width !== metadata.height)
        throw new Error(`Expected square portrait: ${officer.name}`);
    await sharp(source)
        .resize({ width: 1080, withoutEnlargement: true })
        .webp({ quality: 90, effort: 6 })
        .toFile(`resources/${officer.photo}`);
    console.log(`Prepared ${officer.photo}`);
}
