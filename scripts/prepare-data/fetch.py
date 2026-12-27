"""Read one study directly from the original public Zenodo ZIP, not a mirror.
Uses a seekable HTTP range reader. CRCs are checked by ZipFile.read().
No DICOM, subject demographics or source headers go into public/.
"""
from __future__ import annotations

import argparse
import io
import os
import re
import zipfile
from pathlib import Path
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

CACHE = Path('.cache')
ARCHIVES = {
    'atlas': ('10047292', 'Totalsegmentator_dataset_v201.zip', 23581218285),
    'cardiac': ('6802614', 'Totalsegmentator_dataset.zip', 28404091806),
    'cases': ('20272295', 'Dataset315_pleural_pericard_effusion.zip', 8993659396),
}


class ZipReader(io.RawIOBase):
    def __init__(self, kind, *, external=None):
        if external:
            record, self.url, self.size = external
        else:
            record, filename, self.size = ARCHIVES[kind]
            self.url = f'https://zenodo.org/records/{record}/files/{filename}?download=1'
        self.cache = CACHE / record
        self.cache.mkdir(parents=True, exist_ok=True)
        self.pos = 0
        self.blocks = []
        self.client = requests.Session()
        self.client.mount('https://', HTTPAdapter(max_retries=Retry(
            total=4, backoff_factor=1.5, status_forcelist=(429, 500, 502, 503, 504))))
        self.prefetch(self.size - 131072, self.size)

    def prefetch(self, start, end):
        end = min(self.size, end)
        for offset, block in self.blocks:
            if offset <= start and end <= offset + len(block):
                return
        path = self.cache / f'{start}-{end}.bin'
        if not path.exists() or path.stat().st_size != end - start:
            r = self.client.get(self.url, timeout=100, headers={
                'Range': f'bytes={start}-{end-1}', 'Accept-Encoding': 'identity'
            }, stream=True)
            r.raise_for_status()
            expected = f'bytes {start}-{end-1}/{self.size}'
            if r.status_code != 206 or r.headers.get('Content-Range') != expected:
                r.close()
                raise ValueError(f'Expected HTTP 206 {expected}, got {r.status_code} {r.headers.get("Content-Range")}')
            block = r.content
            assert len(block) == end - start
            tmp = path.with_suffix(f'.tmp.{os.getpid()}')
            tmp.write_bytes(block)
            tmp.replace(path)
        else:
            block = path.read_bytes()
        self.blocks.append((start, block))

    def tell(self):
        return self.pos

    def seek(self, offset, whence=0):
        self.pos = (0, self.pos, self.size)[whence] + offset
        return self.pos

    def readable(self):
        return True

    def seekable(self):
        return True

    def read(self, n=-1):
        start = self.pos
        end = self.size if n < 0 else min(self.size, start + n)
        if end <= start:
            return b''
        self.pos = end
        for offset, block in reversed(self.blocks):
            if offset <= start and end <= offset + len(block):
                return block[start-offset:end-offset]
        self.prefetch(start, max(end, start + 65536))
        return self.blocks[-1][1][:end-start]


def extract(kind, target, listing=False):
    raw = ZipReader(kind)
    with zipfile.ZipFile(raw) as z:
        info = [i for i in z.infolist() if not i.is_dir() and not i.filename.startswith('__MACOSX')]
        if listing:
            print(f'{len(info)} entries', [(i.filename, i.file_size) for i in info[:5]])
            print([(i.filename, i.file_size) for i in info if i.filename.endswith(('.csv', '.json'))][:10])
            if kind == 'cases':
                print('Largest masks', [(i.filename, i.file_size) for i in sorted(
                    [i for i in info if 'labelsTr/' in i.filename], key=lambda m: -m.file_size)[:24]])
            else:
                print('Atlas CT', [(i.filename, i.file_size) for i in info if re.search(
                    r'(s0264|s0256|s0057|s0750|s0732|s0392|s0372|s1278|s1235|s1199|s1203|s0788)/ct.nii.gz$', i.filename)])
        for study in target:
            if not re.fullmatch('[a-zA-Z0-9_-]+', study):
                raise ValueError('Study ID must be a plain code')
            if study == 'meta':
                found = [i for i in info if Path(i.filename).name in ('dataset.json', 'meta.csv')]
            elif kind in ('atlas', 'cardiac'):
                found = [i for i in info if study in Path(i.filename).parts and i.filename.endswith('.nii.gz')]
            else:
                found = [i for i in info if Path(i.filename).name in (study+'.nii.gz', study+'_0000.nii.gz')]
            assert found, f'Unknown study {study}'
            found.sort(key=lambda entry: entry.header_offset)
            dest = CACHE / kind / study
            dest.mkdir(parents=True, exist_ok=True)
            ranges = []
            for entry in found:
                start = entry.header_offset
                end = start + entry.compress_size + 8192
                if ranges and start <= ranges[-1][1] + 1024*300:
                    ranges[-1][1] = end
                else:
                    ranges.append([start, end])
            print(study, len(found), 'files', len(ranges), 'ranges', round(sum(
                e - s for s, e in ranges) / 1e6, 2), 'MB', flush=True)
            for start, end in ranges:
                raw.prefetch(start, end)
            for entry in found:
                name = Path(entry.filename).name
                if kind == 'cases' and study != 'meta':
                    name = ('ct' if 'images' in entry.filename else 'labels')+'.nii.gz'
                (dest / name).write_bytes(z.read(entry))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('kind', choices=ARCHIVES)
    parser.add_argument('target', nargs='*')
    parser.add_argument('--list', action='store_true')
    args = parser.parse_args()
    extract(args.kind, args.target, args.list)
