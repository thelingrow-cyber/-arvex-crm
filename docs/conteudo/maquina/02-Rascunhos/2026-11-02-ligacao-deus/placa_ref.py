"""Frase no molde @fealvessn: Times New Roman ~54 px, branco quente, centro-baixo (~70%), sem brilho."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,TAM,LARG=1080,1920,54,760
def placa(texto, saida, centro=1345):
    f=ImageFont.truetype("C:/Windows/Fonts/times.ttf",TAM)
    L=Image.new("L",(W,H),0); d=ImageDraw.Draw(L)
    linhas,at=[], ""
    for p in texto.split(" "):
        t=(at+" "+p).strip()
        if d.textlength(t,font=f)<=LARG: at=t
        else: linhas.append(at); at=p
    linhas.append(at)
    lh=int(TAM*1.2); y=centro-len(linhas)*lh//2
    for t in linhas:
        d.text(((W-d.textlength(t,font=f))/2,y),t,font=f,fill=255); y+=lh
    img=Image.new("RGBA",(W,H),(0,0,0,0))
    img.paste((0,0,0,255),(0,2),L.filter(ImageFilter.GaussianBlur(4)).point(lambda v:int(v*0.3)))
    img.paste((243,236,224,255),(0,0),L)
    img.save(saida)
if __name__=="__main__": placa(sys.argv[1],sys.argv[2])
