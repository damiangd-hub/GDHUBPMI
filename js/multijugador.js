
/* === MULTIJUGADOR P2P (hasta 5) === */
const APP='ruta-palma-mp-v1',MAX=5,HZ=15,SIN_SENAL=4000,CADUCA=15000;
const COL=['#ff3b5c','#22d3ee','#a3e635','#c084fc'];
const R0=(()=>{try{return DATOS.palma.r}catch{return 707}})();
window.mapBounds=window.mapBounds||{minX:-R0,maxX:R0,minZ:-R0,maxZ:R0};
let nombre='Piloto '+(100+Math.random()*900|0);
try{nombre=localStorage.getItem('mp-nombre')||nombre}catch{}
let T3,room=null,lobby=null,enviar,anunciar,codigo='',querido='',desde=0,ocupado=Promise.resolve();
const peers=window.peers=new Map(),salas=new Map();
let yo='';
const me=window.playerState={id:'',name:nombre,x:0,z:0,yaw:0,speed:0,lastSeen:0};

const css=document.createElement('style');
css.textContent=`#mp,#mpTab{position:fixed;z-index:20;background:#101820f2;color:#fff;font:13px system-ui,sans-serif;border:1px solid #ffffff30;border-radius:8px}
#mp{left:10px;top:calc(64px + env(safe-area-inset-top,0px));padding:6px 10px;width:220px;box-sizing:border-box}
#mp summary{cursor:pointer}#mp input,#mp button{font:inherit;margin:6px 4px 0 0;padding:5px 8px;border-radius:5px;border:1px solid #ffffff40;background:#202b36;color:#fff}
#mpCod{width:64px}#mpNom{width:100%;box-sizing:border-box}#mpSalas button{display:block;width:100%;text-align:left}
#mpTab{left:50%;top:50%;transform:translate(-50%,-50%);padding:14px;width:min(420px,92vw)}#mpTab table{width:100%;border-collapse:collapse}#mpTab td{padding:5px}
#mp [hidden],#mpTab[hidden]{display:none}`;
document.head.append(css);
document.body.insertAdjacentHTML('beforeend',`<details id="mp" open><summary>Sala <span id="mpInfo">sin conectar</span></summary>
<input id="mpNom" maxlength="16" aria-label="Tu nombre"><input id="mpCod" maxlength="4" inputmode="numeric" placeholder="0000" aria-label="Código de sala"><button id="mpUnir">Conectar</button><button id="mpCrear">Crear</button><button id="mpSalir" hidden>Salir</button>
<div id="mpEstado" role="status">Cargando red…</div><div id="mpSalas"></div></details><div id="mpTab" hidden></div>`);
const $m=id=>document.getElementById(id),estado=t=>$m('mpEstado').textContent=t;
$m('mpNom').value=nombre;
for(const t of['keydown','keyup'])$m('mp').addEventListener(t,e=>{if(e.key!='Tab')e.stopPropagation()});
$m('mp').addEventListener('pointerdown',e=>e.stopPropagation());
$m('mpNom').onchange=e=>{me.name=e.target.value.trim()||nombre;try{localStorage.setItem('mp-nombre',me.name)}catch{}};

/* la sala vive dentro del menú ☰ */
$m('menu').prepend($m('mp'));
css.textContent+=`#menu{width:250px;touch-action:pan-y}#menu #mp{position:static;width:auto;max-height:none;overflow:visible;flex:none;background:transparent;border:0;border-bottom:1px solid #ffffff30;border-radius:0}
#menu #mp button:not([hidden]){display:inline-block;background:#202b36;border:1px solid #ffffff40;font-size:13px}#menu #mpSalas button:not([hidden]){display:block;width:100%}`;

/* secciones del menú (algunos botones se añaden más tarde: se vigila) */
{const menu=$m('menu'),sec={};
for(const n of['Coches','Opciones','Personalización','Créditos']){const d=document.createElement('details'),t=document.createElement('summary');d.className='sec';d.open=n=='Coches';t.textContent=n;d.append(t);menu.append(d);sec[n]=d}
const ordenar=()=>{for(const el of[...menu.children]){if(el.id=='mp'||el.classList.contains('sec'))continue;const t=el.textContent.trim();
const n=/^(Coche|Cambio|Control de tracción|Cabina|Pintura)/.test(t)?'Coches':el.id=='bn'||/^D[ií]a/.test(t)?'Personalización':/Créditos/.test(t)?'Créditos':'Opciones';sec[n].append(el)}};
new MutationObserver(ordenar).observe(menu,{childList:true});ordenar()}
css.textContent+=`#menu .sec{flex:none;border-bottom:1px solid #ffffff22}#menu .sec>summary{cursor:pointer;padding:12px;font:700 13px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#fff}#menu .sec>button{width:100%}`;

