import re,glob,os
L=open('js/coches.js',encoding='utf8').read().split('\n')
i=next(i for i,l in enumerate(L) if 'COCHES=' in l)
quita=[j for j,l in enumerate(L) if re.match(r"\s*\{id:'(m4|p1|gt3rs|aventador)'",l)]
print('inicio',i,L[i][:80],'quita',quita,[L[j][-12:] for j in quita],L[quita[-1]+1][:60])
L=[l for j,l in enumerate(L) if j not in quita]
s='\n'.join(L).replace("nombre:'Coche rojo clásico'","nombre:'Deportivo rojo V8 (GabryRNR)'")
open('js/coches.js','w',encoding='utf8').write(s)
