# Desenha o ícone do Programaqui: um P feito do cursor amarelo e do sinal > do terminal, com um traço azul translúcido embaixo.
# Uso: python3 pacotes/icone.py (precisa de rsvg-convert e ImageMagick)
import os, subprocess
def _base(id,c1,c2,V=256,fio=1):
    """A base de todos os ícones: cantos arredondados, cor em degradê e um fio de luz fino na borda"""
    r=V*.225; e=V/256
    return (f'<linearGradient id="{id}f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient><linearGradient id="{id}o" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>',
        f'<rect width="{V}" height="{V}" rx="{r:g}" fill="url(#{id}f)"/>'+(f'<rect x="{1.5*e:g}" y="{1.5*e:g}" width="{V-3*e:g}" height="{V-3*e:g}" rx="{r-1.5*e:g}" fill="none" stroke="url(#{id}o)" stroke-width="{3*e:g}"/>' if fio else ''))
def _sombra(id,cor,V=256,op=.32):
    e=V/256
    return f'<filter id="{id}s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="{7*e:g}" stdDeviation="{7*e:g}" flood-color="{cor}" flood-opacity="{op}"/></filter>'
def marca(peq=False,un='p'):
    # Três camadas: o cursor amarelo, o sinal > e o traço de vidro azul claro, translúcido
    d,f=_base(un,'#2FCBA6','#0A6C86'); l=34 if peq else 30
    d+=f'<linearGradient id="{un}c" x2="0" y2="1"><stop stop-color="#FFE080"/><stop offset="1" stop-color="#FFC22E"/></linearGradient><linearGradient id="{un}v" x2="0" y2="1"><stop stop-color="#BDEBFF" stop-opacity=".88"/><stop offset="1" stop-color="#7FD2FA" stop-opacity=".72"/></linearGradient>'+_sombra(un,'#02303f')
    sh='' if peq else f' filter="url(#{un}s)"'
    traco='<rect x="112" y="176" width="96" height="36" rx="18" fill="#A5E3FF"/>' if peq else f'<g{sh}><rect x="107" y="174" width="106" height="38" rx="19" fill="url(#{un}v)"/></g><rect x="108" y="175" width="104" height="36" rx="18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs>{d}</defs>{f}<g{sh}><rect x="58" y="44" width="{l+4}" height="168" rx="{(l+4)/2:g}" fill="url(#{un}c)"/></g><g{sh}><path d="M122 60l66 45-66 45" fill="none" stroke="#fff" stroke-width="{l}" stroke-linecap="round" stroke-linejoin="round"/></g>{traco}</svg>'''
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
open('icones/programaqui.svg','w').write(marca()); open('/tmp/pp.svg','w').write(marca(True)); open('ui/capas/marca.svg','w').write(marca(True)); open('ui/capas/marca-g.svg','w').write(marca())
for s in(16,32,48,64,128,256,512):
    o='/tmp/pp.svg' if s<48 else 'icones/programaqui.svg'; d=f'linux/share/icons/hicolor/{s}x{s}/apps'; os.makedirs(d,exist_ok=True)
    subprocess.run(['rsvg-convert','-w',str(s),o,'-o',f'icones/programaqui-{s}.png'],check=True); subprocess.run(['cp',f'icones/programaqui-{s}.png',d+'/programaqui.png'],check=True)
os.makedirs('linux/share/icons/hicolor/scalable/apps',exist_ok=True); subprocess.run(['cp','icones/programaqui.svg','linux/share/icons/hicolor/scalable/apps/'],check=True)
subprocess.run(['convert']+[f'icones/programaqui-{s}.png' for s in(16,32,48,64,128,256)]+['icones/programaqui.ico'],check=True)
