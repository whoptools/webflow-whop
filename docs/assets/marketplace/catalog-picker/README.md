# Product picker Marketplace screenshots

Prepared locally for the branding revision of the public product and plan picker. All four JPEGs are
1280×846 and below the Marketplace form’s 2 MB per-image limit.

| File | Feature |
| --- | --- |
| `01-products.jpg` | Search public products by product or business name. |
| `02-plans.jpg` | Pick a plan with its price, interval and trial details. |
| `03-paste-link.jpg` | Keep checkout-link and plan-ID entry for private/unlisted plans. |
| `04-checkout-types.jpg` | Choose a native button or embedded checkout. |

These are actual browser captures of the app interface, composed with
Frosted tokens, self-hosted Inter and the orange checkout-card icon. Catalog
examples come from the separate localhost-only preview server and are labelled
“Example catalog · Sandbox” in each final image. The originals are in `captures/`;
the generated layout HTML is in `previews/`. No UI has been painted over a screenshot.

To reproduce:

```sh
PUBLIC_URL=http://127.0.0.1:4325 npm run build
PORT=4325 npm run preview:catalog
# In the browser, search Creator and capture the product list, select
# Creator Community / Monthly, then capture plans and embedded settings.
# Capture Paste a link with the example sandbox link and button label.
node scripts/marketplace-media.mjs
```

Open `/marketplace-preview/01-products` through `/marketplace-preview/04-checkout-types`
on the preview server. Save full-page browser captures at 1280×846. The crop
coordinates in `scripts/marketplace-media.mjs` reference the 1264 px-wide source
captures. `system-themes.jpg` and `narrow-plans.jpg` in `captures/` are local QA
proof, not listing images.

The original Marketplace screenshots and frozen ZIPs document the initial submission. Use the revised screenshots with the matching build and its new Preflight receipt.
