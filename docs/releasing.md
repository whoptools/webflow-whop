# Webflow release and Marketplace SOP

For unchanged submission status, read the private handbook's **Webflow
Marketplace** reference first. Do not rebuild, upload or submit again merely to
resume a chat. Current listing copy and asset paths are in [marketplace.md](marketplace.md).

## Build a new release

1. Use a clean checkout of the intended source revision and Node 22. Preserve
   `https://wf-checkout.whoptools.com` as the service origin. The hostname
   containing `webflow-checkout` was rejected by the submission form.
2. Run the actual checks and build both packages from the same working tree:

   ```sh
   npm ci
   npm run typecheck
   npm run lint
   npm test
   python3 deploy/test_deployment.py
   PUBLIC_URL=https://wf-checkout.whoptools.com npm run bundle
   npm run review
   shasum -a 256 bundle.zip review.zip
   ```

3. Freeze copies outside the checkout, with source SHA, build origin, file sizes
   and checksums. ZIP timestamps can change hashes even for identical source;
   preserve the actual submitted files. Keep `review.zip` and source maps
   private. The ordinary CI bundle uses localhost and is unsuitable for upload.
4. Follow [the deployment runbook](hetzner.md). Main pushes deploy the service
   after CI; verify the exact revision and public/sibling health. Deployment
   does not upload the Designer extension. Retain old content-addressed runtime
   scripts and the existing database/encryption key.

## Designer and assets

1. Upload the frozen `bundle.zip` to the existing Webflow app for internal
   workspace testing. Include source SHA and both hashes in version notes.
2. Launch **Launch App**, not a development URL. Confirm the new installed
   extension URL. Test public product search/plan selection, pasted links,
   environment reset, button/embed insert/load/update, existing style
   preservation, OAuth approve/cancel and site connection. Use a dedicated
   Sandbox site; remove temporary test elements afterward.
3. When UI changed, refresh the four 1280×846 screenshots and their alt text.
   [Screenshot sources](assets/marketplace/catalog-picker/README.md) include a
   labelled example catalog. Preserve both original logo variants in
   `docs/assets/brand/`.
4. Use [the reviewer-video recipe](reviewer-video.md). Show current installation,
   OAuth approval and denial, setup, main features and published Sandbox output.
   Listing promo video and the 2–5 minute reviewer walkthrough are separate
   fields. Verify reviewer playback and public access before submission.

## Preflight and submission

1. In **App Review Preflight** in the Designer, select the exact frozen bundle
   and matching review ZIP. Run it; retain its receipt and findings. Review
   evidence against source before changing code: bundled framework code and
   license comments can trigger advisories. Record real limitations honestly.
2. Use the existing app/client and minimum configured scopes. Use
   [marketplace.md](marketplace.md) for copy, support URLs, pricing, test plan and
   assets. All app features are free; merchant product pricing is separate.
3. Attach icon, four screenshots/alt text and the matching private review ZIP.
   Enter the Preflight receipt, video link and concise source-based review
   notes. Uploaded files may not survive a form reload.
4. Obtain required action-time agreement/access confirmation, submit once and
   verify **Your submission has been received** with a reference ID. Save the
   confirmation and manifest privately. A click or an upload is not a receipt.
5. Record service deployment, internal extension upload, submission and
   Marketplace approval separately. On review feedback, follow the existing
   email thread and Webflow's bundle-review path; do not create a duplicate
   new-app submission. Provider processing can leave review distribution
   disabled immediately after the initial form receipt.

Detailed account routes, browser upload workarounds, submitted hashes and the
current reference ID belong in the private handbook's Webflow Marketplace
reference, linked from its skill. No credentials or private review artifacts
belong in this public repository.
