import re,json,sys
def le(arq):
    U=[];L=None;m=None
    for ln in open(arq,encoding='utf-8').read().split('\n'):
        if ln.startswith('=== '):
            n,_,d=ln[4:].partition(' | '); U.append({'nome':n,'doc':d.strip(),'L':[]}); L=None; continue
        if ln.startswith('# ') and (m is None or re.match(r'# [^|]+ \| ',ln)) :
            p=[x.strip() for x in ln[2:].split(' | ')]; L={'t':p[0],'o':p[1],'arq':p[2] if len(p)>2 else '','blocos':[]}; U[-1]['L'].append(L); m='x'; continue
        r=re.match(r'^([A-Z]): ?(.*)$',ln)
        if r and L is not None and r[1] in 'APDIMUETFQOKCWSVL': L['blocos'].append([r[1],r[2].strip(),[]]); continue
        if L is not None and L['blocos']: L['blocos'][-1][2].append(ln)
    for u in U:
        for l in u['L']:
            cod=lambda b:'\n'.join(b).strip('\n')
            l['aula']=[];l['at']=[];l['q']=[];l['casos']=[];l['arquivos']={};l['doc']=u['doc']
            for k,x,b in l.pop('blocos'):
                c=cod(b)
                if k=='A': l['aula'].append([x,c])
                elif k=='P': l['p']=[re.sub(r'^(sem|se|empreste|devolva|embaixo|depois|o|a|cada) ',lambda m:m[0].capitalize(),y.strip()) for y in x.split(';')]
                elif k=='D': l['d']=x
                elif k=='I': l['ini']=int(x) if x else c
                elif k=='M': l['m']=c
                elif k=='U': l['usa']=[y.strip() for y in x.split(',')]
                elif k=='E' and 'p' not in l and l['aula']: l['aula'][-1].append(x.split(';'))
                elif k=='E' and ' => ' in x: e,_,q=x.partition(' => '); l.setdefault('ex',[]).append([e.split(';'),q.split(' | ')])
                elif k=='E': l['casos'].append(x.split(';'))
                elif k=='T': l['acoes']=[y.strip() for y in x.split(';')]
                elif k=='F': l['arquivos'][x]=c+'\n'
                elif k=='W': l['instala' if x=='instala' else 'aberto']=True
                elif k=='V': l['ver']=[y.strip() for y in x.split(',')]
                elif k=='L': l['node']=True
                elif k=='S': l['prep']=[y for y in b if y.strip()]
                elif k=='K': l['doc']=x
                elif k=='C': l.setdefault('cmds',[]).append([x,c])
                elif k=='Q':
                    y=[z.strip() for z in x.split(' | ')]; a=['quiz',y[0],y[1:-1],y[-1]]; 
                    if c: a.append(['codigo',c.split('\n'),[]])
                    l['at'].append(a)
                elif k=='O': y=[z.strip() for z in x.split(' | ')]; l['at'].append(['ordem',y[0],y[1:]])
            if isinstance(l.get('ini'),int): l['ini']='\n'.join(l['m'].split('\n')[:l['ini']])+'\n'
            l['livre']=bool(re.match('Desafio|Projeto',l['t']))
    return U
if __name__=='__main__':
    for a in sys.argv[1:]:
        U=le(a); print(a,[(u['nome'],len(u['L'])) for u in U],sum(len(u['L']) for u in U))
        for u in U:
            for l in u['L']:
                if not l['aula'] or not (l['at'] or ('m' in l and 'p' in l and 'd' in l and l['arq'])): print('INCOMPLETA',l['t'])
