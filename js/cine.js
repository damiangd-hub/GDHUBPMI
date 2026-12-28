/* PRESETS, PINTURA, LIMPIAPARABRISAS, LLUVIA EN EL CRISTAL Y MODO FOTO */
(()=>{
const lee=(c,d)=>{try{return localStorage.getItem(c)??d}catch(e){return d}},pone=(c,v)=>{try{localStorage.setItem(c,v)}catch(e){}};
const menu=$('menu');
const boton=(texto,fn,donde)=>{const b=document.createElement('button');b.textContent=texto;b.onclick=()=>{b.blur();fn(b)};(donde||menu).appendChild(b);return b};

/* 1. PRESETS */
const PRE={rp:{nombre:'RP / Doble ventana',post:false,sombra:1024,pr:1,grano:0},alto:{nombre:'Alto',post:true,sombra:2048,pr:1.5,grano:0},cine:{nombre:'FH Cinema',post:true,sombra:2048,pr:2,grano:.035},ultra:{nombre:'Ultra (PC)',post:true,sombra:4096,pr:2.5,superm:1.75,msaa:8,grano:0}};
let preset=lee('preset','alto');if(!PRE[preset]||MOVIL&&preset==='ultra')preset='alto';
let activo;
function aplica(){const id=!MOVIL&&innerWidth<900?'rp':preset,P_=PRE[id];if(id===activo)return;activo=id;
 window.prMax=P_.pr;window.prSuper=P_.superm||0;pr=Math.min(Math.max(devicePixelRatio,window.prSuper),P_.pr);R.setPixelRatio(pr);
 sun.shadow.mapSize.set(P_.sombra,P_.sombra);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 window.ultra?.(id==='ultra');
 if(window.graficos){window.graficos.msaa(P_.msaa||4);window.graficos.activa(P_.post);window.graficos.u.g.value=P_.grano}}
const bp=boton('',()=>{const l=Object.keys(PRE).filter(i=>!MOVIL||i!=='ultra');preset=l[(l.indexOf(preset)+1)%l.length];pone('preset',preset);rotulaP();aplica()});
const rotulaP=()=>bp.textContent='Preset: '+PRE[preset].nombre;rotulaP();aplica();addEventListener('resize',aplica);
let expo=+lee('expo',1)||1;
const be=boton('',()=>{expo=expo>=1.2?.8:Math.round((expo+.1)*10)/10;pone('expo',expo);exp()});
const exp=()=>{be.textContent='Exposición: '+expo;if(window.graficos)window.graficos.u.ex.value=expo};exp();

/* 2. PINTURA: barniz nítido sin quemar */
function pinta(a){a?.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshPhysicalMaterial||m.transparent||m.userData.cine||ACTUAL.id=='f40'&&a===coche)return;
 m.userData.cine=1;m.clearcoat=1;m.clearcoatRoughness=.08;m.roughness=.3;m.metalness=.3;m.envMapIntensity=.95;m.needsUpdate=true})}

