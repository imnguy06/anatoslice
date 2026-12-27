"""Use just the separately released CC0 T1 & parcellation and CC BY T2.
The original BIC attribution notice is retained for both. No 09c T2 input.
"""
from pathlib import Path
from hashlib import sha256
import sys
import requests
import nibabel as nib
import numpy as np
from nibabel.processing import resample_from_to

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'prepare-cases'))
from fetch_studies import extract

extract('cerebra', r'^(LICENSE|README.md|CerebrA.nii|mni_icbm152_t1)')
src = Path('.cache/subjects/cerebra')
out = Path('.cache/mni/cc')
out.mkdir(exist_ok=True, parents=True)
assert (src/'LICENSE').read_text().startswith('Creative Commons CC0 1.0')
url = 'https://zenodo.org/records/15470657/files/icbm_mni152_t2_09a_sym_bet.nii.gz?download=1'
if not (src/'t2.nii.gz').exists():
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    (src/'t2.nii.gz').write_bytes(r.content)
for name, digest in [
    ('CerebrA.nii', 'c83e8038b21ff85c5efaa4082eb1a4560f4bae392bc6f9b1fc0a7888e4fce1d3'),
    ('mni_icbm152_t1_tal_nlin_sym_09c.mnc', '04cd0dac790801d0cc580a5ef5ed9f2b36a744e548866d8a2f9251b8e6e2e071'),
    ('t2.nii.gz', '83c716413825e8ec82343e1c11b62e3c7827f1e01719631ac931dd45e356406a'),
]:
    if sha256((src/name).read_bytes()).hexdigest() != digest:
        raise ValueError('Review new file & release terms: '+name)
labels = nib.as_closest_canonical(nib.load(src/'CerebrA.nii'))
t1 = nib.as_closest_canonical(nib.load(src/'mni_icbm152_t1_tal_nlin_sym_09c.mnc'))
t2 = nib.as_closest_canonical(nib.load(src/'t2.nii.gz'))
np.testing.assert_allclose(t1.affine, labels.affine, atol=1e-5)
assert t1.shape == labels.shape
# MNI space, identical 1 mm step, different field of view. Use the physical
# origin, not array indices. This is not a patient-to-patient registration.
transform = np.linalg.solve(t2.affine, t1.affine)
np.testing.assert_allclose(transform[:3,:3], np.eye(3), atol=1e-6)
np.testing.assert_allclose(transform[:3,3], [2, 2, -6], atol=1e-6)
aligned = resample_from_to(t2, (t1.shape, t1.affine), order=1)
coverage = np.mean(aligned.get_fdata()[labels.get_fdata()>0] > 0)
assert coverage > .98
print('T2 brain-extracted signal coverage over all CerebrA labels', coverage)
for name, image in [('T1', t1), ('T2', aligned), ('CerebrA', labels)]:
    nib.save(nib.Nifti1Image(image.get_fdata(), t1.affine), out/(name+'.nii'))
