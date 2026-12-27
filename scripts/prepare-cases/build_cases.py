"""Prepare teaching images, matching masks and independent hip illustrations.
Run from the repository root. No metadata or sidecars are copied into public/.
The two X-rays have no volumetric label. Their teaching zones only describe
locations on a different, normal, CT-derived hip, never the X-ray patient.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import sys
from io import BytesIO

import nibabel as nib
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
import subprocess
from fetch_studies import extract

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/'prepare-data'))
from build import PUBLIC, WORK, load, mask_mesh, save_vol

SUBJECTS = WORK/'subjects'
INPUTS = json.loads((HERE/'inputs.json').read_text())
ALLOWED = {'CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC-SA 4.0', 'Public domain'}


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()


def get_original(code, record):
    if record['license'] not in ALLOWED:
        raise ValueError('Missing or unsupported license. Never transform ND material.')
    if 'sources' in record:
        for archive in record['sources']:
            extract(archive, record['query'])
        return
    assert record['url'].startswith('https://upload.wikimedia.org/wikipedia/commons/')
    path = SUBJECTS/(code+'.jpg')
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        data = subprocess.check_output(['curl','--fail','--silent','--show-error','--location',
                                        '--max-time','60','--retry','2',record['url']])
        path.write_bytes(data)
    if fingerprint(path.read_bytes()) != record['sha256']:
        raise ValueError('New original: recheck attribution, terms and visible pixels')
    still = Image.open(path).convert('L')
    for variant in (['normal-ap', 'normal-hip'] if code == 'normal-pelvis' else [code]):
        # AP lesser and greater trochanters on the subject's left. Do not mirror.
        crop = {'normal-ap': (.021, 0, 1, 1), 'normal-hip': (.55, .244, 1, 1)}.get(variant, (0,0,1,1))
        im = still.crop(tuple(round(k*t) for k,t in zip(crop, still.size*2)))
        im.thumbnail((1536, 1536), Image.Resampling.LANCZOS)
        # A new pixel buffer discards EXIF, GPS, comment, XMP and embedded ICC.
        out = BytesIO()
        Image.fromarray(np.array(im)).save(out, format='WEBP', lossless=True, method=6)
        data = out.getvalue()
        assert all(tag not in data for tag in [b'EXIF', b'XMP ', b'ICCP'])
        dest = PUBLIC/'cases'/'xray'
        dest.mkdir(exist_ok=True, parents=True)
        name = variant+'.'+fingerprint(data)[:10]+'.webp'
        (dest/name).write_bytes(data)
        print(name, im.size, len(data), flush=True)


def pack(code, study, side, seg, sources, raw_shape, crop, images=None, original=None):
    dest = PUBLIC/'cases'/code
    tmp = WORK/'mesh'/code
    for d in (tmp, dest):
        d.mkdir(exist_ok=True, parents=True)
    assert np.array_equal(np.unique(seg), [0,1,2])
    objects = []
    for label, tag in enumerate(sources, 1):
        part = mask_mesh(seg == label, side, label, tmp, light=True, mr=True, preserve=label == 2)
        part.update(sources=tag)
        objects.append(part)
    meta = dict(id=code, casePack=True, study=study, convention='RAS', dims=list(seg.shape),
                spacing=side.tolist(), objects=objects, sourceShape=list(raw_shape),
                crop=crop, labels=save_vol(seg, side, dest/'labels.nii.gz'))
    if original:
        meta['inputHashes'] = original
    if images is None:
        meta['illustration'] = True
    else:
        assert all(n%2 == 1 for n in seg.shape)
        for name, arr in images.items():
            assert arr.shape == seg.shape and np.isfinite(arr).all()
            assert np.abs(arr.astype(float)).max() < 32767
            vals = np.rint(arr).astype('int16')
            path = name.replace('+','_').lower()
            files = dict(image=save_vol(vals, side, dest/f'{path}.nii.gz'),
                         preview=save_vol(vals[::2,::2,::2].copy(), side*2, dest/f'{path}-preview.nii.gz'))
            if name == 'CT':
                meta.update(ct=files['image'], preview=files['preview'])
            else:
                # Auto-level per sequence. No clinical threshold or CT units.
                hi = round(float(np.percentile(vals[vals>0], 99.85)))
                meta.setdefault('sequences', {})[name] = dict(**files, signalScale=1,
                                                            width=hi, level=round(hi/2))
    (tmp/'manifest.json').write_text(json.dumps(meta, indent=2))
    print(code, list(seg.shape), side, [(o['point'],o['voxels']) for o in objects], flush=True)


def patient(code, conf):
    study = conf['study']
    hashes = {}
    def read(tag, match=None):
        if code == 'pdac':
            filename = {'ct': 'pda/'+study, 'pancreas':'pda-gland/'+study.replace('_','-')+'_pancreas',
                        'tumor':'pda-seg/'+study.replace('_','-')+'_tumor'}[tag]
        elif code == 'stroke':
            filename = 'isles/'+study+'_ses-0001_'+tag
        else:
            is_mask = tag == conf['mask']
            filename = ('warsaw-seg/' if is_mask else 'warsaw/')+study+'_0_'+('' if is_mask else 'brain_')+tag
        path = SUBJECTS/(filename+'.nii.gz')
        hashes[tag] = fingerprint(path.read_bytes())
        return load(path, match)
    ref, raw = read(conf['mask'])
    side = nib.affines.voxel_sizes(ref.affine).round(5)
    if code == 'pdac':
        _, ct = read('ct', ref)
        _, gland = read('pancreas', ref)
        assert np.allclose(ref.affine[:3,:3], np.diag(side),atol=1e-4)
        crop = conf['crop']
        box = tuple(slice(*axis) for axis in crop)
        assert raw[box].sum() == raw.sum() and gland[box].sum() == gland.sum()
        seg = (gland[box]>0).astype('uint8')
        seg[raw[box]>0] = 2
        return pack(code, study, side, seg, [['pancreas'], ['tumor']], raw.shape, crop, {'CT':ct[box]}, hashes)
    # Expand the physical bounds before dropping acquisition obliquity. An
    # unchanged target shape could clip the superior or inferior end of a DWI.
    images = {k:read(tag,ref)[1] for k,tag in conf['sequences'].items()}
    if 'ADC' in images:
        images['ADC'] = images['ADC']*1e6  # mm²/s -> µm²/s
    mid = (np.array(ref.shape)-1)/2
    half = np.ceil(np.abs(ref.affine[:3,:3]) @ mid / side).astype(int)
    transform = np.linalg.solve(ref.affine[:3,:3], np.diag(side))
    def sample(a, nearest=False):
        return ndi.affine_transform(a, transform, offset=mid-transform@half,
                                    output_shape=tuple(2*half+1), order=0 if nearest else 1,
                                    prefilter=False, mode='constant', cval=0)
    # Original expert labels only. In 127 this is the necrotic + enhancing
    # core (1 and 3). Surrounding FLAIR signal (2) is not labelled as tumour.
    assert set(np.unique(raw)) <= ({0,1} if code=='stroke' else {0,1,2,3})
    mask = np.isin(raw, [1,3])
    lesion = sample(mask.astype('uint8'), True).astype(bool)
    assert abs(lesion.sum()/mask.sum()-1) < .02
    images = {key:sample(a) for key,a in images.items()}
    # Outside surface derived only from the already skull-stripped signal.
    # Fill enclosed spaces, including the lesion, for a context surface.
    support = next(iter(images.values())) > 0
    context = ndi.binary_fill_holes(ndi.binary_closing(support, iterations=2))
    comp, _ = ndi.label(context)
    context = comp == (np.bincount(comp.ravel())[1:].argmax()+1)
    assert (support[lesion]).mean() > .97
    box0 = ndi.find_objects((support|lesion).astype('uint8'))[0]
    crop = []
    for s,n in zip(box0,lesion.shape):
        start,end = max(0,s.start-5), min(n,s.stop+5)
        if (end-start)%2 == 0:
            if end<n:
                end+=1
            else:
                start-=1
        crop.append([start,end])
    box = tuple(slice(*r) for r in crop)
    seg = context[box].astype('uint8')
    seg[lesion[box]] = 2
    pack(code, study, side, seg, [['skull-stripped support'],
         ['msk:1'] if code=='stroke' else ['segment_1','segment_3']], raw.shape,
         crop, {k:a[box] for k,a in images.items()}, hashes)


def hips():
    control = json.loads((PUBLIC/'volumes/abdomen/manifest.json').read_text())
    assert control['study'] == 's0193'
    labels = np.asarray(nib.load(PUBLIC/control['labels']['url']).dataobj)
    side = np.array(control['spacing'])
    crop = [[20,135],[10,123],[0,113]]
    box = tuple(slice(*v) for v in crop)
    bone = np.isin(labels[box], [20,22])
    x,y,z = np.ogrid[20:135,10:123,0:113]
    for code in ('neck', 'cox'):
        # Illustrative shell, just outside the normal cortex. Normal mesh stays
        # intact when the highlight is off. Not a fracture line or a CT lesion.
        if code == 'neck':
            region = ((x-61+.40*(z-23))/5)**2 + ((z-23)/13)**2 + ((y-64)/20)**2 < 1
        else:
            region = ((x-78)/16)**2 + ((y-73)/21)**2 + ((z-46)/7)**2 < 1
        seg = bone.astype('uint8')
        seg[ndi.binary_dilation(bone,iterations=2) & ~bone & region] = 2
        pack(code, 's0193', side, seg, [['hip_left','femur_left'],['teaching-zone-only']],
             labels.shape, crop)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('studies', nargs='*')
    args = parser.parse_args()
    for code in args.studies or INPUTS:
        if code=='hips':
            hips()
            continue
        data = INPUTS[code]
        get_original(code,data)
        if 'sources' in data:
            patient(code,data)
    if not args.studies:
        hips()
