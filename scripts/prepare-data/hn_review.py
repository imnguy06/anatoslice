"""Recreate the technical review pairs from shipped voxels, not from a renderer.

Run from the repository root with the prep environment and Pillow. Only writes
to the output directory. A generated pair is not evidence of clinical review.
"""
import argparse
import json
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion


def volume(entry):
    return np.asanyarray(nib.load('public/' + entry['url']).dataobj)


def sheet(ds, series, axis, out):
    meta = json.loads(Path('public/volumes', ds, 'manifest.json').read_text())
    image = volume(meta['sequences'][series]['image'] if series else meta['ct'])
    mask = volume(meta['labels'])
    assert image.shape == mask.shape == tuple(meta['dims'])
    samples = []
    suffix = '-sag' if axis == 0 else '-ax'
    prefix = ds + ('-T2' if series == 'T2' else '') + suffix
    for index, obj in enumerate(meta['objects']):
        id_ = obj['id']
        point = list(obj['point'])
        assert mask[tuple(point)] == id_
        if ds == 'neck-mr' and axis == 0:
            # Only x=0,3,6,...,36 are original native sample centres.
            point[0] = 3 * round(point[0] / 3)
            assert mask[tuple(point)] == id_
        n = point[axis]
        a = np.take(image, n, axis)[::-1, ::-1].T.astype(float)
        l = np.take(mask, n, axis)[::-1, ::-1].T == id_
        w, c = 2800, 600
        if ds == 'head' and id_ == 2:
            w, c = 80, 40
        if (ds == 'face' and id_ in (7, 10, 11, 12)) or (ds == 'cervical' and id_ >= 8):
            w, c = 350, 50
        if series:
            s = meta['sequences'][series]
            w, c = s['width'], s['level']
        pix = np.clip((a - c) * 255 / w + 127.5, 0, 255).astype('uint8')
        rgb = np.stack([pix]*3, axis=-1)
        spacings = [s for i, s in enumerate(meta['spacing']) if i != axis]
        scale = min(257/(l.shape[1]*spacings[0]), 257/(l.shape[0]*spacings[1]))
        wh = tuple(round(s*r*scale) for s, r in zip(l.shape[::-1], spacings))
        plain = Image.fromarray(rgb).resize(wh, Image.Resampling.BILINEAR)
        edge = np.array(Image.fromarray(l).resize(wh, Image.Resampling.NEAREST))
        over = np.array(plain)
        over[edge & ~binary_erosion(edge)] = [70, 245, 199]
        if index % 8 == 0:
            rows = min(4, (len(meta['objects'])-index+1)//2)
            gallery = Image.new('RGB', (1068, 295*rows), '#0c1114')
            path = out / (prefix + '-' + str(index//8+1) + '.png')
        ox, oy = index%2*534, index%8//2*295
        for j, im in enumerate([plain, Image.fromarray(over)]):
            gallery.paste(im, (ox + j*264 + 3 + (257-wh[0])//2, oy+29+(257-wh[1])//2))
        label = f"{ds} #{id_:02}   {'XYZ'[axis]} {n}   {series or 'CT'}  W/L {w}/{c}   {int(l.sum())} px"
        ImageDraw.Draw(gallery).text((ox+6, oy+6), label, fill='#cee3e6', font_size=15)
        if index % 8 == 7 or index == len(meta['objects'])-1:
            gallery.save(path)
        samples.append(dict(dataset=ds, labelId=id_, series=series or 'CT', axis='XYZ'[axis],
                            point=point, pixels=int(l.sum()), image=path.name))
    return samples


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--out', type=Path, default=Path('.cache/hn/review'))
    root = cli.parse_args().out
    root.mkdir(exist_ok=True, parents=True)
    records = []
    for name, seq in [('head', None), ('face', None), ('cervical', None), ('brain', 'T1'),
                      ('neck-mr', 'SE 3500-106')]:
        records.extend(sheet(name, seq, 2, root))
    records.extend(sheet('neck-mr', 'SE 3500-106', 0, root))
    (root/'slices.json').write_text(json.dumps(records, indent=2)+'\n')
