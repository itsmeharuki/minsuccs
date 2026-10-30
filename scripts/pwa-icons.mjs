// Preserve the supplied logo, including its proportions and colors.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
mkdirSync('public/assets/pwa', { recursive: true });
for (const [name, size, inset] of [['icon-192', 192, 16], ['icon-512', 512, 42], ['icon-maskable', 512, 104], ['apple-touch-icon', 180, 16]]) {
    const logo = await sharp('public/assets/images/ccslogo.png').trim().resize(size - 2 * inset, size - 2 * inset, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 3, background: '#ffffff' } }).composite([{ input: logo, left: inset, top: inset }]).png().toFile(`public/assets/pwa/${name}.png`);
}
