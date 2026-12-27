
/* ===== GPS estilo GTA ===== */
{
/* Sentidos: reglas locales y, con conexión, etiquetas oneway de OpenStreetMap */
const DESVIO=20,LLEGADA=12,ROJO='#ff2338';
/* GRAFO: nodos solo sobre calzadas (t!=2 excluye las peatonales), cada 8 m como máximo */
const N=[],ids=new Map();
const nodo=(px,pz)=>{const k=px.toFixed(1)+','+pz.toFixed(1);let i=ids.get(k);if(i===undefined){i=N.length;N.push({x:px,z:pz,s:[],v:[]});ids.set(k,i)}return i};
const tramos=[];
for(const[pts,,t,nom]of P.c){if(t==2)continue;
 /* cruce de la mediana de Manacor: el recorrido real no gira aquí */
 if(/Beatriu/.test(nom)&&pts.every(p=>p[1]<-425))continue;
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/8)||1;let p=nodo(...a);
  for(let k=1;k<=n;k++){const q=k==n?nodo(...b):nodo(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);if(q!=p){N[p].v.push(q);N[q].v.push(p);tramos.push([p,q,0,nom||''])}p=q}}}
/* 1) reglas locales: 1 = de a hacia b, -1 = de b hacia a, 0 = doble sentido */
const medio=([a,b])=>{const A=N[a],B=N[b],L=Math.hypot(B.x-A.x,B.z-A.z)||1;return[(A.x+B.x)/2,(A.z+B.z)/2,(B.x-A.x)/L,(B.z-A.z)/L]};
const M=tramos.map(medio);
tramos.forEach((t,i)=>{const[x_,z_,ux,uz]=M[i],nom=t[3];
 if(/Barceló i Combis/.test(nom))t[2]=1; /* bajada hacia Manacor */
 else if(/Llu.s Mart|Can Curt/.test(nom))t[2]=ux>0?1:-1; /* hacia el oeste, deducido del recorrido real */
 else if(/Garcia Orell/.test(nom))t[2]=(x_+240.5)*uz-(z_+250)*ux<0?1:-1; /* rotonda antihoraria */
 else if(nom){/* calzadas paralelas del mismo nombre: la contraria queda a la izquierda */
  for(let j=0;j<M.length;j++){if(tramos[j][3]!=nom)continue;const dx=M[j][0]-x_,dz=M[j][1]-z_,largo=dx*ux+dz*uz,lado=dx*uz-dz*ux;
   if(Math.abs(largo)<6&&Math.abs(lado)>6&&Math.abs(lado)<24&&Math.abs(ux*M[j][2]+uz*M[j][3])>.95){t[2]=lado>0?1:-1;break}}}});
const orientar=()=>{for(const n of N)n.s=[];for(const[a,b,u]of tramos){const l=Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z);if(u>=0)N[a].s.push([b,l]);if(u<=0)N[b].s.push([a,l])}};
orientar();
/* 2) datos públicos de OpenStreetMap (se guardan en el navegador) */
async function cargarOSM(){const LA=39.575445,LO=2.658045,K=111320*Math.cos(LA*Math.PI/180),R=P.r+30;
 let d;try{d=JSON.parse(localStorage.getItem('osm-sentidos'))}catch(e){}
 if(!d){const q=`[out:json][timeout:25];way[highway](${LA-R/111320},${LO-R/K},${LA+R/111320},${LO+R/K});out tags geom;`;
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})});if(!r.ok)throw 0;
  d=(await r.json()).elements.filter(w=>w.geometry&&!/foot|pedestrian|cycle|path|steps/.test(w.tags.highway)).map(w=>{const t=w.tags;return[t.oneway=='-1'?-1:t.oneway=='yes'||t.junction=='roundabout'?1:0,w.geometry.map(p=>[(LO-p.lon)*K,(p.lat-LA)*111320])]});
  try{localStorage.setItem('osm-sentidos',JSON.stringify(d))}catch(e){}}
 const G=new Map();for(const[u,g]of d)for(let i=1;i<g.length;i++){const a=g[i-1],b=g[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=Math.ceil(L/20);
  for(let k=0;k<=n;k++){const key=Math.floor((a[0]+(b[0]-a[0])*k/n)/30)+','+Math.floor((a[1]+(b[1]-a[1])*k/n)/30);(G.get(key)||G.set(key,new Set()).get(key)).add([u,a,b,(b[0]-a[0])/L,(b[1]-a[1])/L])}}
 let hechos=0;tramos.forEach((t,i)=>{const[x_,z_,ux,uz]=M[i];let m=5,s_=null;const cx=Math.floor(x_/30),cz=Math.floor(z_/30);
  for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const[u,a,b,vx,vz]of G.get((cx+p)+','+(cz+q))||[]){const c=ux*vx+uz*vz;if(Math.abs(c)<.85)continue;const e=seg(x_,z_,{x:a[0],z:a[1]},{x:b[0],z:b[1]})[0];if(e<m){m=e;s_=u*Math.sign(c)}}
  if(s_!==null){t[2]=s_;hechos++}});
 orientar();if(ruta)calcular();aviso('Sentidos de OpenStreetMap cargados')}
