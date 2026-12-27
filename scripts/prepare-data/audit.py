"""Geometric QA of the *decoded* GLB, not the pre-simplification surface."""
from pathlib import Path
import json
import sys
import numpy as np
import nibabel as nib
from scipy import ndimage as ndi
import trimesh
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]


def run(code):
    tmp = root/'.cache'/'mesh'/code
    pack = 'cases' if (root/'public'/'cases'/code/'manifest.json').is_file() else 'volumes'
    manifest = json.loads((root/'public'/pack/code/'manifest.json').read_text())
    seq = manifest.get('sequences', {})
    def volume(entry):
        return nib.load(root/'public'/entry['url'])
    labels = volume(manifest['labels'])
    for item in seq.values():
        full = volume(item['image'])
        assert full.shape == labels.shape and np.array_equal(full.affine, labels.affine)
        np.testing.assert_array_equal(np.asanyarray(full.dataobj)[::2, ::2, ::2],
                                      np.asanyarray(volume(item['preview']).dataobj))
    seg = np.asanyarray(labels.dataobj)
    assert seg.shape == tuple(manifest['dims'])
    if not manifest.get('illustration'):
        scan = volume(next(iter(seq.values()))['image'] if seq else manifest['ct'])
        assert scan.shape == labels.shape and np.array_equal(scan.affine, labels.affine)
        ct = np.asanyarray(scan.dataobj)
    spacing = np.array(manifest['spacing'])
    checks, samples, surfaces = [], [], []
    for entry in manifest['objects']:
        i = entry['id']
        assert seg[tuple(entry['point'])] == i
        points = np.fromfile(tmp/f'{i}.xyz', '<f4').reshape(-1,3)
        triangles = np.fromfile(tmp/f'{i}.faces', '<u4').reshape(-1,3)
        mesh = trimesh.Trimesh(vertices=points,faces=triangles,process=False)
        # Sample the signed Euclidean distance field at every vertex AND face centre.
        xyz = np.concatenate([points,mesh.triangles_center], axis=0) / spacing
        crop = tuple(slice(start,end+1) for start,end in entry['bbox'])
        inside = np.pad(seg[crop] == i, 4)
        local = xyz - np.array([s.start for s in crop]) + 4
        field = ndi.distance_transform_edt(inside, sampling=spacing) - ndi.distance_transform_edt(~inside, sampling=spacing)
        # Reduce centre-to-centre distances by half a voxel on each side.
        field -= np.sign(field) * min(spacing) / 2
        d = abs(ndi.map_coordinates(field,local.T,order=1,mode='nearest'))
        p95 = round(float(np.percentile(d,95)),4)
        assert p95 < max(spacing) and d.max() < 2 * max(spacing), (i,p95,d.max())
        samples.append(d)
        checks.append(dict(id=i, n=len(d), p95mm=p95, maxMm=round(float(d.max()),4)))
        surfaces.append(mesh)
    dist = np.concatenate(samples)
    result = dict(code=code,sha256=manifest['model']['sha256'],samples=len(dist),
                  p95mm=round(float(np.percentile(dist,95)),4),
                  maxMm=round(float(dist.max()),4), structures=checks)
    dest = root/'docs'/'qa'
    dest.mkdir(parents=True, exist_ok=True)
    (dest/f'{code}.json').write_text(json.dumps(result,indent=2)+'\n')
    print(code,len(dist),'samples; distance to interpolated mask interface (mm)',
          result['p95mm'],'P95;',result['maxMm'],'max')
    # An illustrative hip label is not a CT of the radiograph subject.
    # Audit the mesh against the teaching zone but never fabricate scan views.
    if manifest.get('illustration'):
        return
    # Exact intersections of each GLB triangle with three radiological planes.
    target = manifest.get('auditPoint', [114,100,119] if code=='thorax' else manifest['objects'][-1]['point'])
    for axis, u, v, su, sv in [(2,0,1,-1,-1),(1,0,2,-1,-1),(0,1,2,-1,-1)]:
        pos = target[axis]
        a = np.take(ct,pos,axis=axis).T[::sv,::su]
        high = next(iter(seq.values()))['width'] if seq else 0
        gray = np.clip(a * (255./high) if seq else (a.astype(float)+1200)*255/1700,0,255).astype('uint8')
        # Preserve physical proportions in sagittal/coronal reformats, e.g.
        # 0.875 x 0.875 x 2 mm DWI. Use the same pixel-centre map for lines.
        dims = np.array([ct.shape[u], ct.shape[v]])
        size = np.rint(5 * dims * spacing[[u, v]] / min(spacing)).astype(int)
        scale = size / dims
        image = Image.fromarray(gray).convert('RGB').resize(tuple(size), Image.Resampling.BILINEAR)
        draw = ImageDraw.Draw(image, 'RGBA')
        offset = np.array([ct.shape[u]-.5,ct.shape[v]-.5])
        for mesh in surfaces:
            lines = trimesh.intersections.mesh_plane(mesh,np.eye(3)[axis],target*spacing)
            for line in (offset-(lines/spacing)[:,:,[u,v]])*scale - .5:
                draw.line(line.ravel().tolist(),fill=(43,220,194,220),width=2)
        image.resize((image.width*3//5,image.height*3//5),Image.Resampling.LANCZOS).save(tmp/f'qa{axis}.png')


for region in sys.argv[1:] or ['thorax']:
    run(region)
