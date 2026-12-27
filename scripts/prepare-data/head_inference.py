"""Offline only. Run the named TotalSegmentator weights on a cropped RAS CT.

This is a CPU adapter, NOT a call to the stock TotalSegmentator CLI. Only a
bounded input crop is interpolated. The class decision is made at original
voxel centres. ROIs provide image context, never label values. See CREDITS.
"""
import hashlib
import io
import itertools
import json
from pathlib import Path
import sys
import time
import zipfile

import nibabel as nib
import numpy as np
import scipy.ndimage as ndi
import torch
from dynamic_network_architectures.architectures.unet import PlainConvUNet

WORK = Path(".cache/hn")
WEIGHTS = {
    115: "a9f4a7bd92e093fc0bb5a06450989429df2da1cc4e470d54373b2f3a3175eab9",
    776: "51b759944ea33abc0c8aa83d9766a7dbc650ec76a923ace58bef0364002989da",
    113: "cf28693eec49b7a8448e2ebf0a372da41855a099a26d52d1cffe15a3c7e4b740",
}
# Study, weights, R/A/S crop [start, stop), actual inference spacing in mm.
JOBS = {
    "face": ("s1107", 115, ((55, 178), (122, 218), (77, 199)), (.86, .9, .84)),
    "larynx": ("s1107", 776, ((71, 166), (89, 185), (45, 153)), (.81, .83, 1.00)),
    "jaw": ("s1107", 113, ((82, 151), (154, 214), (105, 153)), (.49, .50, .49)),
    "vessels": ("s1107", 776, ((77, 160), (112, 170), (54, 155)), (.54, .5625, .9875)),
    "head": ("s0152", 115, ((56, 170), (118, 229), (57, 192)), (.82, .86, .85)),
}


def model(number):
    path, = WORK.glob(f"Dataset{number}_*.zip")
    assert hashlib.file_digest(path.open("rb"), "sha256").hexdigest() == WEIGHTS[number]
    with zipfile.ZipFile(path) as z:
        def asset(name):
            item, = [x for x in z.namelist() if x.endswith("/" + name)]
            return z.read(item)
        labels = json.loads(asset("dataset.json"))["labels"]
        plans = json.loads(asset("plans.json"))
        assert plans["image_reader_writer"] == "NibabelIOWithReorient"
        assert plans["transpose_forward"] == [0, 1, 2]
        c = plans["configurations"]["3d_fullres"]
        params = c.get("architecture", {}).get("arch_kwargs")
        strides = c.get("pool_op_kernel_sizes") or params["strides"]
        assert strides == [[1, 1, 1]] + [[2, 2, 2]] * 4 + [[1, 2, 2]]
        net = PlainConvUNet(
            input_channels=1, n_stages=6, features_per_stage=[32, 64, 128, 256, 320, 320],
            conv_op=torch.nn.Conv3d, kernel_sizes=[[3]*3]*6, strides=strides,
            n_conv_per_stage=[2]*6, num_classes=max(labels.values())+1,
            n_conv_per_stage_decoder=[2]*5, conv_bias=True,
            norm_op=torch.nn.InstanceNorm3d, norm_op_kwargs={"affine": True, "eps": 1e-5},
            nonlin=torch.nn.LeakyReLU, nonlin_kwargs={"inplace": True}, deep_supervision=True,
        )
        with torch.serialization.safe_globals([
            (np._core.multiarray.scalar, "numpy.core.multiarray.scalar"),
            np.dtype, np.dtypes.Float64DType, np.dtypes.Float32DType,
        ]):
            data = torch.load(io.BytesIO(asset("fold_0/checkpoint_final.pth")),
                              weights_only=True, map_location="cpu")
        net.load_state_dict(data["network_weights"], strict=True)
        net.decoder.deep_supervision = False
        net.eval().to(memory_format=torch.channels_last_3d)
        return net, plans, c, labels


