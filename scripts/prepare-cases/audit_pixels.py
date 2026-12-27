"""Offline screen for burned-in text in the *published* pixels only.

Run at the repository root, after image preparation, with Tesseract 5 + eng.
No original DICOM is accepted. No OCR text is logged, saved or transmitted.
Inspect flagged slices locally and check images visually even for zero flags.
This is a screening heuristic, never a certificate of de-identification.
"""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import subprocess

import nibabel as nib
import numpy as np
from PIL import Image, ImageDraw, ImageOps

PATH = Path('public')
TILES = 4
GAP = 32


def ocr(image):
    with BytesIO() as buf:
        image.save(buf, format='PPM')
        rows = subprocess.run(
            ['tesseract', 'stdin', 'stdout', '--dpi', '160', '-l', 'eng', '--psm', '11', 'tsv'],
            input=buf.getvalue(), capture_output=True, check=True, timeout=90,
            env={**os.environ, 'OMP_THREAD_LIMIT': '1'}
        ).stdout.decode(errors='replace').splitlines()[1:]
    for row in rows:
        values = row.split('\t', 11)
        if len(values) != 12 or values[0] != '5':
            continue
        word = values[11]
        if float(values[10]) >= 65 and (
            sum(c.isalnum() for c in word) >= 4 or sum(c.isnumeric() for c in word) >= 3
        ):
            yield int(values[6]), int(values[7])


def scan_volume(path, window):
    data = np.asanyarray(nib.load(path).dataobj)
    nx, ny, nz = data.shape
    # Upscale low matrix sizes before OCR. Tiles never overlap.
    scale = 2 if nx < 300 else 1
    dx, dy = nx * scale + GAP, ny * scale + GAP
    flags = set()
    for start in range(0, nz, TILES*TILES):
        grid = Image.new('L', (TILES*dx, TILES*dy), 255)
        for z in range(start, min(start + TILES*TILES, nz)):
            y, x = divmod(z-start, TILES)
            plane = data[::-1, ::-1, z].T.astype('float32')
            lo, hi = window
            a = np.clip((hi-plane) * 255 / (hi-lo), 0, 255).astype('uint8')
            tile = Image.fromarray(a).resize((nx*scale, ny*scale), Image.Resampling.BILINEAR)
            grid.paste(tile, (x*dx, y*dy))
        for left, top in ocr(grid):
            z = start + (top//dy)*TILES + left//dx
            if z < nz:
                flags.add(z + 1)
    return nz, sorted(flags)


def main(save):
    trial = Image.new('L', (320, 80), 255)
    ImageDraw.Draw(trial).text((10, 10), 'SAMPLE 374892', fill=0, font_size=24)
    assert list(ocr(trial)), 'OCR positive control failed'
    audit = {
        'tool': subprocess.check_output(['tesseract', '--version'], text=True).splitlines()[0],
        'startedUTC': datetime.now(timezone.utc).isoformat(),
        'screen': 'Full published NIfTI axial planes and WebP stills. Grayscale, inverted, eng, '
                  'PSM 11; flag words with confidence >=65 and >=4 alphanumeric characters or '
                  '>=3 digits. Indices start at 1. No recognized text saved. Positive control passed.',
        'limits': 'One window per sequence. Low contrast, other scripts and faint or small lettering '
                  'can escape detection. Does not assess re-identifiability of anatomy. '
                  'Human review is also required; no certification.',
        'files': []
    }

    def record(path, planes, flags):
        audit['files'].append(dict(file=path.relative_to(PATH).as_posix(), planes=planes,
                                   sha256=sha256(path.read_bytes()).hexdigest(), flagged=flags))
        print(path.name, planes, 'image(s); candidate indices:', flags, flush=True)

    for path in sorted((PATH/'cases'/'xray').glob('*.webp')):
        with Image.open(path) as image:
            flag = bool(list(ocr(ImageOps.invert(image.convert('L')))))
        record(path, 1, [1] if flag else [])
    for folder in ('volumes', 'cases'):
        for meta in sorted((PATH/folder).glob('*/manifest.json')):
            m = json.loads(meta.read_text())
            if 'ct' in m:
                path = PATH/m['ct']['url']
                record(path, *scan_volume(path, (-1100, 1700)))
            for seq in m.get('sequences', {}).values():
                path = PATH/seq['image']['url']
                record(path, *scan_volume(path, (0, seq['width'])))
    audit['completedUTC'] = datetime.now(timezone.utc).isoformat()
    audit['total'] = sum(r['planes'] for r in audit['files'])
    audit['flagged'] = sum(len(r['flagged']) for r in audit['files'])
    if save:
        Path('docs/qa/pixels.json').write_text(json.dumps(audit, indent=2)+'\n')
    print(audit['total'], 'images;', audit['flagged'], 'for closer inspection')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--save', action='store_true')
    main(p.parse_args().save)
