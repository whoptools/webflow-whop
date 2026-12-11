import { mkdir, writeFile } from 'node:fs/promises';
import { URL } from 'node:url';

const root = new URL('../docs/assets/marketplace/catalog-picker/', import.meta.url);
await mkdir(new URL('previews/', root), { recursive: true });
const scenes = [
  { file: '01-products', eyebrow: 'PRODUCT PICKER', title: 'Find a product.<br>Keep designing.', description: 'Search public Whop products by name or business. Pick the right one without copying IDs.', capture: 'products.jpg', top: 212, height: 510 },
  { file: '02-plans', eyebrow: 'PAYMENT PLANS', title: 'The right plan.<br>At a glance.', description: 'See prices, billing intervals and trial details. Choose the plan you want to sell.', capture: 'plans.jpg', top: 212, height: 510 },
  { file: '03-paste-link', eyebrow: 'CHECKOUT LINKS', title: 'Have a link?<br>Paste it here.', description: 'Use an existing checkout link or plan ID. Private and unlisted plans work here too.', capture: 'paste-link.jpg', top: 212, height: 557 },
  { file: '04-checkout-types', eyebrow: 'BUTTONS & EMBEDS', title: 'Your checkout.<br>Your layout.', description: 'Add a native Webflow button or configure an embedded checkout. Choose its appearance right in the app.', capture: 'embedded.jpg', top: 706, height: 428 },
];
for (const scene of scenes) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${scene.eyebrow} · Embedded Checkout by WhopTools</title><link rel="stylesheet" href="/extension/whoptools/whoptools.css"><style>
*{box-sizing:border-box}html,body{margin:0;width:1280px;height:846px;overflow:hidden}body{font-family:var(--wt-font);background:var(--wt-background);color:var(--wt-text)}main{position:relative;width:1280px;height:846px}.brand{position:absolute;top:64px;left:72px;display:flex;align-items:center;gap:14px;font-size:18px;font-weight:600}.brand img{width:48px;height:48px;border-radius:4px}.copy{position:absolute;left:72px;top:240px;width:500px}.eyebrow{font-size:14px;font-weight:600;letter-spacing:.1em;color:var(--wt-muted);margin:0 0 24px}h1{font-size:58px;font-weight:600;letter-spacing:-.045em;line-height:1.08;margin:0 0 28px}.description{font-size:22px;line-height:1.55;color:var(--wt-muted);max-width:440px;margin:0}.shot{position:absolute;left:696px;top:${Math.round((846 - scene.height) / 2)}px;width:512px;height:${scene.height}px;overflow:hidden;border:1px solid var(--wt-border);border-radius:8px;background:#111}.shot img{position:absolute;max-width:none;width:1264px;left:-376px;top:-${scene.top}px}footer{position:absolute;left:72px;right:72px;bottom:48px;display:flex;align-items:center;justify-content:space-between;font-size:14px;color:var(--wt-muted)}footer strong{font-weight:600;color:var(--wt-text)}
</style></head><body><main><div class="brand"><img src="/extension/icon.png" alt=""><span>Embedded Checkout by WhopTools</span></div><div class="copy"><p class="eyebrow">${scene.eyebrow}</p><h1>${scene.title}</h1><p class="description">${scene.description}</p></div><div class="shot"><img src="../captures/${scene.capture}" alt="Embedded Checkout by WhopTools interface with example catalog data"></div><footer><strong>WhopTools</strong><span>Example catalog · Sandbox</span></footer></main></body></html>`;
  await writeFile(new URL(`previews/${scene.file}.html`, root), html);
}