@torch.inference_mode()
def run(job):
    t = time.monotonic()
    study, number, roi, spacing = JOBS[job]
    path = Path(".cache/atlas") / study / "ct.nii.gz"
    scan = nib.as_closest_canonical(nib.load(path))
    np.testing.assert_allclose(scan.affine[:3, :3], np.eye(3)*1.5, atol=1e-5)
    crop = tuple(slice(a, b) for a, b in roi)
    image = np.asarray(scan.dataobj, dtype=np.float32)[crop].T
    net, plans, c, labels = model(number)
    step = np.array(spacing[::-1]) / 1.5
    tile = np.array(c["patch_size"])
    size = np.maximum(tile, np.ceil((np.array(image.shape)-1)/step).astype(int) + 1)
    delta = (np.array(image.shape)-1 - step*(size-1)) / 2
    scaled = ndi.affine_transform(image, np.diag(step), delta, size, order=1, cval=-1024)
    if c["normalization_schemes"] == ["CTNormalization"]:
        stats = plans["foreground_intensity_properties_per_channel"]["0"]
        scaled = np.clip(scaled, stats["percentile_00_5"], stats["percentile_99_5"])
        scaled = (scaled-stats["mean"])/stats["std"]
    else:
        assert c["normalization_schemes"] == ["ZScoreNormalization"]
        scaled = (scaled-scaled.mean())/scaled.std()
    starts = [np.rint(np.linspace(0, n-m, int(np.ceil((n-m)/(m*.78)))+1)).astype(int)
              for n,m in zip(size,tile)]
    # Weight centre contributions most. Sample logits back at original voxel
    # centres before accumulation (no rounded or interpolated class IDs).
    axes = [delta[k] + step[k]*np.arange(size[k]) for k in range(3)]
    pred = np.zeros((max(labels.values())+1, *image.shape), np.float32)
    norm = np.zeros(image.shape, np.float32)
    jobs = list(itertools.product(*starts))
    print(job, study, number, size, len(jobs), "tiles", flush=True)
    for i, start in enumerate(jobs):
        cut = tuple(slice(a,a+b) for a,b in zip(start,tile))
        x = torch.from_numpy(scaled[cut].copy())[None,None]
        logits = net(x.contiguous(memory_format=torch.channels_last_3d))[0].numpy()
        lo = np.maximum(0, np.ceil([q[j] for q,j in zip(axes,start)]).astype(int))
        hi = np.minimum(image.shape, np.floor([q[j+n-1] for q,j,n in zip(axes,start,tile)]).astype(int)+1)
        into = tuple(slice(a,b) for a,b in zip(lo,hi))
        off = (lo-delta)/step - start
        local = np.ogrid[into]
        window = np.exp(-.5*sum((((p-d)/s-j-(n-1)/2)/(n*.18))**2
                                  for p,d,s,j,n in zip(local,delta,step,start,tile))).astype("f")
        for cls in range(len(logits)):
            pred[cls][into] += window*ndi.affine_transform(
                logits[cls], np.diag(1/step), off, hi-lo, order=1, mode="nearest")
        norm[into] += window
        print(job, i+1, round(time.monotonic()-t,1), "s", flush=True)
    assert np.all(norm>0) and np.isfinite(pred).all()
    result = np.zeros(scan.shape, "uint8")
    result[crop] = pred.argmax(0).T
    filename = WORK / (job+".nii.gz")
    nib.save(nib.Nifti1Image(result, scan.affine), filename)
    stats = {k:int((result==v).sum()) for k,v in labels.items() if v}
    print(job, stats, flush=True)
    detail = dict(study=study, weights=number, sha256=WEIGHTS[number], roi=roi,
                  spacing=spacing, tile=c["patch_size"], counts=stats, classes=labels,
                  inputSha256=hashlib.file_digest(path.open("rb"),"sha256").hexdigest(),
                  maskSha256=hashlib.sha256(result.tobytes()).hexdigest())
    (WORK / (job+".json")).write_text(json.dumps(detail,indent=2)+"\n")


if __name__ == "__main__":
    torch.set_num_threads(2)
    for task in sys.argv[1:] or JOBS:
        run(task)