/* === PANEL DEV === */
const CLAVE='DDD1',frios=new Set(),vetadas=new Set();
let devOk=false,mandar=null,congeladoPor='',firma='';
$m('mp').insertAdjacentHTML('beforeend',`<div><button id="devBtn">dev</button><input id="devCod" maxlength="4" placeholder="Código" autocomplete="off" hidden style="width:96px"><div id="devPanel" hidden></div></div>`);
css.textContent+='#mp{max-height:72vh;overflow:auto;touch-action:pan-y}#devPanel{border-top:1px solid #ffffff30;margin-top:8px}#devNom{width:100%;box-sizing:border-box}';
$m('devBtn').onclick=e=>{e.target.blur();if(devOk)$m('devConv').hidden=$m('devPanel').hidden=!$m('devPanel').hidden;else $m('devCod').hidden=!$m('devCod').hidden};
$m('devCod').oninput=e=>{if(e.target.value.toUpperCase()!==CLAVE)return;devOk=true;e.target.blur();e.target.hidden=true;$m('devConv').hidden=$m('devPanel').hidden=false;firma='';pintarDev()};
const descongelar=()=>{window.congelado=false;congeladoPor=''};
function orden(tipo,ids,extra={}){if(!devOk||!mandar)return;
ids.forEach((id,i)=>{if(tipo=='congelar')frios.add(id);if(tipo=='soltar')frios.delete(id);
mandar({clave:CLAVE,tipo,x,z,th,prof:window.prof||0,i,...extra},id)});firma='';pintarDev()}
function obedecer(m,id){
if(!m||m.clave!==CLAVE)return;
if(m.tipo=='congelar'){window.congelado=true;congeladoPor=id;estado('Te han congelado.')}
else if(m.tipo=='soltar'){descongelar();estado('Ya puedes moverte.')}
else if(m.tipo=='expulsar'){vetadas.add(codigo);salir();estado('Te han expulsado de la sala.')}
else if(m.tipo=='nombre'&&typeof m.nombre=='string'&&m.nombre.trim()){me.name=m.nombre.trim().slice(0,16);$m('mpNom').value=me.name;estado('Tu nombre ahora es '+me.name)}
else if(m.tipo=='traer'&&[m.x,m.z,m.th,m.prof,m.i].every(Number.isFinite)){const l=6*(m.i+1);x=m.x-Math.sin(m.th)*l;z=m.z-Math.cos(m.th)*l;th=m.th;window.prof=m.prof;v=vy=guin=acel=0;estado('Te han traído.')}}
function pintarDev(){if(!devOk)return;
const lista=[...peers.values()],nueva=JSON.stringify([!!room,lista.map(p=>[p.id,p.name,frios.has(p.id)])]);
if(nueva===firma)return;firma=nueva;
const caja=$m('devPanel'),escrito=$m('devNom')?.value||'';
const boton=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{b.blur();f()};return b};
const nom=document.createElement('input');nom.id='devNom';nom.maxLength=16;nom.placeholder='Nuevo nombre';nom.value=escrito;
if(!lista.length){caja.textContent=room?'No hay otros jugadores.':'Entra en una sala.';return}
const todos=()=>[...peers.keys()];
caja.replaceChildren(boton('Congelar todos',()=>orden('congelar',todos())),boton('Soltar todos',()=>orden('soltar',todos())),boton('Traer todos',()=>orden('traer',todos())),nom,
...lista.map(p=>{const d=document.createElement('div'),h=document.createElement('div');h.textContent=p.name+(frios.has(p.id)?' (congelado)':'');h.style.cssText='margin-top:8px;font-weight:bold';
d.append(h,boton(frios.has(p.id)?'Soltar':'Congelar',()=>orden(frios.has(p.id)?'soltar':'congelar',[p.id])),boton('Traer',()=>orden('traer',[p.id])),
boton('Cambiar nombre',()=>{const n=$m('devNom').value.trim();n?orden('nombre',[p.id],{nombre:n}):$m('devNom').focus()}),boton('Expulsar',()=>orden('expulsar',[p.id])));return d}))}
setInterval(pintarDev,500);

