# Marketplace media

## Current set — December 3, 2026

Use the four [product picker images](catalog-picker/README.md) with the installed
December 3 build. They show explicitly labelled example catalog data and preserve
checkout-link entry beside public product/plan search.

`site/review/walkthrough.mp4` is the matching 3:50 reviewer walkthrough, using
actual captures of the uploaded Designer build, current OAuth approval and
cancellation, and the published sandbox checkout. `walkthrough-script.json`
contains its narration; `site/review/walkthrough.vtt` contains English captions.

Narration uses [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M), voice
`af_heart`, through `kokoro-onnx` 0.6.1. The final audio targets -16 LUFS and a
-1.5 dB true-peak limit. Model weights use Apache 2.0; the runtime uses MIT.

## Historical set — November 19, 2026

The four 1280×846 JPGs use fresh captures of the installed Designer extension and published Whop Commerce Demo, framed with the approved logo and Inter typography. Each is below 2 MB.

1. `01-checkout-buttons.jpg`: existing native checkout button loaded in the Designer.
2. `02-embedded-checkout.jpg`: embedded checkout settings loaded from the existing element.
3. `03-script-setup.jpg`: verified connected site and enabled checkout runtime.
4. `04-published-checkout.jpg`: actual published sandbox payment form.

`walkthrough-script.json` contains the replacement review-video narration. The final recording still needs refreshed OAuth approval/denial captures after the reduced permissions are deployed.

The separate `../Whop Checkout icon.png` is the approved artwork exported as a 900×900, 46,801-byte opaque PNG for the form's 50 KB limit. Pristine originals remain in `../brand/`.

The captures show the installed logo-refresh extension. The owner subsequently chose `https://wf-checkout.whoptools.com` as the canonical hostname after the form rejected `webflow-checkout.whoptools.com`. The matching replacement extension and final review artifacts will use the restored hostname. No Marketplace submission has been sent.
