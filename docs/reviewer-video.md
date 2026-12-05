# Reviewer video recipe

The approved master uses **Kokoro v1.0, `af_heart`**, English US, speed 0.98,
sentence pause 0.32 s and clause pause 0.14 s. Do not return to the rejected macOS
system voice. The submitted video is 3:50 with 63 English caption cues.

The narration and scene-to-capture mapping are tracked in
[walkthrough.json](assets/marketplace/walkthrough.json). Model provenance and
the exact local model hashes are in
[narration-model.json](assets/marketplace/narration-model.json). The submitted
master/captions are `site/review/walkthrough.mp4` and `walkthrough.vtt`.
Do not regenerate an unchanged approved video just to resume work.

## Reproduce after a UI change

Prerequisites: Python 3.12, FFmpeg/ffprobe, ImageMagick (`magick`), and the Kokoro
ONNX model/voice files named in the model manifest. Obtain models from the
vendor's official distribution and compare hashes. Keep models, audio, browser
captures and intermediate renders outside Git. Existing protected working
directories are documented in the private handbook.

Capture the current browser flows named in `walkthrough.json`, save the images
under `$MEDIA_WORK/captures`, and inspect them for secrets/account data before
using them. Keep example catalog scenes explicitly labelled. Update the JSON
only for intentional copy/flow changes. Preview presentation changes locally
before publishing.

From the repository root, with `MEDIA_WORK` and `VOICE_MODELS` set to absolute
working and model directories:

```sh
python3.12 -m venv "$MEDIA_WORK/venv"
"$MEDIA_WORK/venv/bin/python" -m pip install -r scripts/marketplace/requirements.txt
"$MEDIA_WORK/venv/bin/python" scripts/marketplace/generate-narration.py \
  --work-dir "$MEDIA_WORK" --models-dir "$VOICE_MODELS" --sample
# Listen to narration-neural/01-intro.wav before generating every scene.
"$MEDIA_WORK/venv/bin/python" scripts/marketplace/generate-narration.py \
  --work-dir "$MEDIA_WORK" --models-dir "$VOICE_MODELS"
python3 scripts/marketplace/render-video.py --work-dir "$MEDIA_WORK"
```

`--scene 01-intro` renders a single-scene check without the full video. Use a
separate work directory for samples so an approved master is never overwritten.
The renderer uses the repository's Inter font and approved icon, adds 0.65 s
between scenes, writes retimed VTT captions, and normalizes the final
`walkthrough-neural-master.mp4` toward −16 LUFS / −1.5 dBTP. The unnormalized
intermediate is `walkthrough-neural.mp4`.

Listen to the result, inspect captions against actual speech, check all scene
transitions and confirm duration is 2–5 minutes. Only after approval, replace
`site/review/walkthrough.mp4` and `.vtt` with the master and matching captions.
The private submission SOP explains updating the existing Drive link/version
without losing reviewer access, and replacing captions (versions can clear them).
