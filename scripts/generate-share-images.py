"""Generate square, social-safe JPEGs from existing public thumbnails, no network."""
import json,sys,os
from PIL import Image,ImageOps,ImageFilter
out=sys.argv[1]
for plan in json.load(sys.stdin):
    with Image.open(plan["source"]) as source:
        # Keep every visible pixel of the poster, never crop its text. Subdued
        # blurred thumbnail background extends portrait art to a square.
        art=ImageOps.exif_transpose(source).convert("RGB")
        matte=ImageOps.fit(art,(1080,1080),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(60))
        matte=Image.blend(matte,Image.new("RGB",(1080,1080),"#64143b"),0.65)
        fg=ImageOps.contain(art,(1000,1000),Image.Resampling.LANCZOS)
        matte.paste(fg,((1080-fg.width)//2,(1080-fg.height)//2))
        dest=os.path.join(out,plan["id"]+".jpg")
        matte.save(dest,"JPEG",quality=83,optimize=True,progressive=False,subsampling=1)
        if os.stat(dest).st_size>450000:
            matte.save(dest,"JPEG",quality=72,optimize=True,progressive=False,subsampling=1)
