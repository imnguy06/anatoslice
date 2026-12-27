"""Local preprocessing for CC BY 4.0 Open Knee(s) MRC, specimen oks001.
This is NOT a model from the OKS_models release. These are conservative,
study-specific, semi-automatic sample masks. They are not ground truth.
Only use the hash-locked MRI in Table 2 of the linked imaging publication.
"""
from pathlib import Path
from hashlib import sha256
import requests
import numpy as np
import nibabel as nib
import scipy.ndimage as ndi
from skimage.segmentation import watershed
from build import WORK, load

folder = WORK/'oks'
raw = folder/'mrc.nii'
folder.mkdir(parents=True, exist_ok=True)
url = ('http://archive.simtk.org/oks/MRI_JointMech/mri/mri-oks001/'
       '1.3.12.2.1107.5.2.19.45406.2014100710433217692143626.0.0.0.nii')
if not raw.exists():
    r = requests.get(url, timeout=180)
    r.raise_for_status()
    raw.write_bytes(r.content)
assert sha256(raw.read_bytes()).hexdigest() == '513bbab89d8e0cc5179de086dc873bfb2ffcad8a087abf5eeb76572f25fe6cb5'
ref, original = load(raw)
assert original.shape == (224,448,512)
# No rotation. The exact same displayed intensities feed the segmentation.
v = original[40:169,60:305:2,128:329:2].astype('int16')
spacing = nib.affines.voxel_sizes(ref.affine)*[1,2,2]
np.testing.assert_allclose(ref.affine[:3,:3],np.diag(spacing/[1,2,2]),atol=1e-6)
smooth = ndi.gaussian_filter(v.astype('float32'),.8)
markers = np.zeros(v.shape,dtype='int32')
allowed = smooth < 145
core = ndi.distance_transform_edt(smooth<110)
blobs,n = ndi.label(core>4)
# Markers in marrow, chosen in the original sagittal and coronal views.
for label, seed in [(1,(32,57,66)),(2,(94,53,14))]:
    assert blobs[seed] != 0 and not markers[seed]
    markers[blobs==blobs[seed]] = label
markers[(markers==0) & (core>4)] = 8
markers[:6] = markers[-3:] = 8
markers[:,:2] = markers[:,-2:] = 8
field = ndi.gaussian_gradient_magnitude(smooth,1.1)
seg = watershed(field,markers=markers,mask=allowed)
seg[seg==8]=0
for label in (1,2):
    part = ndi.binary_fill_holes(seg==label)
    seg[part] = 0
    inner = ndi.distance_transform_edt(part)>3
    cleaned = (ndi.distance_transform_edt(~inner)<3.05) & allowed
    parts,_ = ndi.label(ndi.binary_fill_holes(cleaned) & (seg==0))
    keep = np.bincount(parts.ravel())[1:].argmax()+1
    seg[parts==keep]=label
# Small search windows bound the *posterior horns only*. Use the local
# low-signal trough BETWEEN two brighter cartilage interfaces, not a drawn
# polygon. Ignore edges with no bright tissue on both sides. No inpainting.
for label,x0,x1,y0,y1,z0,z1,low,high,contrast,seed in [
        (3,62,84,94,133,186,217,125,290,38,(72,110,196)),
        (4,121,145,126,157,204,235,160,350,38,(130,140,216))]:
    sl = np.s_[x0-40:x1-40,(y0-60)//2:(y1-60)//2,(z0-128)//2:(z1-128)//2]
    image = ndi.gaussian_filter(v.astype('float32'),(.8,.75,.65))
    up = ndi.maximum_filter1d(image,10,axis=2,origin=-5)
    down = ndi.maximum_filter1d(image,10,axis=2,origin=4)
    trough = (np.minimum(up,down) - image)[sl]
    ok = (image[sl] < high) & (image[sl] > low) & (trough > contrast)
    cc,_ = ndi.label(ok)
    i,j,k = seed
    pick = cc[i-x0,(j-y0)//2,(k-z0)//2]
    assert pick
    mask = cc == pick
    assert not np.any(seg[sl][mask]) and mask.sum()>150
    seg[sl][mask] = label
for label in range(1,5):
    p = np.argwhere(seg==label)
    print(label,len(p),p.min(0),p.max(0))
for key,data in [('knee',v),('masks',seg.astype('uint8'))]:
    nib.save(nib.Nifti1Image(data,np.diag([*spacing,1])),folder/(key+'.nii.gz'))
