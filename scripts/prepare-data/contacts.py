"""Visual QA, independent of the renderer. Colour only the selected mask.

Usage from repository root: python scripts/prepare-data/contacts.py
Files other than the fixed de-identified thorax sheet stay in .cache/.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
import nibabel as nib
from scipy.ndimage import binary_erosion

def array(path):
    return np.asanyarray(nib.load(Path('public') / path).dataobj)

def gray(a, lo, hi):
    return Image.fromarray(np.clip((a.astype(float)-lo)*255/(hi-lo),0,255).astype('uint8')).convert('RGB')

def grid(tiles, cols, width, height):
    out = Image.new('RGB',(width*cols,(height+24)*((len(tiles)+cols-1)//cols)),(10,15,17))
    for i,(label,im) in enumerate(tiles):
        x,y = (i%cols)*width,(i//cols)*(height+24)
        im.thumbnail((width-2,height-2))
        out.paste(im,(x+(width-im.width)//2,y+(height-im.height)//2))
        ImageDraw.Draw(out).text((x+6,y+height+2),label,fill=(213,224,227),font_size=14)
    return out

def panel(region, order, out, columns=5):
    d = json.loads(Path(f'public/volumes/{region}/manifest.json').read_text())
    data = array((d['ct'] if 'ct' in d else next(iter(d['sequences'].values()))['image'])['url'])
    masks = array(d['labels']['url'])
    tiles = []
    for number in order:
        obj = next(o for o in d['objects'] if o['id']==number)
        x,y,z = obj['point']
        assert masks[x,y,z]==number
        if region=='knee':
            scan,mask = data[x,::-1,::-1].T,masks[x,::-1,::-1].T
            s,axis,window = x,'x',(0,590)
        else:
            scan,mask = data[::-1,::-1,z].T,masks[::-1,::-1,z].T
            s,axis = z,'z'
            window = (-1040,420) if number<7 and region=='thorax' else (-480,1000) if 22<=number<=30 or (region=='cervical' and number<8) else (-145,390)
        crop = gray(scan,*window)
        edge = (mask==number) & ~binary_erosion(mask==number)
        ink = Image.fromarray((edge*255).astype('uint8'))
        scale = 3 if region!='thorax' else 1.48
        size = tuple(int(v*scale) for v in crop.size)
        tile = crop.resize(size,Image.Resampling.BILINEAR)
        tile.paste((23,240,201),mask=ink.resize(size,Image.Resampling.NEAREST))
        name = obj['sources'][0].split('/')[-1].replace('heart_','')
        tiles.append((f'{number:02d}  {name}   {axis}={s}',tile))
    grid(tiles,columns,356,290).save(out)

def privacy():
    tiles = []
    for row in json.loads(Path('docs/qa/pixels.json').read_text())['files']:
        path = row['file']
        if not row['flagged'] and not path.startswith(('volumes/knee/','volumes/cervical/')): continue
        volume = array(path)
        slices = [n-1 for n in row['flagged']] or np.linspace(0,row['planes']-1,10).astype(int)
        low, high = np.percentile(volume,[0.2,99.8])
        for s in slices:
            im = gray(volume[::-1,::-1,s].T,low,high)
            tiles.append((f'{path.split("/")[1]}  {s+1}',im.resize((im.width*2,im.height*2))))
    grid(tiles,5,282,254).save('.cache/pixel-review.png')

if __name__=='__main__':
    panel('thorax',[*range(1,25),*range(31,36),69],'docs/qa/atlas-thorax.png')
    panel('knee',range(1,5),'.cache/knee-review.png',4)
    panel('cervical',range(1,19),'.cache/neck-review.png',4)
    privacy()
