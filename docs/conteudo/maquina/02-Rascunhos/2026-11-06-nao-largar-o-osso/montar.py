"""Não largar o osso (06/11): foto da academia + frase na letra da ligação, menor. Story 1080x1920."""
import os, sys
from PIL import Image, ImageOps
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "2026-11-02-ligacao-deus"))
import placa_ref  # noqa: E402
FRASE, TAM, CY = "O segredo é só não largar o osso.", 42, 1625
im = ImageOps.exif_transpose(Image.open(os.path.join(AQUI, "editada-pb.jpg"))).convert("RGB")
im = im.resize((1440, 1920), Image.LANCZOS).crop((180, 0, 1260, 1920))
placa_ref.TAM, placa_ref.LARG = TAM, 900
placa_ref.placa(FRASE, os.path.join(AQUI, "frase.png"), centro=CY)
im.paste(Image.open(os.path.join(AQUI, "frase.png")), (0, 0), Image.open(os.path.join(AQUI, "frase.png")))
im.save(os.path.join(AQUI, "final.jpg"), quality=94)
