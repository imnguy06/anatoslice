"""Remove metadata, resample to a convenient display size, preserve Dx / Sin."""
import hashlib
import io
from PIL import Image
from build import WORK, PUBLIC

src = WORK / 'pa.jpg'
assert hashlib.sha256(src.read_bytes()).hexdigest() == '4cbbcf805291db949e4ff085ca3c7258b2823de21b2857ae684e6c91ff9a38a4'
im = Image.open(src).convert('L')
im.thumbnail((1440,1650),Image.Resampling.LANCZOS)
new = Image.frombytes('L',im.size,im.tobytes())
data = io.BytesIO()
new.save(data,format='WEBP',lossless=True,method=6)
b = data.getvalue()
digest = hashlib.sha256(b).hexdigest()
name = 'pa.'+digest[:10]+'.webp'
(PUBLIC/'cases'/'xray'/name).write_bytes(b)
print(name,im.size,digest)