/* CONVOY (modo dev): coches que siguen tu rastro; los demás también los ven */
const convoy=new Map(),HUECO=7;let rastro=[],nConv=0;
$m('devPanel').insertAdjacentHTML('afterend',`<div id="devConv" hidden><div style="margin-top:8px;font-weight:bold">Convoy (máx. 4)</div><select id="convCoche"></select><button id="convMas">Añadir detrás</button><button id="convMenos">Quitar último</button><button id="convFin">Quitar todos</button></div>`);
for(const c of COCHES)$m('convCoche').add(new Option(c.nombre,c.id));
css.textContent+=`#devConv select{width:100%;margin-top:6px;padding:6px;background:#202b36;color:#fff;border-radius:5px}#devConv[hidden]{display:none}`;
const nuevoSeguidor=(clave,coche,extra)=>{const p={id:clave,coche,pint:-1,color:'#ffffff',mesh:crearCoche('#9aa4b2'),lastSeen:Date.now(),rpm:950,gas:0,speed:0,dir:0,...extra};convoy.set(clave,p);vestir(p);return p};
function fuera(clave){const p=convoy.get(clave);if(!p)return;convoy.delete(clave);apagar(p);descartar(p.mesh)}
const punto=()=>({x,z,y:(window.alza||0)+(window.prof||0),yaw:th});
/* rastro inicial: una recta por detrás de ti */
const reiniciar=()=>{const a=punto();rastro=[];for(let l=40;l>=0;l-=1)rastro.push({...a,x:a.x-Math.sin(a.yaw)*l,z:a.z-Math.cos(a.yaw)*l})};
const propios=()=>[...convoy.values()].filter(p=>!p.dueno);
$m('convMas').onclick=e=>{e.target.blur();if(!devOk||propios().length>=4)return;if(!propios().length)reiniciar();nuevoSeguidor('yo'+(++nConv),$m('convCoche').value)};
$m('convMenos').onclick=e=>{e.target.blur();const u=propios().pop();if(u)fuera(u.id)};
$m('convFin').onclick=e=>{e.target.blur();propios().forEach(p=>fuera(p.id))};
function enRastro(atras){for(let i=rastro.length-1;i>0;i--){const a=rastro[i],b=rastro[i-1],l=Math.hypot(a.x-b.x,a.z-b.z);
if(atras<=l){const k=l?atras/l:0;return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,y:a.y+(b.y-a.y)*k,yaw:a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*k}}atras-=l}return rastro[0]}
function recibirConvoy(lista,dueno){const n=Array.isArray(lista)?Math.min(4,lista.length):0;
for(let i=0;i<4;i++){const clave=dueno+':'+i,d=i<n?lista[i]:null;
if(!d||!COCHES.some(c=>c.id===d[0])||!d.slice(1,6).every(Number.isFinite)){fuera(clave);continue}
let p=convoy.get(clave);if(p&&p.coche!==d[0]){fuera(clave);p=null}
const t={x:d[1],y:d[2],z:d[3],yaw:d[4]};p=p||nuevoSeguidor(clave,d[0],{dueno,current:{...t}});
Object.assign(p,{target:t,speed:d[5],lastSeen:Date.now()})}}
let tConv=performance.now();
(function seguir(now){requestAnimationFrame(seguir);const dt=Math.min(.1,Math.max(0,now-tConv)/1000);tConv=now;
if(propios().length){const a=punto(),u=rastro[rastro.length-1],salto=u?Math.hypot(a.x-u.x,a.z-u.z):99;
if(salto>20)reiniciar();else if(salto>.3&&v>=0){rastro.push(a);if(rastro.length>600)rastro.shift()}}
let n=0;for(const p of convoy.values()){
if(!p.dueno){const o=enRastro(HUECO*++n),c=p.current||o;p.speed=dt?Math.min(90,Math.hypot(o.x-c.x,o.z-c.z)/dt):0;
p.dir=Math.max(-.45,Math.min(.45,Math.atan2(Math.sin(o.yaw-c.yaw),Math.cos(o.yaw-c.yaw))*12));p.current={...o};p.lastSeen=Date.now()}
else{const c=p.current,o=p.target,k=1-Math.exp(-12*dt);c.x+=(o.x-c.x)*k;c.y+=(o.y-c.y)*k;c.z+=(o.z-c.z)*k;c.yaw+=Math.atan2(Math.sin(o.yaw-c.yaw),Math.cos(o.yaw-c.yaw))*k}
const c=p.current,s=Math.abs(p.speed);p.x=c.x;p.z=c.z;p.y=c.y;p.yaw=c.yaw;
p.rpm=s<1?950:2000+(s%15)/15*4500;p.gas=s<1?0:.5;
p.mesh.visible=true;p.mesh.position.set(c.x,c.y,c.z);p.mesh.rotation.y=c.yaw;
for(const r of p.mesh.userData.ruedas||[]){r.g.rotation.x+=p.speed*dt/.35;if(r.n.endsWith('F'))r.a.rotation.y=p.dir||0}
sonarRival(p,dt)}})(tConv);

/* estado local: x,z,th,v son las variables globales del juego */
function leerLocal(){me.x=x;me.z=z;me.yaw=th;me.speed=v;me.lastSeen=Date.now()}
const paquete=()=>{leerLocal();return{name:me.name,x:me.x,z:me.z,y:(window.alza||0)+(window.prof||0),yaw:me.yaw,speed:document.hidden?0:me.speed,age:Date.now()-desde,away:document.hidden,coche:ACTUAL.id,pint:window.PINTA??-1,dir:d||0,rpm:Math.round(rpm),gas:document.hidden?0:au?.gas||0,pito:!document.hidden&&pito,pum,pe:window.poseRed?.(),lz:window.luzRed(),conv:[...convoy.values()].filter(p=>!p.dueno&&p.current).map(p=>[p.coche,p.current.x,p.current.y,p.current.z,p.current.yaw,p.speed])}};

