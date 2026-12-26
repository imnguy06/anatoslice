"""Download the exact symmetric 2009c archives. Do not mix with 2009a/b or asymmetric grids."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import requests

out = Path('.cache/mni')
out.mkdir(parents=True, exist_ok=True)
for suffix, checksum in [
    ('', 'ed981b4611ddd797a22f539035979723ecb1badebd06dcd85df149b5ef00890d'),
    ('_CerebrA', '51ae4a9a2d004c3c0edea2e3ab0c15f71a2c88f04960aa2e599a3633816f445d')
]:
    archive = out / f'mni_icbm152_nlin_sym_09c{suffix}_nifti.zip'
    if not archive.exists():
        r = requests.get('https://packages.bic.mni.mcgill.ca/mni-models/icbm152/' + archive.name, timeout=120)
        r.raise_for_status()
        archive.write_bytes(r.content)
    if sha256(archive.read_bytes()).hexdigest() != checksum:
        raise RuntimeError(f'Download mismatch: {archive}')
    with ZipFile(archive) as z:
        z.extractall(out)
    print(archive.name, checksum)
assert (out / 'COPYING').read_bytes() == Path('public/MNI-COPYING.txt').read_bytes()
