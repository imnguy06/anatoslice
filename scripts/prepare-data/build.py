"""Build a CT or co-registered MRI/labels/mesh pack in mm with +R, +A, +S axes.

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
import scipy.sparse as sps
from skimage.measure import marching_cubes
import trimesh

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / '.cache'
PUBLIC = ROOT / 'public'
SCRIPTS = Path(__file__).resolve().parent


def load(path, reference=None):
    im = nib.as_closest_canonical(nib.load(path))
    assert nib.aff2axcodes(im.affine) == ('R', 'A', 'S')
    if reference is not None:
        assert im.shape == reference.shape, path
        np.testing.assert_allclose(im.affine, reference.affine, atol=1e-4, err_msg=str(path))
    return im, np.asarray(im.dataobj)


def rectify(data, reference, spacing, mask=False):
    """Regrid any residual rotation about the physical centre, without flipping a side.
    Both the integer masks and intensity array use the exact same inverse mapping.
    """
    src = reference.affine[:3, :3]
    if np.allclose(src, np.diag(spacing), atol=1e-6):
        return data
    transform = np.linalg.solve(src, np.diag(spacing))
    centre = (np.array(reference.shape)-1)/2
    return ndi.affine_transform(data, transform, offset=centre-transform @ centre,
                                order=0 if mask else 1, cval=0 if mask else -1024, prefilter=False)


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


def mask_mesh(mask, spacing, label, tmp, light=False, mr=False, preserve=False):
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
    # At non-manifold junctions, the default valence weights can fail to sum
    # to one. This produces strong origin-dependent spikes. Explicitly build
    # a row-stochastic adjacency so smoothing commutes with translation.
    i,j = surf.edges_unique.T
    graph = sps.csr_matrix((np.ones(2*len(i)), (np.r_[i,j], np.r_[j,i])),
                           shape=(len(coords),)*2)
    lap = sps.diags(1/np.asarray(graph.sum(axis=1)).ravel()) @ graph
    np.testing.assert_allclose(lap.sum(axis=1), 1.)
    trimesh.smoothing.filter_taubin(surf, lamb=0.48, nu=0.5, iterations=6 if mr else 12,
                                   laplacian_operator=lap)
    assert surf.edges_unique_length.max() < 3*max(spacing)
    # Keep more triangles on the ribs and vertebrae than on the broad lobe surfaces.
    large = label in (22, 24, 25, 26)
    budget = (15500 if large else 11000) if not light else 12500
    if mr:
        budget = 45000 if label in (18, 19) else 20000
    wanted = min(budget, max(1400, int(len(surf.faces)*(.36 if mr else .30 if large else .22))))
    if preserve:
        wanted = int(len(surf.faces)*.30)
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
    mr = config.get('mr')
    src = WORK / config.get('mrDir','mni') if mr else WORK / ('cases' if is_case else 'atlas') / study
    out = PUBLIC / 'volumes' / code
    tmp = WORK / 'mesh' / code
    for directory in (out, tmp, PUBLIC / 'models' / code):
        directory.mkdir(parents=True, exist_ok=True)
    reference, ct = load(src / (next(iter(mr.values())) if mr else 'ct.nii.gz'))
    checks = []
    for origin in config.get('additionalPacks', {}):
        # A study code, a matching matrix size or an affine alone would not
        # prove patient identity. Check every intensity before merging masks.
        _, other = load(WORK / origin / study / 'ct.nii.gz', reference)
        np.testing.assert_array_equal(ct, other)
        checks.append(dict(pack=origin, shape=list(ct.shape), exactVoxels=ct.size,
                           canonicalPixelHash=hashlib.sha256(ct.astype('<f4').tobytes()).hexdigest(),
                           affineToleranceMm=0.0001))
        del other
    side = nib.affines.voxel_sizes(reference.affine).round(6)
    if mr:
        np.testing.assert_allclose(reference.affine[:3,:3], np.diag(side), atol=1e-6)
    ct = rectify(ct, reference, side)
    crop = tuple(slice(a,b) for a,b in config['crop'])
    # Retain two decimal places of the scaled MNI signal, not scanner units.
    factor = config.get('signalFactor', 100) if mr else 1
    vol = np.rint(ct[crop]*factor).astype('int16')
    # Explicit source-index cutouts, e.g. exclude the face above the thyroid.
    for box in config.get('exclude', []):
        area = tuple(slice(a-c.start,b-c.start) for (a,b),c in zip(box,crop))
        vol[area] = -1024
    assert all(v % 2 == 1 for v in vol.shape), 'Preview endpoints must coincide with the full image'
    seg = np.zeros_like(vol, dtype='uint8')
    sources, collisions = {}, {}
    if mr:
        _, labels = load(src / config['segmentation'], reference)
        atlas = labels[crop]
        assert np.array_equal(atlas, atlas.round()) and np.max(atlas) == config.get('maxId',102)
        for key, ids in config['labels'].items():
            part = np.isin(atlas, ids)
            assert not seg[part].any() and all(np.any(atlas == v) for v in ids)
            sources[int(key)] = [config.get('labelSource','CerebrA')+':'+str(i) for i in ids]
            seg[part] = int(key)
    elif is_case:
        _, labels = load(src / 'labels.nii.gz', reference)
        labels = rectify(labels, reference, side, True)
        seg[labels[crop]==1] = 1
        seg[labels[crop]==config['lesion']] = 2
        sources = {1:['lung'], 2:[str(config['lesion'])]}
    else:
        for key, name in config['labels'].items():
            label = int(key)
            names = name if isinstance(name, list) else [name]
            origin = next((x for x,ids in config.get('additionalPacks', {}).items() if label in ids), None)
            base = WORK / origin / study if origin else src
            files = sorted(p for pattern in names for p in base.glob(pattern+'.nii.gz'))
            assert files
            sources[label] = [(origin+':' if origin else '') + p.name[:-7] for p in files]
            collisions[label] = 0
            for path in files:
                _, data = load(path, reference)
                mask = rectify(data, reference, side, True)[crop] > 0
                for box in config.get('exclude', []):
                    mask[tuple(slice(a-c.start,b-c.start) for (a,b),c in zip(box,crop))] = False
                collisions[label] += int(np.count_nonzero(mask & (seg!=0)))
                seg[mask] = label
        # Derive only a contiguous proximal *sample* of pulmonary trunk.
        # Stop BEFORE the component joins another branch. Never relabel the
        # rest of the pulmonary tree as trunk. Seeds use cropped RAS indices.
        for region in config.get('components', []):
            label, parent = region['label'], region['parent']
            assert label not in sources
            sources[label] = [*sources[parent],'axial-component']
            for x,y,z in region['seeds']:
                cc,n = ndi.label(seg[:,:,z] == parent)
                assert n >= 3 and cc[x,y] != 0
                target = cc == cc[x,y]
                assert ndi.center_of_mass(target)[1] > 109 and 10 < target.sum() < 300
                seg[:,:,z][target] = label
    print('RAS+', code, vol.shape, side, 'overlap before resolving:', sum(collisions.values()), flush=True)
    objects = []
    for label in sorted(sources):
        part = mask_mesh(seg == label, side, label, tmp, is_case, bool(mr),
                         label in config.get('preserve', []))
        part.update(sources=sources[label], overlap=collisions.get(label,0))
        print(label, part['point'], part['faces'], flush=True)
        objects.append(part)
    for right, left in config.get('rightLeftPairs', []):
        assert np.nonzero(seg == right)[0].mean() > np.nonzero(seg == left)[0].mean()
    manifest = dict(id=code, study=study, convention='RAS', sourceShape=list(ct.shape),
                    # srow_x/y/z in NIfTI-1 are float32; export their exact values to JSON.
                    crop=config['crop'], dims=list(vol.shape), spacing=side.astype(np.float32).tolist(), objects=objects,
                    labels=save_vol(seg, side, out/'labels.nii.gz'))
    if mr:
        manifest['sequences'] = {}
        for key, path in mr.items():
            _, data = load(src / path, reference)
            intensity = data[crop] * factor
            assert np.isfinite(intensity).all() and np.abs(intensity).max() < 32767
            scaled = np.rint(intensity).astype('int16')
            lo, hi = np.percentile(scaled, [.5,99.9]).round().astype(int).tolist()
            token = key.replace(' ','-')
            manifest['sequences'][key] = dict(
                image=save_vol(scaled, side, out/f'{token}.nii.gz'),
                preview=save_vol(scaled[::2,::2,::2].copy(), side*2, out/f'{token}-preview.nii.gz'),
                signalScale=1/factor, width=hi-lo, level=round((lo+hi)/2))
    else:
        manifest.update(ct=save_vol(vol, side, out/'ct.nii.gz'),
                        preview=save_vol(vol[::2,::2,::2].copy(), side*2, out/'preview.nii.gz'))
    if 'auditPoint' in config:
        manifest['auditPoint'] = config['auditPoint']
    if checks:
        manifest['identityChecks'] = checks
    (tmp/'manifest.json').write_text(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    for name in (sys.argv[1:] or ['thorax']):
        build(json.loads((SCRIPTS / f'{name}.json').read_text()))
