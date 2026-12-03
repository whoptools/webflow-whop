# Product and plan picker review

Release checked December 3, 2026. [PR #26](https://github.com/whoptools/webflow-whop/pull/26)
is merged as `d0a1e4beb82c8b433eaec41bb53ad308218b0dbe` and its
[CI/deployment](https://github.com/whoptools/webflow-whop/actions/runs/47098858325)
passed. The matching production bundle was uploaded for internal workspace testing.

The installed build passes public product search and plan selection, environment
reset, pasted-link entry, native button and embed insertion, loading/updating
existing elements, and preservation of existing styles. Temporary test elements
were removed. Fresh Webflow OAuth approval/cancellation, site connection and the
published sandbox checkout were checked. Marketplace preflight and submission
remain pending.

## Behavior

**Browse products** searches Whop’s public catalog by product or business name.
Selecting a product loads its public purchasable plans, with price, currency,
billing interval, trial, setup fee and installment details when present. A
selected plan supplies the existing checkout configuration’s plan ID; the
existing native button and embed insertion paths remain in use.

**Paste a link** keeps direct checkout links and plan IDs, including private and
unlisted plans. Loading an existing Webflow element opens this mode. Changing
Sandbox/Production clears the plan and catalog selection. Requests from an old
search or product selection are canceled and cannot overwrite a newer choice.

No merchant key or Whop OAuth setup is required. The server calls only the fixed
Whop environment hosts, uses a dated API header, enforces query/cursor limits,
does not forward credentials, and returns display fields only. Public catalog
requests intentionally require no Webflow connection. Existing site actions
retain their verified Designer identity and Webflow OAuth checks.

## API evidence

- [List Products](https://docs.whop.com/api-reference/products/list-products)
  documents public marketplace searches without authentication.
- The [Current API OpenAPI specification](https://api.whop.com/api/v1/openapi.json)
  documents `GET /variants` with `product_ids` for public buyable plans.
- Calls pin `Api-Version-Date: 2026-08-21-1`. The live dated variant response
  currently uses `plan_type`; normalization also accepts `billing_type` from
  the newer schema.
- A live read-only check through the new service routes returned 20 public
  products and two product-scoped plans with prices. No credential was used.
- The Sandbox API returned 503 during the live check. Its failure path and
  strict separation from Production are covered in tests and the local preview.

## Validation

- Typecheck, ESLint and all 29 unit/integration tests pass.
- Browser checks: search, product/plan selection, arrow-key radio navigation,
  canceled product requests, environment reset, manual-link fallback and
  mixed-environment link validation.
- Actual app renders under both inherited light and dark browser preferences;
  the 360 px panel has no horizontal overflow. Existing automatic theme-change
  tests still pass. No manual app theme setting was introduced.
- Four focused [Marketplace images](assets/marketplace/catalog-picker/README.md)
  use real interface captures and labelled example data; originals and layout
  source are included. Each is 1280×846 and below 2 MB.

![Light and dark previews](assets/marketplace/catalog-picker/captures/system-themes.jpg)

Before submission, run App Review Preflight against the frozen December 3
production bundle and matching review ZIP. Use the refreshed picker walkthrough
with neural narration and its matching captions. The receipt and final
acknowledgements remain separate from deployment and internal testing.
