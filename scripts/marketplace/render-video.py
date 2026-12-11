from pathlib import Path
import json
import subprocess
import textwrap
import argparse

parser = argparse.ArgumentParser(description='Render the approved neural reviewer video and captions.')
parser.add_argument('--work-dir', type=Path, required=True)
parser.add_argument('--scene', help='Render one scene for a quick local check.')
args = parser.parse_args()
WORK = args.work_dir.resolve()
REPO = Path(__file__).resolve().parents[2]
neural = True
FRAMES = WORK / ('video-frames-neural' if neural else 'video-frames')
PARTS = WORK / ('video-parts-neural' if neural else 'video-parts')
FRAMES.mkdir(exist_ok=True)
PARTS.mkdir(exist_ok=True)
font = REPO / 'public/whoptools/inter-latin-wght-normal.woff2'
scenes = json.loads((REPO / 'docs/assets/marketplace/walkthrough.json').read_text())
if args.scene:
    scenes = [scene for scene in scenes if scene['id'] == args.scene]
    if not scenes:
        parser.error('Unknown scene ID')
output = 'walkthrough-neural' if neural else 'walkthrough'
clock = 0.0
vtt = ['WEBVTT', '']
listing = []


def run(args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL)


def stamp(seconds):
    milliseconds = round(seconds * 1000)
    hours, milliseconds = divmod(milliseconds, 3600000)
    minutes, milliseconds = divmod(milliseconds, 60000)
    seconds, milliseconds = divmod(milliseconds, 1000)
    return f'{hours:02}:{minutes:02}:{seconds:02}.{milliseconds:03}'


for scene in scenes:
    sid = scene['id']
    audio = WORK / ('narration-neural' if neural else 'narration') / (sid + ('.wav' if neural else '.aiff'))
    duration = float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'csv=p=0', str(audio),
    ]))
    length = duration + 0.65
    images = []
    for index, shot in enumerate(scene['captures']):
        image = FRAMES / f'{sid}-{index}.jpg'
        subtitle = 'Embedded Checkout by WhopTools · wf-checkout.whoptools.com'
        if sid == '06-button':
            subtitle += ' · Public catalog example'
        run([
            'magick', str(WORK / 'captures' / shot), '-resize', '1280x720',
            '-gravity', 'center', '-background', '#111111', '-extent', '1280x720',
            '-gravity', 'north', '-splice', '0x126', '-font', str(font),
            '-fill', 'white', '-pointsize', '34', '-gravity', 'northwest',
            '-annotate', '+150+38', scene['title'], '-fill', '#b4b4b4',
            '-pointsize', '20', '-annotate', '+150+82', subtitle,
            '(', str(REPO / 'public/icon.png'), '-resize', '88x88', ')',
            '-geometry', '+32+19', '-composite', '-quality', '93', str(image),
        ])
        images.append(image)
    inputs = []
    for image in images:
        inputs += ['-loop', '1', '-t', f'{length / len(images):.6f}', '-i', str(image)]
    filters = ''.join(f'[{i}:v]setsar=1,format=yuv420p[v{i}];' for i in range(len(images)))
    filters += ''.join(f'[v{i}]' for i in range(len(images)))
    filters += f'concat=n={len(images)}:v=1:a=0[v]'
    part = PARTS / (sid + '.mp4')
    run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *inputs,
        '-i', str(audio), '-filter_complex', filters, '-map', '[v]',
        '-map', f'{len(images)}:a', '-t', f'{length:.3f}',
        '-af', 'apad=pad_dur=0.65', '-r', '30', '-c:v', 'libx264',
        '-preset', 'veryfast', '-crf', '22', '-c:a', 'aac', '-b:a', '128k',
        '-movflags', '+faststart', str(part),
    ])
    listing.append("file '" + str(part) + "'")
    words = scene['narration'].split()
    position = 0
    for offset in range(0, len(words), 10):
        chunk = words[offset:offset + 10]
        start = clock + duration * position / len(words)
        position += len(chunk)
        end = clock + duration * position / len(words)
        vtt.extend([
            stamp(start) + ' --> ' + stamp(end),
            '\n'.join(textwrap.wrap(' '.join(chunk), width=62)), '',
        ])
    clock += length

(WORK / (output + '-concat.txt')).write_text('\n'.join(listing) + '\n')
run([
    'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat',
    '-safe', '0', '-i', str(WORK / (output + '-concat.txt')), '-c', 'copy',
    '-movflags', '+faststart', str(WORK / (output + '.mp4')),
])
(WORK / (output + '.vtt')).write_text('\n'.join(vtt))
print(f'Rendered {clock:.2f} seconds with English narration and captions')

# Keep a fast-start master with conversational narration at the approved loudness target.
run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
     '-i', str(WORK / (output + '.mp4')), '-c:v', 'copy',
     '-af', 'loudnorm=I=-16:LRA=11:TP=-1.5', '-c:a', 'aac', '-b:a', '128k',
     '-movflags', '+faststart', str(WORK / (output + '-master.mp4'))])
