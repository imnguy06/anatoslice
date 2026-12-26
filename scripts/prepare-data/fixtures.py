"""Entirely synthetic scalar phantoms for local-import regression tests.

Regenerate only: pydicom 3.0.2, imagecodecs 2026.11.11, nibabel 5.5.0,
numpy 2.5.5. No patient, network access or scanner files required.
"""
from pathlib import Path
import numpy as np
import nibabel as nib
import imagecodecs as ic
from pydicom import Dataset, FileDataset, FileMetaDataset
from pydicom.encaps import encapsulate
from pydicom.uid import (ExplicitVRLittleEndian, ImplicitVRLittleEndian,
    RLELossless, JPEG2000Lossless, JPEGLSLossless, JPEGBaseline8Bit,
    JPEGLosslessSV1, EnhancedCTImageStorage, CTImageStorage, MRImageStorage)

out = Path(__file__).resolve().parents[2]/'tests'/'phantoms'
out.mkdir(exist_ok=True)

def write(name, syntax, n=1, baseline=False, mr=False, empty=False):
    uid = '2.25.700000001'
    ds = FileDataset('', {}, file_meta=FileMetaDataset(), preamble=bytes(128))
    ds.file_meta.TransferSyntaxUID = ExplicitVRLittleEndian if syntax==RLELossless else syntax
    ds.SOPClassUID = MRImageStorage if mr else EnhancedCTImageStorage if n>1 else CTImageStorage
    ds.SOPInstanceUID = uid+'.'+str(sum(ord(c) for c in name))
    ds.StudyInstanceUID = uid+'.1'
    ds.SeriesInstanceUID = uid+('.3' if mr else '.2')
    ds.FrameOfReferenceUID = uid+'.4'
    ds.Modality = 'MR' if mr else 'CT'
    ds.Rows = ds.Columns = 64
    ds.SamplesPerPixel = 1
    ds.PhotometricInterpretation = 'MONOCHROME2'
    ds.BitsAllocated = ds.BitsStored = 8 if baseline else 16
    ds.HighBit = ds.BitsStored-1
    ds.PixelRepresentation = 0
    iop = [0.8,0.6,0,-0.6,0.8,0] if n>1 else [1,0,0,0,1,0]
    spacing = [1,1]
    def transform(i=0):
        t=Dataset()
        t.RescaleSlope = i+1
        t.RescaleIntercept = -1024
        t.RescaleType = 'HU'
        return t
    if n>1:
        ds.NumberOfFrames=n
        shared=Dataset()
        orient=Dataset()
        orient.ImageOrientationPatient=iop
        shared.PlaneOrientationSequence = [orient]
        pm=Dataset()
        pm.PixelSpacing = spacing
        pm.SliceThickness=2
        shared.PixelMeasuresSequence = [pm]
        ds.SharedFunctionalGroupsSequence = [shared]
        frames=[]
        for i in range(n):
            f=Dataset()
            pos=Dataset()
            pos.ImagePositionPatient=[0,0,2*(n-1-i)]
            f.PlanePositionSequence=[pos]
            f.PixelValueTransformationSequence=[transform(i)]
            frames.append(f)
        ds.PerFrameFunctionalGroupsSequence=frames
    else:
        ds.ImagePositionPatient=[0,0,0]
        ds.ImageOrientationPatient=iop
        ds.PixelSpacing=spacing
        ds.SliceThickness=2
        if not mr:
            ds.update(transform())
    y,x=np.mgrid[0:64,0:64]
    arrays=[(x+64*y+i*20).astype('uint8' if baseline else '<u2') for i in range(n)]
    if syntax in [ExplicitVRLittleEndian,ImplicitVRLittleEndian,RLELossless]:
        ds.PixelData=b''.join(a.tobytes() for a in arrays)
        if syntax==RLELossless:
            ds.compress(syntax, generate_instance_uid=False)
    else:
        encode={
            JPEGBaseline8Bit:lambda a:ic.jpeg_encode(a,level=96),
            JPEGLosslessSV1:lambda a:ic.jpeg_encode(a,lossless=True,predictor=1,bitspersample=16),
            JPEGLSLossless:lambda a:ic.jpegls_encode(a),
            JPEG2000Lossless:lambda a:ic.jpeg2k_encode(a,codecformat='J2K',reversible=True, numthreads=1),
        }[syntax]
        ds.PixelData=encapsulate([encode(a) for a in arrays],has_bot=not empty,
                                  fragments_per_frame=2 if syntax==JPEG2000Lossless and not empty else 1)
        ds['PixelData'].is_undefined_length=True
    ds.save_as(out/(name+'.dcm'),enforce_file_format=True)

write('raw',ExplicitVRLittleEndian)
write('mr',ImplicitVRLittleEndian,mr=True)
write('multi',ExplicitVRLittleEndian,3)
write('rle',RLELossless,3)
write('lossless',JPEGLosslessSV1)
write('baseline',JPEGBaseline8Bit,baseline=True)
write('jls',JPEGLSLossless,3,empty=True)
write('j2k',JPEG2000Lossless,3)
for name,fmt in [('oblique',nib.Nifti1Image),('oblique2',nib.Nifti2Image)]:
    aff=np.array([[.8,-.6,0.,12.],[.6,.8,0.,-4.],[0.,0.,2.,0.],[0.,0.,0.,1.]])
    volume=fmt(np.arange(15*15*3,dtype='int16').reshape((15,15,3), order='F'),aff)
    volume.header.set_slope_inter(2,-100)
    volume.header.set_xyzt_units('mm')
    if name=='oblique2':
        volume.set_sform(None,code=0)
        volume.set_qform(aff,code=1)
    nib.save(volume,out/(name+'.nii.gz'))