/* solo se puede marcar en la red principal conectada */
const red=new Array(N.length).fill(0);let principal=0,mayor=0,comp=0;
N.forEach((_,i)=>{if(red[i])return;comp++;let n=0;const pila=[i];red[i]=comp;while(pila.length){const a=pila.pop();n++;for(const b of N[a].v)if(!red[b]){red[b]=comp;pila.push(b)}}if(n>mayor){mayor=n;principal=comp}});
const seg=(px,pz,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,u=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/(dx*dx+dz*dz||1)));return[Math.hypot(px-a.x-dx*u,pz-a.z-dz*u),a.x+dx*u,a.z+dz*u]};
const cercano=(px,pz)=>{let m=1e9,r=-1;N.forEach((n,i)=>{const e=Math.hypot(n.x-px,n.z-pz);if(e<m&&red[i]==principal){m=e;r=i}});return r};
/* A* con montículo binario; sale del tramo más próximo al coche */
function ruta_(px,pz,fin){let m=1e9,t0;for(const t of tramos){if(red[t[0]]!=principal)continue;const e=seg(px,pz,N[t[0]],N[t[1]]);if(e[0]<m){m=e[0];t0=[t,e]}}
 const[[a,b,uni],[,sx,sz]]=t0,G=new Map(),de=new Map(),H=[],F=N[fin],hecho=new Set();
 const mete=(i,g,p)=>{if(G.has(i)&&G.get(i)<=g)return;G.set(i,g);de.set(i,p);H.push([g+Math.hypot(N[i].x-F.x,N[i].z-F.z),i]);let k=H.length-1;while(k){const j=(k-1)>>1;if(H[j][0]<=H[k][0])break;[H[j],H[k]]=[H[k],H[j]];k=j}};
 const saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let k=0;for(;;){let j=2*k+1;if(j>=H.length)break;if(j+1<H.length&&H[j+1][0]<H[j][0])j++;if(H[k][0]<=H[j][0])break;[H[j],H[k]]=[H[k],H[j]];k=j}}return r[1]};
 if(uni<=0)mete(a,Math.hypot(N[a].x-sx,N[a].z-sz),-1);if(uni>=0)mete(b,Math.hypot(N[b].x-sx,N[b].z-sz),-1);
 while(H.length){const i=saca();if(i==fin){const r=[];for(let j=i;j>=0;j=de.get(j))r.push(N[j]);r.push({x:sx,z:sz});return r.reverse()}if(hecho.has(i))continue;hecho.add(i);for(const[j,l]of N[i].s)mete(j,G.get(i)+l,i)}
 return null}
/* ESTADO E INTERFAZ */
let destino=-1,ruta=null,resto=0,ultimo=0,recalculo=0;
const el=(tag,css,txt,padre)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=txt;padre.appendChild(e);return e};
const mapa=$('mapa');
const barra=el('div','position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));display:none;gap:8px;white-space:nowrap','',mapa);
const bTp=el('button','','Teletransportarse',barra),bBorra=el('button','','Borrar ruta',barra),bCierra=el('button','','Cerrar mapa',barra);
const dist_=el('div','position:absolute;left:6px;bottom:6px;background:#0b0e12e6;border-left:3px solid #ff2338;border-radius:4px;padding:3px 9px;font:700 14px/18px system-ui;font-variant-numeric:tabular-nums;pointer-events:none','',mapa);dist_.hidden=true;
/* guía 3D: flechas sobre el asfalto y columna de luz en el destino */
const forma=new T.Shape([[0,1],[.8,-.1],[.8,-.6],[0,.35],[-.8,-.6],[-.8,-.1]].map(p=>new T.Vector2(...p)));
const flechas=new T.InstancedMesh(new T.ShapeGeometry(forma).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xff2338,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}),16);
const faro_=new T.Mesh(new T.CylinderGeometry(1.4,1.4,60,20,1,true),new T.MeshBasicMaterial({color:0xff2338,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,fog:false}));
flechas.frustumCulled=false;flechas.visible=faro_.visible=false;scene.add(flechas,faro_);
const o=new T.Object3D();
function guia(){let n=0,s=6;for(let i=1,acum=0;i<ruta.length&&n<16;i++){const a=ruta[i-1],b=ruta[i],L=Math.hypot(b.x-a.x,b.z-a.z);
  while(s<=acum+L&&n<16){const u=(s-acum)/(L||1);o.position.set(a.x+(b.x-a.x)*u,.13,a.z+(b.z-a.z)*u);o.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);o.updateMatrix();flechas.setMatrixAt(n++,o.matrix);s+=5}acum+=L}
 flechas.count=n;flechas.instanceMatrix.needsUpdate=true}

