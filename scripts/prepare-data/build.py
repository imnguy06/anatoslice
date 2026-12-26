"""Build a CT/labels/mesh triple, in millimetres with +R, +A, +S axes.

No header fields or original world origin leave the preprocessing workspace.
The output origin is the centre of the first voxel, not an outer corner.
"""
from pathlib import Path
import hashlib
import gzip
import json
import sys

import fast_simplification
import nibabel as nib
import numpy as np
import scipy.ndimage as ndi
from skimage.measure import marching_cubes
import trimesh

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / '.cache'
PUBLIC = ROOT / 'public'
SCRIPTS = Path(__file__).resolve().parent


def load(path, reference=None):
    im = nib.as_closest_canonical(nib.load(path), enforce_diag=True)
    assert nib.aff2axcodes(im.affine) == ('R', 'A', 'S')
    if reference is not None:
        assert im.shape == reference.shape, path
        np.testing.assert_allclose(im.affine, reference.affine, atol=1e-4, err_msg=str(path))
    return im, np.asarray(im.dataobj)


def file_info(path):
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    hashed = path.with_name(path.name.replace('.', '.'+digest[:10]+'.', 1))
    path.replace(hashed)
    raw = gzip.decompress(hashed.read_bytes())
    return {'url': hashed.relative_to(PUBLIC).as_posix(), 'sha256': digest, 'bytes': hashed.stat().st_size,
            'rawBytes': len(raw), 'rawSha256': hashlib.sha256(raw).hexdigest()}


def save_vol(array, spacing, out):
    image = nib.Nifti1Image(array, np.diag([*spacing, 1]))
    image.header.set_xyzt_units('mm')
    image.set_qform(image.affine, 1)
    image.set_sform(image.affine, 1)
    nib.save(image, out)
    return file_info(out)


def mask_mesh(mask, spacing, label, tmp, light=False):
    box = ndi.find_objects(mask.astype('uint8'))[0]
    start = np.array([axis.start for axis in box])
    field = np.pad(mask[box].astype('uint8'), 1)
    # Select a well-inside voxel, never the arithmetic centroid of a curved vessel.
    dist = ndi.distance_transform_edt(field, sampling=spacing)
    center = start + np.array(np.unravel_index(dist.argmax(), dist.shape)) - 1
    assert mask[tuple(center)]
    coords, triangles, _, _ = marching_cubes(field, level=.5, allow_degenerate=False,
                                             gradient_direction='ascent')
    coords = (coords + start - 1) * spacing
    surf = trimesh.Trimesh(vertices=coords, faces=triangles, process=False)
    if surf.volume < 0:
        surf.invert()
    trimesh.smoothing.filter_taubin(surf, lamb=0.48, nu=0.5, iterations=12)
    # Keep more triangles on the ribs and vertebrae than on the broad lobe surfaces.
    large = label in (22, 24, 25, 26)
    budget = (15500 if large else 11000) if not light else 12500
    wanted = min(budget, max(1400, int(len(surf.faces)*(.30 if large else .22))))
    if wanted < len(surf.faces):
        v, f = fast_simplification.simplify(np.array(surf.vertices), np.array(surf.faces, dtype='int32'),
                                             target_count=wanted, agg=5)
        # Do not Laplacian-smooth the irregular topology after decimation:
        # a single long edge could drag a neighbouring vertex far off the mask.
        surf = trimesh.Trimesh(vertices=v, faces=f, process=True)
    # Normals are calculated once; they are preserved by the exporter.
    surf.export(tmp / f'{label}.glb', include_normals=True)
    return dict(id=label, point=center.tolist(), bbox=[[x.start, x.stop-1] for x in box],
                voxels=int(mask.sum()), faces=len(surf.faces), rawFaces=len(triangles))


def build(config):
    code, study = config['id'], config['study']
    is_case = 'lesion' in config
    src = WORK / ('cases' if is_case else 'atlas') / study
    out = PUBLIC / 'volumes' / code
    tmp = WORK / 'mesh' / code
    for directory in (out, tmp, PUBLIC / 'models' / code):
        directory.mkdir(parents=True, exist_ok=True)
    reference, ct = load(src / 'ct.nii.gz')
    side = np.diag(reference.affine)[:3]
    crop = tuple(slice(a,b) for a,b in config['crop'])
    vol = np.rint(ct[crop]).astype('int16')
    assert all(v % 2 == 1 for v in vol.shape), 'Preview endpoints must coincide with the full image'
    seg = np.zeros_like(vol, dtype='uint8')
    sources, collisions = {}, {}
    if is_case:
        _, labels = load(src / 'labels.nii.gz', reference)
        seg[labels[crop]==1] = 1
        seg[labels[crop]==config['lesion']] = 2
        sources = {1:['lung'], 2:[str(config['lesion'])]}
    else:
        for key, name in config['labels'].items():
            label = int(key)
            files = sorted(src.glob(name+'.nii.gz'))
            assert files
            sources[label] = [p.name[:-7] for p in files]
            collisions[label] = 0
            for path in files:
                _, data = load(path, reference)
                mask = data[crop] > 0
                collisions[label] += int(np.count_nonzero(mask & (seg!=0)))
                seg[mask] = label
    print('RAS+', code, vol.shape, side, 'overlap before resolving:', sum(collisions.values()), flush=True)
    objects = []
    for label in sources:
        part = mask_mesh(seg == label, side, label, tmp, is_case)
        part.update(sources=sources[label], overlap=collisions.get(label,0))
        print(label, part['point'], part['faces'], flush=True)
        objects.append(part)
    if not is_case:
        for right, left in [(1,4),(3,5),(14,15),(16,17),(18,19),(24,25),(27,28),(29,30)]:
            assert np.nonzero(seg == right)[0].mean() > np.nonzero(seg == left)[0].mean()
    manifest = dict(id=code, study=study, convention='RAS', sourceShape=list(ct.shape),
                    crop=config['crop'], dims=list(vol.shape), spacing=side.tolist(), objects=objects,
                    ct=save_vol(vol, side, out/'ct.nii.gz'),
                    preview=save_vol(vol[::2,::2,::2].copy(), side*2, out/'preview.nii.gz'),
                    labels=save_vol(seg, side, out/'labels.nii.gz'))
    (tmp/'manifest.json').write_text(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    for name in (sys.argv[1:] or ['thorax']):
        build(json.loads((SCRIPTS / f'{name}.json').read_text()))
