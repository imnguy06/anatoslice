"""Build the head, face and neck MRI packs only. Work offline after fetching.

No mask propagation across studies, imputation of holes, geometric labels,
or imputed midlines. Indices in JSON are local to EACH cropped volume.
"""
import hashlib
import json
import sys

import nibabel as nib
import numpy as np
import scipy.ndimage as ndi

from build import PUBLIC, WORK, SCRIPTS, load, mask_mesh, save_vol

HN = WORK / 'hn'
NEIGHBOURS = ndi.generate_binary_structure(3, 3)


def sha(path):
    return hashlib.file_digest(path.open('rb'), 'sha256').hexdigest()


def component_map(data):
    labels, count = ndi.label(data, NEIGHBOURS)
    sizes = np.bincount(labels.ravel(), minlength=count+1)
    return labels, sizes[1:]


def cervical_components(data, expected):
    """Order existing disconnected components by S. Do NOT infer missing levels."""
    labels, sizes = component_map(data)
    assert len(sizes) == len(expected)
    centers = np.asarray(ndi.center_of_mass(data, labels, range(1, len(sizes)+1)))[:, 2]
    rank = np.argsort(-centers)
    np.testing.assert_allclose(centers[rank], expected, atol=1)
    return labels, rank + 1


def make(code):
    config = json.loads((SCRIPTS / (code + '.json')).read_text())
    assert code in ('head', 'face', 'neck-mr') and code == config['id']
    study = config['study']
    mr = 'sequence' in config
    base = (HN if mr else WORK / 'atlas') / study
    image = base / ('mri.nii.gz' if mr else 'ct.nii.gz')
    ref, data = load(image)
    side = nib.affines.voxel_sizes(ref.affine)
    np.testing.assert_allclose(ref.affine[:3, :3], np.diag(side), atol=1e-5)
    crop = tuple(slice(a, b) for a, b in config['crop'])
    original = data[crop]
    assert np.isfinite(original).all() and np.max(np.abs(original.astype('f'))) < 32767
    vol = original.round().astype('<i2')
    assert all(n % 2 for n in vol.shape)
    seg = np.zeros(vol.shape, 'u1')
    provenance = {'id': code, 'study': study, 'inputs': {image.name: sha(image)},
                  'inference': {}, 'resolution': []}
    arrays = {}

    def source(key):
        task, _, name = key.partition(':')
        if task not in arrays:
            if task in ('face', 'jaw', 'larynx', 'head', 'vessels'):
                record = json.loads((HN / (task+'.json')).read_text())
                assert record['study'] == study and record['inputSha256'] == provenance['inputs'][image.name]
                _, array = load(HN / (task+'.nii.gz'), ref)
                assert record['maskSha256'] == hashlib.sha256(array.tobytes()).hexdigest()
                provenance['inference'][task] = record
            else:
                file = base / (task+'.nii.gz')
                provenance['inputs'][file.name] = sha(file)
                _, array = load(file, ref)
                assert np.all((array == 0) | (array == 1))
            arrays[task] = array
        data = arrays[task]
        if not name:
            return data[crop] == 1
        if task == 'vertebrae':
            # s0417: the most superior body has a dens. Six separately reviewed
            # components, C2 to C7; posterior elements and C1 are NOT labelled.
            parts, order = cervical_components(data, [252, 209, 178, 149, 119, 90, 60, 30, 7])
            return parts[crop] == order[int(name.split('-')[-1])-1]
        if task == 'intervertebral_discs':
            parts, order = cervical_components(data, [226, 193, 164, 134, 104, 73, 43, 13])
            return np.isin(parts[crop], order[:5])
        return data[crop] == provenance['inference'][task]['classes'][name]

    overlaps = {}
    for token, keys in config['labels'].items():
        idx = int(token)
        masks = [~source(k[1:]) if k.startswith('!') else source(k) for k in keys]
        mask = np.logical_and.reduce(masks)
        before = int(mask.sum())
        rule = 'intersection' if len(keys) > 1 else 'source'
        if any(k.startswith('!') for k in keys):
            rule += ' (! = complement; exclude model dentition from skull)'
        if not mr:
            label, sizes = component_map(mask)
            if 'sinus' in keys[0] or 'teeth' in keys[0] or idx == 2 and code == 'face':
                # Keep both sides; reject only isolated flecks. Never invent laterality.
                mask = np.isin(label, np.where(sizes >= 25)[0]+1)
                rule += '; retain components >=25 voxels'
            elif keys[0] != 'skull':
                # In particular, only the caudal component of the right IJV
                # survives: one of the others intersects the bright arterial course.
                mask = label == np.argmax(sizes)+1
                rule += '; largest component'
            if keys[0].endswith('jugular_vein_right'):
                assert np.max(np.nonzero(mask)[2]) + crop[2].start < 105
        overlaps[idx] = int((mask & (seg != 0)).sum())
        provenance['resolution'].append(dict(id=idx, sources=keys, inputCounts=[int(x.sum()) for x in masks],
                                              before=before, rule=rule, retained=int(mask.sum()),
                                              replaces=overlaps[idx]))
        assert mask.any()
        seg[mask] = idx
    if 'skullConsensus' in config:
        # The source skull can include the jaw. After removing the separately
        # labelled mandible and teeth it can retain a shell around the chin.
        # Within/below the dental levels require positive agreement of both
        # skull masks. Do not extend the limited model ROI to the vault.
        cfg = config['skullConsensus']
        idx = cfg['labelId']
        assert not mr and config['labels'][str(idx)][0] == 'skull'
        original_skull = seg == idx
        independent = source(cfg['support'])
        teeth = np.logical_or.reduce([source(k) for k in cfg['limitFrom']])
        upper = int(np.nonzero(teeth)[2].max())
        levels = np.arange(seg.shape[2])[None, None, :] <= upper
        both = original_skull & (~levels | independent)
        # Treat all voxels that lack positive support as unlabelled; never
        # relabel them as teeth, mandible or background anatomy by inference.
        groups, counts = component_map(both)
        retained = groups == np.argmax(counts) + 1
        removed = original_skull & ~retained
        assert np.all(independent[retained & levels])
        assert not np.any(retained & ~original_skull)
        seg[removed] = 0
        provenance['skullConsensus'] = dict(
            **cfg, rule='after overlap resolution, intersect up to top dental level; keep largest 26-connected component',
            zoneThroughZInclusive=upper, before=int(original_skull.sum()), excludedNoSupport=int((original_skull & ~both).sum()),
            disconnected=int((both & ~retained).sum()), retained=int(retained.sum()),
            firstSupportedSkullZ=int(np.nonzero(independent)[2].min()),
            removedByZ=removed.sum(axis=(0, 1)).tolist(),
            removedMaskSha256=hashlib.sha256(removed.astype('u1').tobytes()).hexdigest())
    for right, left in config['rightLeftPairs']:
        assert np.nonzero(seg == right)[0].mean() > np.nonzero(seg == left)[0].mean()
    if mr:
        # Through-plane sampling of 3.6 mm is not a 3.6 mm isotropic voxel.
        # Keep original voxel centres, extent and axes. An odd interpolation
        # factor avoids half-way ties for nearest-neighbour mask expansion.
        native, labels = vol, seg
        new_shape = (3 * (vol.shape[0]-1)+1, *vol.shape[1:])
        vol = ndi.affine_transform(native, np.diag([1/3, 1, 1]), output_shape=new_shape,
                                   order=1, mode='nearest', prefilter=False)
        seg = ndi.affine_transform(labels, np.diag([1/3, 1, 1]), output_shape=new_shape,
                                   order=0, mode='nearest', prefilter=False)
        np.testing.assert_array_equal(vol[::3], native)
        np.testing.assert_array_equal(seg[::3], labels)
        provenance['resampling'] = dict(nativeSpacing=side.tolist(), nativeShape=list(native.shape),
            outputShape=list(new_shape), axis='R', stride=3, image='linear', labels='nearest',
            originalCentresChecked=native.size, additionalImageDetail=False)
        side[0] /= 3
    # Serialize a fresh, axis-aligned, zero-origin header exactly once per asset.
    tmp = WORK / 'mesh' / code
    out = PUBLIC / 'volumes' / code
    for path in (tmp, out, PUBLIC / 'models' / code):
        path.mkdir(exist_ok=True, parents=True)
    objects = []
    for key, sources in config['labels'].items():
        idx = int(key)
        result = mask_mesh(seg == idx, side, idx, tmp, mr=mr, preserve=True)
        result.update(sources=sources, overlap=overlaps[idx])
        objects.append(result)
        print(code, idx, result['point'], result['voxels'], result['faces'], flush=True)
    manifest = dict(id=code, study=study, convention='RAS', sourceShape=list(ref.shape),
                    crop=config['crop'], dims=list(vol.shape), spacing=side.astype('f').tolist(),
                    objects=objects, labels=save_vol(seg, side, out / 'labels.nii.gz'))
    image_file = save_vol(vol, side, out / ('se.nii.gz' if mr else 'ct.nii.gz'))
    preview = save_vol(vol[::2, ::2, ::2].copy(), side*2, out / 'preview.nii.gz')
    if mr:
        lo, hi = np.percentile(vol, [.5, 99.9]).round().astype(int).tolist()
        manifest['sequences'] = {config['sequence']: dict(image=image_file, preview=preview,
                                                          signalScale=1, width=hi-lo, level=round((lo+hi)/2))}
    else:
        manifest.update(ct=image_file, preview=preview)
    (tmp / 'manifest.json').write_text(json.dumps(manifest, indent=2))
    qa = SCRIPTS.parents[1] / 'docs' / 'head-neck' / 'provenance'
    qa.mkdir(parents=True, exist_ok=True)
    (qa / (code+'.json')).write_text(json.dumps(provenance, indent=2)+'\n')


if __name__ == '__main__':
    for name in sys.argv[1:] or ['head', 'face', 'neck-mr']:
        make(name)