/* coche real del rival: se construye desde el mismo modelo que usa él */
const moldes={};
async function construir(id){
const info=COCHES.find(c=>c.id===id),D=await datos(info.modelo),u8=Uint8Array.from(atob(D.z),c=>c.charCodeAt(0));
const B=await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const maps=D.maps.map(src=>{const t=new THREE.TextureLoader().load(src);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});
const raiz=new THREE.Group(),piezas={body:new THREE.Group()};raiz.add(piezas.body);
for(const n in D.P){const a=new THREE.Group(),g=new THREE.Group();a.position.fromArray(D.P[n][0]);a.add(g);raiz.add(a);piezas[n]=g;if(n[0]=='W'){a.name='eje_'+n;g.name='giro_'+n}}
for(const q of D.parts){
if(q.tag=='oculto'||(id=='gt3rs'&&q.map==18&&q.v==34))continue;
const g=new THREE.BufferGeometry(),n=new Uint16Array(B,q.o[0],q.v*3),P=new Float32Array(q.v*3);for(let i=0;i<P.length;i++)P[i]=q.mn[i%3]+n[i]*q.sc[i%3];
g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(B,q.o[1],q.v*3),3,true));
g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(B,q.o[2],q.v*2),2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.o[3],q.i),1));
const m=new THREE[q.pa?'MeshPhysicalMaterial':'MeshStandardMaterial']({...(q.pa?{clearcoat:1,clearcoatRoughness:.03}:{}),envMapIntensity:q.pa?1.45:q.me>.5?1.3:1,map:q.map<0?null:maps[q.map],color:new THREE.Color().fromArray(q.c),side:THREE.DoubleSide,metalness:q.me,roughness:q.r,envMap:typeof env!='undefined'?env:null});
if(q.nm>=0)m.normalMap=maps[q.nm];if(q.at)m.alphaTest=.5;
if(q.bl){m.transparent=true;m.depthWrite=false;if(q.gl)m.opacity=Math.max(q.op,.15)}
if(q.pa)m.name='pintura';
const o=new THREE.Mesh(g,m);o.castShadow=q.sh;o.userData.d=q;if(m.map)m.map.anisotropy=8;
(q.g.startsWith('CAL_')?piezas['WHEEL_'+q.g.slice(4)].parent:piezas[q.g]||piezas.body).add(o)}
return raiz}
async function vestir(p){
const clave=p.coche+'|'+p.pint;if(!p.coche||p.puesto===clave)return;p.puesto=clave;
try{const molde=await(moldes[p.coche]||=construir(p.coche));
if((peers.get(p.id)!==p&&convoy.get(p.id)!==p)||p.puesto!==clave)return;
const nuevo=molde.clone(true),propios=[];
nuevo.traverse(o=>{if(o.isMesh&&o.material.name=='pintura'){o.material=o.material.clone();const s=window.SKINS?.[p.pint];if(s)o.material.color.setHex(s[1]);propios.push(o.material)}});
nuevo.userData={propios,ruedas:['WHEEL_LF','WHEEL_RF','WHEEL_LR','WHEEL_RR'].map(n=>({n,a:nuevo.getObjectByName('eje_'+n),g:nuevo.getObjectByName('giro_'+n)})).filter(r=>r.a)};
nuevo.visible=p.mesh.visible;nuevo.position.copy(p.mesh.position);nuevo.rotation.copy(p.mesh.rotation);
descartar(p.mesh);p.mesh=nuevo;scene.add(nuevo)
}catch(e){console.warn('coche rival',e);delete moldes[p.coche];estado('No se pudo cargar el coche rival: '+e.message)}}
function descartar(m){scene.remove(m);if(m.userData.propios)m.userData.propios.forEach(x=>x.dispose());else m.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}