/* 3. LIMPIAPARABRISAS: se separan las escobillas que trae cada modelo y se giran sobre el cristal */
const MAPA={gt3rs:3,f40:-1,m4:2,p1:25,aventador:11};
function monta(a){if(!a||a.userData.limpia)return;const id=a===coche?ACTUAL.id:a.userData.idRed;if(!(id in MAPA))return;
 const mallas=[];a.traverse(o=>{if(o.isMesh&&o.userData.d&&o.geometry.index)mallas.push(o)});if(!mallas.length)return;
 const cristal=[];for(const o of mallas){if(!o.userData.d.gl)continue;const p=o.geometry.attributes.position;
  for(const i of o.geometry.index.array){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>.1&&z<1.5&&y>.7&&Math.abs(x)<.75)cristal.push([y,z])}}
 if(!cristal.length)return;
 const z1=cristal.reduce((m,p)=>Math.max(m,p[1]),0),y0=cristal.reduce((m,p)=>p[1]>z1-.12?Math.min(m,p[0]):m,9);
 const top=cristal.reduce((m,p)=>p[0]>m[0]&&p[0]<y0+.35?p:m,[y0,z1]),dy=top[0]-y0,dz=z1-top[1],l=Math.hypot(dy,dz)||1;
 const n=new T.Vector3(0,dz/l,dy/l).normalize(),lados=[{v:[],m:[]},{v:[],m:[]}];
 for(const o of mallas){if(o.userData.d.map!==MAPA[id]||o.userData.d.gl)continue;
  const G=o.geometry,P=G.attributes.position,I=G.index.array,ids=new Map(),rep=i=>{const c=Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);let r=ids.get(c);if(r===undefined)ids.set(c,r=i);return r};
  const par=new Map(),f=i=>{let r=par.get(i);if(r===undefined||r===i){par.set(i,i);return i}r=f(r);par.set(i,r);return r},R_=Array.from(I,rep);
  for(let i=0;i<I.length;i+=3){const r=f(R_[i]);par.set(f(R_[i+1]),r);par.set(f(R_[i+2]),r)}
  const C=new Map();for(let i=0;i<I.length;i++){const r=f(R_[i]);let c=C.get(r);if(!c)C.set(r,c={s:new Set(),a:[9,9,9],b:[-9,-9,-9]});c.s.add(I[i]);[P.getX(I[i]),P.getY(I[i]),P.getZ(I[i])].forEach((v,j)=>{c.a[j]=Math.min(c.a[j],v);c.b[j]=Math.max(c.b[j],v)})}
  const es=new Map();for(const[r,{s,a:A,b:B}]of C){const w=B[0]-A[0];if(w<(id=='m4'?.1:.25)||w>1.1||B[1]-A[1]>.2||B[2]-A[2]>.45||A[1]<y0-.1||B[1]>y0+.18||A[2]<z1-.4||B[2]>z1+.12||s.size<12)continue;es.set(r,(A[0]+B[0])/2<0?0:1)}
  if(!es.size)continue;const resto=[],parte=[[],[]];
  for(let i=0;i<I.length;i+=3){const k=es.get(f(R_[i]));(k===undefined?resto:parte[k]).push(I[i],I[i+1],I[i+2])}
  const geo=ind=>{const g=new T.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setIndex(ind);return g};
  o.geometry=geo(resto);parte.forEach((ind,k)=>{if(!ind.length)return;const m=new T.Mesh(geo(ind),o.material);lados[k].m.push(m);for(const i of ind)lados[k].v.push([P.getX(i),P.getY(i),P.getZ(i)])})}
 /* superficie curva del parabrisas (altura sobre el plano n según x y la subida), por mínimos cuadrados */
 const t=new T.Vector3(1,0,0).cross(n).negate().normalize(),M=[...Array(6)].map(()=>Array(7).fill(0)),base=(x,y,z)=>{const u=x,w=y*t.y+z*t.z;return[1,u,w,u*u,u*w,w*w]};
 for(const o of mallas){if(!o.userData.d.gl)continue;const p=o.geometry.attributes.position;
  for(const i of o.geometry.index.array){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>.1&&z<1.5&&y>.7&&Math.abs(x)<.75){const f=base(x,y,z),h=y*n.y+z*n.z;for(let a=0;a<6;a++){for(let b=0;b<6;b++)M[a][b]+=f[a]*f[b];M[a][6]+=f[a]*h}}}}
 for(let c=0;c<6;c++)for(let f=0;f<6;f++)if(f!=c&&M[c][c]){const k=M[f][c]/M[c][c];for(let j=c;j<7;j++)M[f][j]-=k*M[c][j]}
 const K=M.map((f,i)=>f[i]?f[6]/f[i]:0),alto=v=>base(v.x,v.y,v.z).reduce((s,f,i)=>s+f*K[i],0);
 a.userData.limpia=lados.filter(q=>q.m.length).map(q=>{
  /* el eje está en el extremo del lado del conductor */
  const mx=q.v.reduce((m,p)=>Math.max(m,p[0]),-9),e=q.v.filter(p=>p[0]>mx-.04),P0=new T.Vector3();for(const p of e)P0.add(new T.Vector3(...p));P0.divideScalar(e.length);
  const g=new T.Group();g.position.copy(P0);for(const m of q.m){
   /* copia propia de los vértices: se deforman para ir pegados al cristal */
   const A=m.geometry.attributes,geo=new T.BufferGeometry();for(const k in A)geo.setAttribute(k,A[k]);geo.setAttribute('position',A.position.clone());geo.setIndex(m.geometry.index);
   m.geometry=geo;m.userData.reposo=A.position;m.frustumCulled=false;m.position.copy(P0).negate();g.add(m)}a.add(g);return{g,n,P0,alto,w:0}})}
function barre(a,f){const w=.5-.5*Math.cos(f*Math.PI*2),v=new T.Vector3(),r=new T.Vector3();a?.userData.limpia?.forEach(q=>{if(Math.abs(q.w-w)<1e-4)return;q.w=w;const{g,n,P0,alto}=q,ang=-1.45*w;
 for(const m of g.children){const A=m.userData.reposo,B=m.geometry.attributes.position;
  for(const i of m.geometry.index.array){v.fromBufferAttribute(A,i);r.copy(v).sub(P0).applyAxisAngle(n,ang).add(P0);
   /* misma separación del cristal que en reposo */
   r.addScaledVector(n,alto(r)-alto(v));B.setXYZ(i,r.x,r.y,r.z)}
  B.needsUpdate=true}})}
