"""Range-read a single TotalSegmentator MRI v3.0.0 series, including its own masks."""
import hashlib
import re
from pathlib import Path
import sys
import zipfile
from fetch import ZipReader

URL = "https://zenodo.org/records/22688334/files/TotalsegmentatorMRI_dataset_v300.zip?download=1"


def fetch_mr(code):
    assert re.fullmatch(r"s[0-9]{4}", code)
    raw = ZipReader("", external=("hn/mri3", URL, 15201570846))
    target = Path(".cache/hn") / code
    target.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(raw) as z:
        row, = [r.split(";") for r in z.read(next(n for n in z.namelist() if n.endswith("meta.csv")))
                .decode("utf-8-sig").splitlines() if r.startswith(code+";")]
        assert row[2] == "mri cervical spine" and row[10] == "usb"
        print(code, row[2], "thickness, sequence, TR, TE:", row[5:9], flush=True)
        selected = [p for p in z.infolist() if f"/{code}/" in p.filename and
                    Path(p.filename).name in {s+".nii.gz" for s in
                    ("mri","vertebrae","intervertebral_discs","spinal_cord","brain")}]
        assert len(selected) == 5
        raw.prefetch(min(p.header_offset for p in selected),
                     max(p.header_offset+p.compress_size for p in selected)+2048)
        for entry in selected:
            contents = z.read(entry)
            filename = Path(entry.filename).name
            (target / filename).write_bytes(contents)
            print(filename, hashlib.sha256(contents).hexdigest(), flush=True)


if __name__ == "__main__":
    for study in sys.argv[1:] or ["s0417"]:
        fetch_mr(study)