/* SONIDO DE LOS RIVALES: motor de su coche, situado respecto a la cámara */
const bancos={};
function banco(id){return bancos[id]||=(async()=>{const info=COCHES.find(c=>c.id===id),base=await datos('sonido'),D=afinaSonido(id,Object.assign({},base,info.sonido?await datos(info.sonido):{}),base);
const dec=b=>au.c.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer),capa=l=>Promise.all(D[l].map(async([r,b,n])=>({r,n,buf:await dec(b)})));
return{on:await capa('on'),off:await capa('off'),horn:await dec(D.horn),hornN:D.hornN,pet:await Promise.all(D.pet.map(dec))}})()}
async function encender(p){const id=p.coche,voz=p.voz={id};
try{const B=await banco(id);if(p.voz!==voz||(peers.get(p.id)!==p&&convoy.get(p.id)!==p))return;const c=au.c;
voz.sal=c.createGain();voz.sal.gain.value=0;voz.filtro=c.createBiquadFilter();voz.pan=c.createStereoPanner();voz.sal.connect(voz.filtro);voz.filtro.connect(voz.pan);voz.pan.connect(au.sal);
const bucle=(buf,n)=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.loop=true;g.gain.value=0;s.connect(g);g.connect(voz.sal);if(n){s.loopStart=.1;s.loopEnd=.1+n}s.start(0,n?.1:0);return{s,g}};
for(const l of['on','off'])voz[l]=B[l].map(q=>({r:q.r,...bucle(q.buf,q.n)}));voz.claxon=bucle(B.horn,B.hornN);voz.pet=B.pet;voz.rpm=950;voz.dop=1;voz.lista=true}catch(e){console.warn('sonido rival',e)}}
function apagar(p){const v_=p.voz;p.voz=null;if(!v_?.lista)return;[...v_.on,...v_.off,v_.claxon].forEach(q=>q.s.stop());v_.pan.disconnect()}
function sonarRival(p,dt){if(typeof au=='undefined'||!au||!p.coche||dt<=0)return;
if(p.voz&&p.voz.id!==p.coche)apagar(p);if(!p.voz){encender(p);return}const o=p.voz;if(!o.lista)return;
const t=au.c.currentTime,pon=(a,val,q=.05)=>a.setTargetAtTime(val,t,q),e=camera.matrixWorld.elements,m=p.mesh.position,c=camera.position;
const dx=m.x-c.x,dy=m.y-c.y,dz=m.z-c.z,dist=Math.hypot(dx,dy,dz)||1,mudez=p.away||Date.now()-p.lastSeen>SIN_SENAL;
pon(o.sal.gain,mudez?0:.9*8/(8+Math.max(0,dist-6))*Math.max(0,Math.min(1,(160-dist)/40)),.1);
pon(o.pan.pan,Math.max(-.85,Math.min(.85,(dx*e[0]+dy*e[1]+dz*e[2])/dist)));
pon(o.filtro.frequency,600+17000*Math.exp(-dist/45),.1);
/* efecto Doppler */
const vr=o.dist==null?0:Math.max(-60,Math.min(60,(dist-o.dist)/dt));o.dist=dist;o.dop+=(343/(343+vr)-o.dop)*Math.min(1,dt*6);
o.rpm+=((p.rpm||950)-o.rpm)*Math.min(1,dt*12);const r=o.rpm,gas=p.gas||0;
for(const[lado,vol]of[['on',.15+gas*.85],['off',(1-gas)*.7]]){const L=o[lado];L.forEach((q,i)=>{const a=L[i-1],b=L[i+1];
const w=r<=q.r?(a?Math.max(0,(r-a.r)/(q.r-a.r)):1):(b?Math.max(0,(b.r-r)/(b.r-q.r)):1);
pon(q.s.playbackRate,r/q.r*o.dop,.03);pon(q.g.gain,Math.sqrt(w)*vol,.04)})}
pon(o.claxon.g.gain,p.pito?.6:0,.02)}

