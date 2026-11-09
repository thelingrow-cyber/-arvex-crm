import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F="../../../../../tools/video-recut/assets/fontes/InstrumentSerif-Regular.ttf"
W,H=1080,1920
def placa(linhas, sub, topo, tam=124, tsub=50, saida="frase.png"):
    f=ImageFont.truetype(F,tam); fs=ImageFont.truetype(F,tsub)
    L=Image.new("L",(W,H),0); d=ImageDraw.Draw(L); y=topo
    for t in linhas:
        w=d.textlength(t,font=f); d.text(((W-w)/2,y),t,font=f,fill=255); y+=int(tam*0.86)
    y+=int(tam*0.25)
    if sub:
        w=d.textlength(sub,font=fs); d.text(((W-w)/2,y),sub,font=fs,fill=255)
    glow=L.filter(ImageFilter.GaussianBlur(14))
    img=Image.new("RGBA",(W,H),(0,0,0,0))
    img.paste((255,255,255,255),(0,0),glow.point(lambda v:int(v*0.55)))
    img.paste((0,0,0,255),(0,4),L.filter(ImageFilter.GaussianBlur(6)).point(lambda v:int(v*0.35)))
    img.paste((255,255,255,255),(0,0),L.point(lambda v:int(v*0.94)))
    img.save(saida); return img
if __name__=="__main__":
    linhas=["A Costco fabricou","a própria salsicha","pra não subir","25 centavos"]
    p=placa(linhas,"(e quase não lucra com ela)",int(sys.argv[1]))
    q=Image.open("quadro.png").convert("RGBA"); q.alpha_composite(p); q.convert("RGB").save(sys.argv[2],quality=92)