{const N={ambos:'teclado y mando',teclado:'solo teclado',mando:'solo mando'},O=Object.keys(N),b=document.createElement('button'),rot=()=>b.textContent='Control: '+N[window.control];
 b.onclick=()=>{b.blur();
  /* suelta las teclas pulsadas antes de cambiar, para que ninguna se quede atascada */
  dispatchEvent(new Event('blur'));
  window.control=O[(O.indexOf(window.control)+1)%3];try{localStorage.setItem('control',window.control)}catch(e){}rot();aviso('Control: '+N[window.control])};
 rot();document.getElementById('menu').appendChild(b)}
const texto=m=>m<1000?Math.round(m/5)*5+' m':(m/1000).toFixed(1).replace('.',',')+' km';
function borrar(){destino=-1;ruta=null;flechas.visible=faro_.visible=false;dist_.hidden=true;bTp.hidden=bBorra.hidden=true}
function calcular(){ruta=ruta_(x,z,destino);if(!ruta){aviso('No hay ruta hasta ese punto');borrar();return}faro_.visible=true;dist_.hidden=false;bTp.hidden=bBorra.hidden=false;actualizar()}
/* recorta lo recorrido; si te desvías, recalcula */
function actualizar(){if(!ruta)return;const F=N[destino];
 if(Math.hypot(F.x-x,F.z-z)<LLEGADA){borrar();aviso('Has llegado a tu destino');return}
 let m=1e9,k=1,q;for(let i=1;i<Math.min(ruta.length,14);i++){const e=seg(x,z,ruta[i-1],ruta[i]);if(e[0]<m){m=e[0];k=i;q=e}}
 if(m>DESVIO){if(performance.now()-recalculo>1000){recalculo=performance.now();ruta=ruta_(x,z,destino);if(!ruta)return borrar()}}
 else if(q)ruta.splice(0,k,{x:q[1],z:q[2]});
 resto=0;for(let i=1;i<ruta.length;i++)resto+=Math.hypot(ruta[i].x-ruta[i-1].x,ruta[i].z-ruta[i-1].z);
 dist_.textContent=texto(resto);guia()}
/* dibujo en minimapa y mapa grande (ox,oz: origen; e: píxeles por metro) */
window.gpsDibuja=(g,ox,oz,e)=>{const ahora=performance.now();if(ahora-ultimo>150){ultimo=ahora;actualizar()}
 if(grande&&vista_.z>=2)callejero(g,e);
 if(!ruta)return;g.save();g.lineJoin=g.lineCap='round';g.beginPath();ruta.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x-ox,p.z-oz));
 g.strokeStyle='#3a0008';g.lineWidth=9/e;g.stroke();g.strokeStyle=ROJO;g.lineWidth=5.5/e;g.stroke();
 const F=N[destino];let dx=F.x-ox,dz=F.z-oz;
 if(!grande){const r=Math.hypot(dx,dz),max=85/e;if(r>max){dx*=max/r;dz*=max/r}}
 g.fillStyle=ROJO;g.strokeStyle='#fff';g.lineWidth=3/e;g.beginPath();g.arc(dx,dz,9/e,0,7);g.fill();g.stroke();g.restore()};
function callejero(g,e){g.save();g.strokeStyle='#c9cfd6';g.lineCap='round';
 for(const[p,an,t]of P.c){if(t==2)continue;g.lineWidth=an*.8;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));g.stroke()}
 g.strokeStyle='#1d4f91';g.lineWidth=1.8/e;const puestas=[],W=g.canvas.width,H=g.canvas.height,m=g.getTransform();
 const libre_=(px,pz,d)=>{const sx=m.a*px+m.e,sy=m.d*pz+m.f;if(sx<0||sy<0||sx>W||sy>H||puestas.some(q=>Math.hypot(q[0]-sx,q[1]-sy)<d))return false;puestas.push([sx,sy]);return true};
 for(const[a,b,u]of tramos){if(!u)continue;const A=N[u>0?a:b],B=N[u>0?b:a],px=(A.x+B.x)/2,pz=(A.z+B.z)/2;if(!libre_(px,pz,45))continue;
  g.save();g.translate(px,pz);g.rotate(Math.atan2(B.z-A.z,B.x-A.x));g.beginPath();g.moveTo(-6/e,0);g.lineTo(6/e,0);g.moveTo(1/e,-5/e);g.lineTo(6/e,0);g.lineTo(1/e,5/e);g.stroke();g.restore()}
 if(vista_.z>=3){const vistos=[];g.setTransform(1,0,0,1,0,0);g.font='600 12px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000c';g.fillStyle='#fff';
  for(const[p,,,nom]of P.c){if(!nom)continue;const q=p[p.length>>1],sx=m.a*q[0]+m.e,sy=m.d*q[1]+m.f;if(sx<0||sy<0||sx>W||sy>H||vistos.some(v_=>v_[0]==nom&&Math.hypot(v_[1]-sx,v_[2]-sy)<300))continue;vistos.push([nom,sx,sy]);g.strokeText(nom,sx,sy-8);g.fillText(nom,sx,sy-8)}}
 g.restore()}