/* EXPLOSIONES DE ESCAPE: lenguas de fuego por tubo, chispas y reflejo en el asfalto */
const ESCAPE={p1:{bocas:[[-.09,.6,-2.12],[.09,.6,-2.12]],largo:.55,radio:.07,vida:.1,suelo:1.1},
m4:{bocas:[[-0.585,0.339,-2.502],[-0.465,0.339,-2.502],[0.465,0.339,-2.502],[0.585,0.339,-2.502]],largo:.42,radio:.052,vida:.085,suelo:.9},
gt3rs:{bocas:[[-.055,.24,-2.22],[.055,.24,-2.22]],largo:.36,radio:.05,vida:.075,suelo:.8},
f40:{bocas:[[-.1,.42,-2.2],[0,.42,-2.2],[.1,.42,-2.2]],largo:.8,radio:.07,vida:.13,suelo:1.3},
aventador:{bocas:[[-.1,.29,-2.25],[0,.29,-2.25],[.1,.29,-2.25]],largo:.65,radio:.065,vida:.12,suelo:1.3}};
const llamas=[];let pum=0;
const punto_=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);
d.addColorStop(0,'#fff');d.addColorStop(.3,'rgba(255,255,255,.45)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
/* forma: estrecha en la boca, abombada en medio y en punta al final */
const lengua=new THREE.CylinderGeometry(1,1,1,16,12,true);lengua.translate(0,.5,0);
{const p=lengua.attributes.position;for(let i=0;i<p.count;i++){const u=Math.min(1,Math.max(0,p.getY(i))),r=Math.sqrt(1-u)*(.55+1.5*u);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)}}
lengua.rotateX(-Math.PI/2);lengua.computeVertexNormals();
const suelo_=new THREE.PlaneGeometry(1,1);suelo_.rotateX(-Math.PI/2);
const fuego=()=>new THREE.ShaderMaterial({uniforms:{t:{value:Math.random()*20},op:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
vertexShader:`uniform float t;varying float u,borde;void main(){u=clamp(-position.z,0.,1.);vec3 p=position;
p.xy*=1.+u*(.35*sin(u*17.-t*9.+atan(p.y,p.x)*3.)+.2*sin(u*31.-t*17.));
vec4 mv=modelViewMatrix*vec4(p,1.);borde=abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float t,op;varying float u,borde;void main(){
vec3 c=mix(vec3(.2,.4,1.),vec3(1.,.85,.55),smoothstep(.08,.3,u));c=mix(c,vec3(1.,.38,.04),smoothstep(.3,.6,u));c=mix(c,vec3(.55,.07,.01),smoothstep(.65,1.,u));
float roto=1.-u*.6*(.5+.5*sin(u*23.-t*13.)*sin(u*11.+t*7.));
gl_FragColor=vec4(c,op*pow(borde,1.6)*(1.-smoothstep(.55,1.,u))*roto);}`});
const luz=(color,op)=>({map:punto_,color,opacity:op,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
function alta(auto,o,vida,tick){tick(0,0);auto.add(o);llamas.push({o,vida,t:0,tick})}
function llama(auto,id){const E_=ESCAPE[id]||ESCAPE.gt3rs,f=.55+Math.random()*.65,vida=E_.vida*(.7+Math.random()*.6);
for(const[px,py,pz]of E_.bocas){if(E_.bocas.length>2&&Math.random()<.2)continue;
const l=new THREE.Mesh(lengua,fuego()),L=E_.largo*f*(.8+Math.random()*.4),R=E_.radio*(.8+Math.random()*.4);l.position.set(px,py,pz);l.rotation.set((Math.random()-.5)*.12,(Math.random()-.5)*.16,0);
alta(auto,l,vida,(r,dt)=>{const u=l.material.uniforms;u.t.value+=dt*6;u.op.value=1-r*r*r;const k=.55+.45*Math.sin(Math.min(1,r*1.6)*1.571);l.scale.set(R,R,L*k)});
const n=new THREE.Sprite(new THREE.SpriteMaterial(luz(0xffb060,.8)));n.position.set(px,py,pz-.03);n.scale.setScalar(E_.radio*2.6);alta(auto,n,vida*.7,r=>n.material.opacity=.8*(1-r));
if(Math.random()<.6){const s=new THREE.Sprite(new THREE.SpriteMaterial(luz(0xffc870,1))),w=[(Math.random()-.5)*1.2,Math.random()*1.2,-2-Math.random()*3];s.position.set(px,py,pz-.1);s.scale.setScalar(.022);
alta(auto,s,.25+Math.random()*.25,(r,dt)=>{w[1]-=9.8*dt;s.position.x+=w[0]*dt;s.position.y+=w[1]*dt;s.position.z+=w[2]*dt;if(s.position.y<.02){s.position.y=.02;w[1]*=-.35}s.material.opacity=1-r})}}
const g=new THREE.Mesh(suelo_,new THREE.MeshBasicMaterial(Object.assign(luz(0xff6a1a,.3),{polygonOffset:true,polygonOffsetFactor:-2})));
g.position.set(0,.015,E_.bocas[0][2]-E_.largo*.6);g.scale.set(E_.suelo*f,1,E_.suelo*1.4*f);alta(auto,g,vida,r=>g.material.opacity=.3*(1-r))}
window.petardeo=()=>{pum++;llama(coche,ACTUAL.id)};
let marAnt=0,antes_=performance.now();
(function arder(now){requestAnimationFrame(arder);const dt=Math.min(.05,Math.max(0,now-antes_)/1000);antes_=now;
if(mar>marAnt&&rpm>4500&&au?.gas>.5){window.petardeo();if(ACTUAL.id=='m4'&&au.pet)disparo(au.pet[Math.random()*3|0],.5)}marAnt=mar;
for(let i=llamas.length-1;i>=0;i--){const q=llamas[i];q.t+=dt;const r=q.t/q.vida;
if(r>=1){q.o.parent?.remove(q.o);q.o.material.dispose();llamas.splice(i,1);continue}
q.tick(r,dt)}})(antes_);

/* coche provisional mientras carga */
function crearCoche(color){const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c});
 const caja=(w,h,l,c,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m(c));o.position.set(px,py,pz);g.add(o)};
 caja(1.9,.5,4.4,color,0,.6,0);caja(1.6,.45,2,'#17212b',0,1.05,-.2);caja(1.9,.1,.45,color,0,1.15,-2);
 for(const px of[-.95,.95])for(const pz of[-1.4,1.4])caja(.3,.66,.66,'#111111',px,.34,pz);
 g.visible=false;scene.add(g);return g}
function quitar(id){recibirConvoy([],id);const p=peers.get(id);if(!p)return;apagar(p);descartar(p.mesh);peers.delete(id);window.onRemotePeerLeave?.(id,p)}

