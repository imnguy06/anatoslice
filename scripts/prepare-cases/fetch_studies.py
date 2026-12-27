"""Selective download by stable release, checking HTTP ranges and ZIP CRC.
Raw inputs stay under .cache. Never deploy a source header, table or sidecar.
"""
import argparse
import sys
import re
import zipfile
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'prepare-data'))
from fetch import ZipReader, CACHE

ARCHIVES = {
    'isles': (7960856, 'ISLES-2022.zip', 1692717470),
    'warsaw': (22205631, '2_1_preop_scans_coreg.zip', 3164137716),
    'warsaw-seg': (22205631, '3_1_preop_masks.zip', 1982029),
    'pda': (5510650, 'Volume files.zip', 4282285313),
    'pda-seg': (5510650, 'Tumor_segmentations.zip', 190746),
    'pda-gland': (5510650, 'Pancreas_segmentations.zip', 560156),
    'cerebra': (0, 'https://doi.gin.g-node.org/10.12751/g-node.be5e62/10.12751_g-node.be5e62.zip', 192053219),
}


def extract(key, pattern):
    record, filename, size = ARCHIVES[key]
    url = f'https://zenodo.org/records/{record}/files/{quote(filename)}?download=1' if record else filename
    raw = ZipReader(None, external=('ranges-'+key, url, size))
    with zipfile.ZipFile(raw) as z:
        info = [f for f in z.infolist() if not f.is_dir() and '__MACOSX' not in f.filename]
        if not pattern:
            print(key, len(info), [(f.filename, f.file_size) for f in info[:6]])
            if key == 'cerebra':
                print([f.filename for f in info if re.search(r'(t[12]|\.zip|readme|license)', f.filename, re.I)][:18])
            elif key == 'isles':
                print([(f.filename, f.file_size) for f in sorted(info, key=lambda f: -f.file_size)
                       if 'msk.nii' in f.filename][:6])
            return
        matches = [f for f in info if re.search(pattern, f.filename)]
        if not matches or len(matches) > 24:
            raise ValueError(f'Expected 1–24 matches for {pattern}, got {len(matches)}')
        out = CACHE / 'subjects' / key
        out.mkdir(parents=True, exist_ok=True)
        for f in matches:
            dest = out / Path(f.filename).name
            if not dest.is_file() or dest.stat().st_size != f.file_size:
                raw.prefetch(f.header_offset, f.header_offset + 1024 + f.compress_size)
                dest.write_bytes(z.read(f))
            print(f.filename, dest.stat().st_size, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('name', choices=ARCHIVES)
    parser.add_argument('pattern', nargs='?')
    args = parser.parse_args()
    extract(args.name, args.pattern)
