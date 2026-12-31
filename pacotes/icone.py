# Desenha o ícone do Programaqui: um P feito do cursor amarelo e do sinal > do terminal, com um traço de vidro embaixo.
# Uso: python3 pacotes/icone.py (precisa de rsvg-convert e ImageMagick)
import os, subprocess
def marca(peq=False,un='p'):
    # Cursor amarelo, sinal > e, embaixo, o traço de vidro azul claro
    l=34 if peq else 30
    traco=f'<rect x="120" y="180" width="80" height="26" rx="13" fill="#9BE4FF"/>' if peq else f'<rect x="119" y="185" width="80" height="24" rx="12" fill="#04394d" fill-opacity=".28"/><rect x="117" y="180" width="80" height="24" rx="12" fill="url(#{un}v)"/><rect x="118" y="181" width="78" height="22" rx="11" fill="none" stroke="#F2FCFF" stroke-opacity=".85" stroke-width="2"/><path d="M129 187.500h50" stroke="#fff" stroke-opacity=".9" stroke-width="3.500" stroke-linecap="round"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="{un}f" x2=".6" y2="1"><stop stop-color="#2FCBA6"/><stop offset="1" stop-color="#0A6C86"/></linearGradient><linearGradient id="{un}c" x2="0" y2="1"><stop stop-color="#FFE48A"/><stop offset="1" stop-color="#FFC22E"/></linearGradient><linearGradient id="{un}v" x2="0" y2="1"><stop stop-color="#D3F4FF" stop-opacity=".95"/><stop offset="1" stop-color="#6CCBF7" stop-opacity=".78"/></linearGradient></defs><rect width="256" height="256" rx="58" fill="url(#{un}f)"/><rect x="2" y="2" width="252" height="252" rx="56" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><path d="M122 63l66 45-66 45" fill="none" stroke="#fff" stroke-width="{l}" stroke-linecap="round" stroke-linejoin="round"/><rect x="58" y="46" width="{l+4}" height="164" rx="{13 if peq else 12}" fill="url(#{un}c)"/>{traco}</svg>'''
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
open('icones/programaqui.svg','w').write(marca()); open('/tmp/pp.svg','w').write(marca(True)); open('ui/capas/marca.svg','w').write(marca(True)); open('ui/capas/marca-g.svg','w').write(marca())
for s in(16,32,48,64,128,256,512):
    o='/tmp/pp.svg' if s<48 else 'icones/programaqui.svg'; d=f'linux/share/icons/hicolor/{s}x{s}/apps'; os.makedirs(d,exist_ok=True)
    subprocess.run(['rsvg-convert','-w',str(s),o,'-o',f'icones/programaqui-{s}.png'],check=True); subprocess.run(['cp',f'icones/programaqui-{s}.png',d+'/programaqui.png'],check=True)
os.makedirs('linux/share/icons/hicolor/scalable/apps',exist_ok=True); subprocess.run(['cp','icones/programaqui.svg','linux/share/icons/hicolor/scalable/apps/'],check=True)
subprocess.run(['convert']+[f'icones/programaqui-{s}.png' for s in(16,32,48,64,128,256)]+['icones/programaqui.ico'],check=True)