const mayores=new Set(),edad=p=>p.age+Date.now()-p.lastSeen;
function recibir(d,id){
 if(!room||!d||![d.x,d.z,d.y,d.yaw,d.speed,d.age].every(Number.isFinite))return;
 /* sala llena: solo sobro si ya hay 5 más antiguos que yo (empates: decide el id) */
const dif=d.age-(Date.now()-desde);
if(Math.abs(dif)>1500?dif>0:id<me.id)mayores.add(id);else mayores.delete(id);
if(mayores.size>=MAX){salir();estado('Sala llena (5/5). Prueba otra.');return}
let p=peers.get(id);
 if(!p){if(peers.size>=MAX-1){ /* solo los 4 más antiguos */
   const nuevo=[...peers.values()].sort((a,b)=>edad(a)-edad(b))[0];if(edad(nuevo)>=d.age)return;quitar(nuevo.id)}
  const usados=[...peers.values()].map(q=>q.color),color=COL.find(c=>!usados.includes(c));
  p={id,color,mesh:crearCoche(color),current:null};peers.set(id,p)}
 const b=window.mapBounds,cl=(n,a,z)=>Math.max(a,Math.min(z,n));
 p.target={x:cl(d.x,b.minX,b.maxX),z:cl(d.z,b.minZ,b.maxZ),y:cl(d.y,-20,50),yaw:d.yaw};
 Object.assign(p,{name:String(d.name).slice(0,16),x:p.target.x,z:p.target.z,yaw:d.yaw,speed:d.speed,age:d.age,away:!!d.away,lastSeen:Date.now(),dir:Number.isFinite(d.dir)?d.dir:0,coche:COCHES.some(c=>c.id===d.coche)?d.coche:'gt3rs',viejo:!d.coche,rpm:Number.isFinite(d.rpm)?Math.max(700,Math.min(10000,d.rpm)):950,gas:Number.isFinite(d.gas)?Math.max(0,Math.min(1,d.gas)):0,pito:d.pito===true,pint:Number.isInteger(d.pint)?d.pint:-1});
vestir(p);
p.pe=Array.isArray(d.pe)&&d.pe.length==23&&d.pe.every(Number.isFinite)?d.pe:null;
p.lz=Array.isArray(d.lz)&&d.lz.length==7&&d.lz.every(Number.isFinite)?d.lz:null;
recibirConvoy(d.conv,id);
if(Number.isInteger(d.pum)){if(p.pum!=null&&d.pum>p.pum&&!d.away){llama(p.mesh,p.coche);const o=p.voz;if(o?.lista){const q=au.c.createBufferSource();q.buffer=o.pet[Math.random()*o.pet.length|0];q.connect(o.sal);q.start()}}p.pum=d.pum}
 p.current=p.current||{...p.target};
 window.onRemotePeerUpdate?.(p)}

/* las entradas y salidas se encadenan para no solaparse */
const enCola=f=>ocupado=ocupado.then(f).catch(e=>{console.warn(e);estado('Error de conexión. Reintenta.')});
function conectar(c){if(!T3)return;if(!/^\d{4}$/.test(c))return estado('El código son 4 cifras.');
if(vetadas.has(c))return estado('Te expulsaron de esa sala.');
 querido=c;enCola(async()=>{await cerrar();if(querido!==c)return;
  codigo=c;desde=Date.now();room=T3.joinRoom({appId:APP},'sala-'+c);
  const[s,r]=room.makeAction('estado');enviar=s;r(recibir);const[ds,dr]=room.makeAction('dev');mandar=ds;dr(obedecer);
  room.onPeerJoin(id=>enviar(paquete(),id));room.onPeerLeave(id=>{if(id===congeladoPor)descongelar();frios.delete(id);mayores.delete(id);quitar(id)});
  estado('Conectado. Comparte el código '+c);pintarHUD()})}
async function cerrar(){if(!room)return;const r=room;room=null;codigo='';mayores.clear();frios.clear();mandar=null;descongelar();[...peers.keys()].forEach(quitar);await r.leave();pintarHUD()}
function salir(){querido='';enCola(cerrar)}
$m('mpUnir').onclick=e=>{e.target.blur();conectar($m('mpCod').value)};
$m('mpCrear').onclick=e=>{e.target.blur();let c;do c=String(1000+Math.random()*9000|0);while(salas.has(c));$m('mpCod').value=c;conectar(c)};
$m('mpSalir').onclick=e=>{e.target.blur();salir();estado('Has salido de la sala.')};

/* lista de salas: un canal común donde cada jugador anuncia la suya */
function pintarSalas(){const t=Date.now(),m=new Map();
 for(const[id,s]of salas)if(t-s.t>7000)salas.delete(id);else m.set(s.c,Math.max(m.get(s.c)||0,s.n));
 const d=$m('mpSalas');if(room)return d.replaceChildren();
 d.replaceChildren(...[...m].map(([c,n])=>{const b=document.createElement('button');b.textContent=`Sala ${c} (${n}/5)${n>=5?', llena':''}`;b.disabled=n>=5;b.onclick=()=>{$m('mpCod').value=c;conectar(c)};return b}));
 if(!m.size)d.textContent='No hay salas abiertas todavía.'}