/* zoom (rueda, pellizco, botones) y arrastre */
const lim=c=>Math.max(-P.r,Math.min(P.r,c));
const escala=()=>{const c=$('gps');return Math.min(c.width,c.height-60)/(2*P.r)*vista_.z};
const punto=ev=>{const c=$('gps'),r=c.getBoundingClientRect();return[(ev.clientX-r.left)*c.width/r.width-c.width/2,(ev.clientY-r.top)*c.height/r.height-c.height/2]};
function zoomA(f,sx=0,sy=0){const a=escala();vista_.z=Math.max(1,Math.min(10,vista_.z*f));const b=escala();vista_.x=lim(vista_.x+sx/b-sx/a);vista_.y=lim(vista_.y+sy/b-sy/a)}
const dedos=new Map();let movido=0;
mapa.addEventListener('wheel',ev=>{if(!grande)return;ev.preventDefault();zoomA(Math.exp(-ev.deltaY*.0015),...punto(ev))},{passive:false});
mapa.addEventListener('pointerdown',ev=>{if(!grande||ev.target.tagName=='BUTTON')return;if(!dedos.size)movido=0;dedos.set(ev.pointerId,punto(ev))});
addEventListener('pointermove',ev=>{const a=dedos.get(ev.pointerId);if(!a)return;const b=punto(ev),otro=[...dedos].find(d=>d[0]!=ev.pointerId),dx=b[0]-a[0],dy=b[1]-a[1];movido+=Math.hypot(dx,dy);
 if(otro){const o=otro[1];movido+=20;zoomA(Math.hypot(b[0]-o[0],b[1]-o[1])/(Math.hypot(a[0]-o[0],a[1]-o[1])||1),(b[0]+o[0])/2,(b[1]+o[1])/2)}
 else{vista_.x=lim(vista_.x+dx/escala());vista_.y=lim(vista_.y+dy/escala())}dedos.set(ev.pointerId,b)});
for(const t of['pointerup','pointercancel'])addEventListener(t,ev=>dedos.delete(ev.pointerId));
/* toque en el mapa */
mapa.onclick=ev=>{if(!grande){vista_.z=3;vista_.x=x;vista_.y=z;ampliar(true);return}
 if(movido>8){movido=0;return}
 const e=escala(),[sx,sy]=punto(ev),wx=vista_.x-sx/e,wz=vista_.y-sy/e;
 if(destino>=0&&Math.hypot(N[destino].x-wx,N[destino].z-wz)*e<22)return borrar();
 if(Math.abs(wx)>P.r||Math.abs(wz)>P.r)return;
 destino=cercano(wx,wz);faro_.position.set(N[destino].x,30,N[destino].z);calcular()};
const boton=(b,f)=>b.onclick=ev=>{ev.stopPropagation();b.blur();f()};
boton(el('button','','+',barra),()=>zoomA(1.5));boton(el('button','','−',barra),()=>zoomA(1/1.5));
boton(bBorra,borrar);
boton(bCierra,()=>ampliar(false));
boton(bTp,()=>{const F=N[destino],V=N[F.v[0]];x=F.x;z=F.z;th=Math.atan2(V.x-F.x,V.z-F.z);v=vy=guin=acel=0;window.prof=0;first=true;borrar();ampliar(false)});
const ampliar0=ampliar;ampliar=si=>{ampliar0(si);barra.style.display=si?'flex':'none'};
addEventListener('keydown',ev=>{if(ev.key=='Escape')barra.style.display='none'});
borrar();
/* aviso de dirección contraria */
setInterval(()=>{if(Math.abs(v)<2||window.prof<-.5)return;let m=5,t_;tramos.forEach(t=>{const e=seg(x,z,N[t[0]],N[t[1]])[0];if(e<m){m=e;t_=t}});
 if(!t_||!t_[2])return;const[,,ux,uz]=medio(t_),av=Math.sign(v)*(Math.sin(th)*ux+Math.cos(th)*uz)*t_[2];if(av<-.7)aviso('⛔ Dirección contraria')},1500);
cargarOSM().catch(()=>aviso('Sin datos de OpenStreetMap: uso reglas locales'));
window.gpsPrueba={N,ruta_,cercano,tramos};
}