/* cristales limpios: sin el reflejo del horizonte (la franja oscura) ni tinte opaco */
function aclara(a){a?.traverse(o=>{const d=o.isMesh&&o.userData.d,m=o.material;if(!d||!d.gl||m.userData.claro||d.mn[1]+d.sc[1]*65535<=.95)return;
 m.userData.claro=1;m.transparent=true;m.depthWrite=false;m.opacity=.07;m.color.setHex(0x1b252c);m.roughness=1;m.metalness=0;m.envMapIntensity=m.userData.env=0;if(m.clearcoat)m.clearcoat=0;m.needsUpdate=true})}
const NOMBRE=['OFF','1','2','3'],PERIODO=[0,2.2,1.35,.8];
let vel=(+lee('limpia',0)|0)%4,fase=0,faseR=0,prueba=false;
const bw=boton('',()=>cambia(),$('top'));bw.title='Limpiaparabrisas (K)';
const rotulaW=()=>bw.textContent='🌧'+NOMBRE[vel];rotulaW();
function cambia(){vel=(vel+1)%4;pone('limpia',vel);rotulaW();aviso('Limpiaparabrisas: '+NOMBRE[vel])}
const angulo=f=>1.45-1.35*(.5-.5*Math.cos(f*Math.PI*2));
/* termina la pasada antes de aparcar */
const avanza=(f,v_,dt)=>v_?(f+dt/PERIODO[v_])%1:f&&(f+dt/1.6>=1?0:f+dt/1.6);

/* 4. GOTAS en la vista interior, borradas por las escobillas */
const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';document.body.insertBefore(cv,R.domElement.nextSibling);
const g=cv.getContext('2d');let gotas=false,resto=0;
boton('Probar lluvia en cristal',()=>{prueba=!prueba;aviso(prueba?'Lluvia de prueba: usa la cámara interior':'Lluvia de prueba desactivada')});
function lluvia(dt,llueve){if(!interior||!llueve){if(gotas){g.clearRect(0,0,cv.width,cv.height);gotas=false}return}
 if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
 const W=cv.width,H=cv.height;gotas=true;resto+=dt*(activo=='rp'?25:60);
 g.globalCompositeOperation='source-over';
 for(;resto>=1;resto--){const x=Math.random()*W,y=Math.random()*H*.65,r=1.5+Math.random()*3.5;g.fillStyle='rgba(200,220,240,.28)';g.beginPath();g.ellipse(x,y,r,r*1.25,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x-r*.35,y-r*.6,r*.5,r*.5)}
 if(!vel&&!fase)return;
 g.globalCompositeOperation='destination-out';g.lineWidth=W*.05;const a=angulo(fase);
 for(const px of[.36,.66]){const x=W*px,y=H*.7,L=H*.55;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.sin(a)*L,y-Math.cos(a)*L);g.stroke()}}

/* 5. MODO FOTO: sin HUD; arrastra para girar la cámara exterior */
const css=document.createElement('style');css.textContent='body.foto>*:not(canvas):not(#salirfoto),body.foto>#evo{visibility:hidden!important}';document.head.appendChild(css);
const salir=document.createElement('button');salir.id='salirfoto';salir.textContent='Salir de foto (V)';salir.hidden=true;salir.style.cssText='position:fixed;right:10px;bottom:10px;z-index:99';document.body.appendChild(salir);
const foto=()=>salir.hidden=!document.body.classList.toggle('foto');salir.onclick=foto;boton('Modo foto (V)',foto);
addEventListener('keydown',e=>{if(e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code=='KeyK')cambia();if(e.code=='KeyV')foto()});

let antes=performance.now(),lento=1,llueve=false;
function cuadro(now){requestAnimationFrame(cuadro);const dt=Math.max(0,Math.min(.05,(now-antes)/1000));antes=now;
 try{if((lento+=dt)>1){lento=0;llueve=/lluvia|llovizna|chubascos|tormenta/.test($('meteo')?.textContent||'');monta(coche);pinta(coche);aclara(coche);for(const p of window.peers?.values()||[]){monta(p.mesh);pinta(p.mesh);aclara(p.mesh)}}
  fase=avanza(fase,vel,dt);faseR=avanza(faseR,llueve?1:0,dt);
  barre(coche,fase);
  for(const p of window.peers?.values()||[])barre(p.mesh,faseR);
  if(window.graficos)window.graficos.u.tt.value=now%997;
  lluvia(dt,llueve||prueba)}catch(e){window.fallo?.(e)}}
requestAnimationFrame(cuadro);
})();