function pintarHUD(){$m('mpInfo').textContent=codigo?`${codigo}, ${peers.size+1}/5 · v15`:'sin conectar · v15';$m('mpSalir').hidden=!room;$m('mpUnir').hidden=$m('mpCrear').hidden=!!room;pintarSalas()}
function pintarTab(){const t=Date.now();leerLocal();
 const filas=[{name:me.name+' (Tú)',speed:me.speed,color:'#ffb000',ok:'Activo'},...[...peers.values()].map(p=>({...p,ok:p.viejo?'Versión antigua':p.away?'En pausa':t-p.lastSeen>SIN_SENAL?'Sin señal':'Activo',dist:Math.hypot(p.x-me.x,p.z-me.z)}))];
 const tb=document.createElement('table');
 for(const f of filas){const tr=tb.insertRow();for(const s of[f.name,f.ok,Math.round(Math.abs(f.speed)*3.6)+' km/h',f.dist==null?'':Math.round(f.dist)+' m'])tr.insertCell().textContent=s;tr.cells[0].style.color=f.color}
 $m('mpTab').replaceChildren(`Jugadores ${filas.length}/5`+(codigo?` en la sala ${codigo}`:''),tb)}
const tab=ver=>{if(ver)pintarTab();$m('mpTab').hidden=!ver};
addEventListener('keydown',e=>{if(e.key=='Tab'){e.preventDefault();tab(true)}});
addEventListener('keyup',e=>{if(e.key=='Tab'){e.preventDefault();tab(false)}});

/* minimapa: envuelve el gancho del juego; tu flecha se pinta después, encima */
const antes=window.gpsDibuja;
window.gpsDibuja=(g,ox,oz,e)=>{antes?.(g,ox,oz,e);g.save();
 for(const p of[...peers.values(),...convoy.values()]){if(!p.current)continue;let dx=p.current.x-ox,dz=p.current.z-oz;
  const max=75/e,r=Math.hypot(dx,dz);if(!document.getElementById('mapa').classList.contains('grande')&&r>max){dx*=max/r;dz*=max/r}
  g.beginPath();g.arc(dx,dz,9/e,0,7);g.fillStyle=p.color;g.fill();g.lineWidth=2.5/e;g.strokeStyle='#fff';g.stroke()}
 g.restore()};

/* interpolación */
let ant=performance.now();
(function suave(now){requestAnimationFrame(suave);const paso=Math.min(.1,Math.max(0,now-ant)/1000),k=1-Math.exp(-12*paso);ant=now;
 for(const p of peers.values()){const c=p.current,t=p.target;if(!c)continue;
  if(Math.hypot(t.x-c.x,t.z-c.z)>30)Object.assign(c,t);
  c.x+=(t.x-c.x)*k;c.y+=(t.y-c.y)*k;c.z+=(t.z-c.z)*k;c.yaw+=Math.atan2(Math.sin(t.yaw-c.yaw),Math.cos(t.yaw-c.yaw))*k;
  p.mesh.visible=true;sonarRival(p,paso);for(const r of p.mesh.userData.ruedas||[]){r.g.rotation.x+=p.speed*paso/.35;if(r.n.endsWith('F'))r.a.rotation.y=p.dir}p.mesh.position.set(c.x,c.y,c.z);p.mesh.rotation.y=c.yaw}})(ant);

setInterval(()=>{if(room&&peers.size)enviar(paquete())},1000/HZ);
setInterval(()=>{const t=Date.now();for(const p of peers.values())if(t-p.lastSeen>(p.away?120000:CADUCA)){mayores.delete(p.id);quitar(p.id)}
 pintarHUD();if(!$m('mpTab').hidden)pintarTab();
 if(anunciar&&room)anunciar({c:codigo,n:peers.size+1})},1000);

/* pestaña, minimizar y cierre */
const avisar=()=>{if(room)enviar(paquete())};
addEventListener('blur',()=>{tab(false);avisar()});
document.addEventListener('visibilitychange',()=>{tab(false);avisar();if(au&&document.hidden)au.sal.gain.setTargetAtTime(0,au.c.currentTime,.05);if(!document.hidden){const t=Date.now();peers.forEach(p=>p.lastSeen=t);if(querido&&!room)conectar(querido)}});
addEventListener('pagehide',()=>enCola(cerrar));
addEventListener('pageshow',e=>{if(e.persisted&&querido)conectar(querido)});

try{T3=await import('https://esm.run/trystero@0.21.0');
 me.id=yo=T3.selfId;
 lobby=T3.joinRoom({appId:APP},'vestibulo');
 const[s,r]=lobby.makeAction('sala');anunciar=s;
 r((d,id)=>{if(d&&/^\d{4}$/.test(d.c)&&Number.isFinite(d.n))salas.set(id,{c:d.c,n:d.n,t:Date.now()})});
 lobby.onPeerLeave(id=>salas.delete(id));
 estado('Crea una sala o elige una.');pintarHUD();
}catch(e){console.warn(e);estado('Sin red: el juego funciona en solitario.')}
