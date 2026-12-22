"""Correr depois de alterar qualquer ficheiro da app: gera a nova versão para os telemóveis receberem a atualização."""
import hashlib,json,os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=lambda f:os.path.join(R,f)
skip={'sw.js','README.md','.nojekyll'}
fs=sorted(os.path.relpath(os.path.join(d,f),R).replace(os.sep,'/') for d,_,F in os.walk(R) for f in F if '/.git' not in d+'/' and 'tools' not in d)
fs=[f for f in fs if f not in skip]
idx=open(P('index.html'),encoding='utf8').read();idx=re.sub(r' data-v="[^"]*"','',idx)
h=hashlib.sha1()
for f in fs:h.update(idx.encode() if f=='index.html' else open(P(f),'rb').read())
v=h.hexdigest()[:10]
open(P('index.html'),'w',encoding='utf8').write(idx.replace('data-pwa="1"',f'data-pwa="1" data-v="{v}"',1))
sw=open(P('sw.js'),encoding='utf8').read()
sw=re.sub(r"const C='treinos-[^']*',F=\[.*?\];",lambda m:f"const C='treinos-{v}',F={json.dumps(['./']+[f for f in fs if f!='index.html'])};",sw,count=1,flags=re.S)
open(P('sw.js'),'w',encoding='utf8').write(sw);print('versão',v,len(fs),'ficheiros')
