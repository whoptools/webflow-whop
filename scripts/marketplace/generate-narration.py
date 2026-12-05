from pathlib import Path
import json
import argparse
import time

import soundfile as sf
from kokoro_onnx import Kokoro

parser = argparse.ArgumentParser(description='Generate the approved Kokoro Heart reviewer narration.')
parser.add_argument('--work-dir', type=Path, required=True)
parser.add_argument('--models-dir', type=Path, required=True)
parser.add_argument('--sample', action='store_true')
args = parser.parse_args()
WORK = args.work_dir.resolve()
MODELS = args.models_dir.resolve()
OUT = WORK / 'narration-neural'
OUT.mkdir(exist_ok=True)
engine = Kokoro(str(MODELS / 'kokoro-v1.0.onnx'), str(MODELS / 'voices-v1.0.bin'))
scenes = json.loads((Path(__file__).resolve().parents[2] / 'docs/assets/marketplace/walkthrough.json').read_text())
sample_only = args.sample
for scene in scenes[:1] if sample_only else scenes:
    started = time.monotonic()
    samples, rate = engine.create(
        scene['narration'], voice='af_heart', speed=0.98, lang='en-us',
        sentence_pause=0.32, clause_pause=0.14,
    )
    path = OUT / (scene['id'] + '.wav')
    sf.write(path, samples, rate, subtype='PCM_16')
    print(scene['id'], f'{len(samples) / rate:.2f}s',
          f'generated in {time.monotonic() - started:.1f}s', flush=True)
metadata = {
    'model': 'hexgrad/Kokoro-82M v1.0', 'runtime': 'kokoro-onnx 0.6.1',
    'voice': 'af_heart', 'speed': 0.98, 'language': 'en-us',
    'sentence_pause': 0.32, 'clause_pause': 0.14,
    'source': 'https://huggingface.co/hexgrad/Kokoro-82M',
}
(OUT / 'model.json').write_text(json.dumps(metadata, indent=2) + '\n')
