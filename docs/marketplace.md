# Marketplace submission

App: **Whop Checkout** · Creator: **WhopTools** · Maintainer: **Yaroslav Shmarov**

- Category: Ecommerce
- Pricing: Free (all app features; separate Webflow and Whop charges may apply)
- Visibility: Public listing submitted December 5, 2026; awaiting Webflow review
Canonical origin: `https://wf-checkout.whoptools.com`. The form accepts this
hostname; the rejected `webflow-checkout` hostname remains an alias.

- Homepage: https://wf-checkout.whoptools.com
- Installation: https://wf-checkout.whoptools.com/auth/start
- Documentation: https://wf-checkout.whoptools.com/guide.html
- Privacy: https://wf-checkout.whoptools.com/privacy.html
- Terms: https://wf-checkout.whoptools.com/terms.html
- Published test site: https://whop-commerce-demo.webflow.io
- Reviewer video: https://wf-checkout.whoptools.com/review/
- Support: yshmarov@gmail.com

## Listing copy

Short description: Pick Whop products and plans, then add checkout buttons or embedded payments in the Designer.

Add Whop checkout to your Webflow site without writing code.

Search public Whop products by product or business name, choose a payment plan, and add a checkout button or embedded payment form. You can also paste a Whop checkout link or plan ID, including private and unlisted plans.

Style native checkout buttons in the Designer. Set embedded checkout to light, dark or device appearance, and test with Whop Sandbox before switching to Production. Load and update existing checkout elements while preserving their styles.

Embedded checkout uses Whop's payment components. The app installs a checkout script through Webflow's Custom Code API. Publish your site to apply installation or removal.

All app features are free. Separate Webflow and Whop charges may apply. Whop processes payments and manages its product access; this integration does not create Webflow Ecommerce orders or protect Webflow pages.

Features: Public product and plan picker; Paste checkout links or plan IDs; Native Designer checkout buttons; Embedded Whop payment forms; Sandbox testing and checkout updates.

## Permissions

- `authorized_user:read`: verify Designer identity using `POST /beta/token/resolve` before site actions.
- `sites:read`: list authorized sites using `GET /v2/sites`.
- `custom_code:read`: read applied scripts using `GET /v2/sites/:site_id/custom_code`.
- `custom_code:write`: register the versioned hosted runtime with `POST /v2/sites/:site_id/registered_scripts/hosted`, then apply/remove it using `PUT /v2/sites/:site_id/custom_code`, preserving unrelated scripts.

## Review access

No separate WhopTools credentials, paid tier, or merchant API key are required. Reviewers use their Webflow session and authorize their test site. Sandbox plan: `plan_k93fhdUPKYJH2`. Select Sandbox in the app. All features are free.

The existing sandbox plan belongs to the original test organization. Use **WhopTools** whenever a new sandbox or production Whop organization is needed.

## Submission assets

- `docs/assets/Whop Checkout icon.png`: approved checkout-card logo with the Whop mark, 900×900 opaque PNG below the form's 50 KB limit. Pristine artwork remains in `docs/assets/icon.png` and `docs/assets/brand/`.
- `public/icon.png`: matching 256×256 app icon for Webflow settings.
- Original artwork with and without the Whop mark: `docs/assets/brand/`.
- `docs/assets/marketplace/catalog-picker/01-products.jpg`: Search public products.
- `docs/assets/marketplace/catalog-picker/02-plans.jpg`: Choose a payment plan with its price and billing details.
- `docs/assets/marketplace/catalog-picker/03-paste-link.jpg`: Paste a checkout link or plan ID.
- `docs/assets/marketplace/catalog-picker/04-checkout-types.jpg`: Choose a native button or embedded checkout.
- `site/review/walkthrough.mp4`: 3:50 walkthrough of the uploaded December 3 build, with Kokoro Heart neural narration and current OAuth approval/cancellation captures.
- `site/review/walkthrough.vtt`: English captions.
- `bundle.zip` and `review.zip`: matching private production artifacts; not tracked in Git.

## Current release

The initial Marketplace submission was received on December 5, 2026. The
submitted app source is `36b83deb503d7cc39df41c026576c8e848ef6200`. The
matching service deployment and internal Designer upload passed verification.
Public installation awaits Webflow review. Receipt IDs, artifact checksums and
review correspondence are maintained in the private WhopTools handbook.

Use [the release SOP](releasing.md) for a new build, upload or review response.
The [reviewer-video recipe](reviewer-video.md) preserves the approved narration
and rendering process. Preserve the submitted artifact pair; documentation
updates alone do not require replacing it or starting a new submission.
