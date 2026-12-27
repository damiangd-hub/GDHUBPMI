/* PRESETS, PINTURA, LIMPIAPARABRISAS, LLUVIA EN EL CRISTAL Y MODO FOTO */
(()=>{
const lee=(c,d)=>{try{return localStorage.getItem(c)??d}catch(e){return d}},pone=(c,v)=>{try{localStorage.setItem(c,v)}catch(e){}};
const menu=$('menu');
const boton=(texto,fn,donde)=>{const b=document.createElement('button');b.textContent=texto;b.onclick=()=>{b.blur();fn(b)};(donde||menu).appendChild(b);return b};

/* 1. PRESETS */
const PRE={rp:{nombre:'RP / Doble ventana',post:false,sombra:1024,pr:1,grano:0},alto:{nombre:'Alto',post:true,sombra:2048,pr:1.5,grano:0},cine:{nombre:'FH Cinema',post:true,sombra:2048,pr:2,grano:.035}};
let preset=lee('preset','alto');if(!PRE[preset])preset='alto';
let activo;
function aplica(){const id=!MOVIL&&innerWidth<900?'rp':preset,P_=PRE[id];if(id===activo)return;activo=id;
 window.prMax=P_.pr;pr=Math.min(devicePixelRatio,P_.pr);R.setPixelRatio(pr);
 sun.shadow.mapSize.set(P_.sombra,P_.sombra);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 if(window.graficos){window.graficos.activa(P_.post);window.graficos.u.g.value=P_.grano}}
const bp=boton('',()=>{const l=Object.keys(PRE);preset=l[(l.indexOf(preset)+1)%3];pone('preset',preset);rotulaP();aplica()});
const rotulaP=()=>bp.textContent='Preset: '+PRE[preset].nombre;rotulaP();aplica();addEventListener('resize',aplica);
let expo=+lee('expo',1)||1;
const be=boton('',()=>{expo=expo>=1.2?.8:Math.round((expo+.1)*10)/10;pone('expo',expo);exp()});
const exp=()=>{be.textContent='Exposición: '+expo;if(window.graficos)window.graficos.u.ex.value=expo};exp();

/* 2. PINTURA: barniz nítido sin quemar */
function pinta(a){a?.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshPhysicalMaterial||m.transparent||m.userData.cine||ACTUAL.id=='f40'&&a===coche)return;
 m.userData.cine=1;m.clearcoat=1;m.clearcoatRoughness=.08;m.roughness=.3;m.metalness=.3;m.envMapIntensity=.95;m.needsUpdate=true})}

/* 3. LIMPIAPARABRISAS: se colocan midiendo el cristal delantero de cada modelo */
const negro=new T.MeshStandardMaterial({color:0x08090a,roughness:.5,metalness:.4}),caja=new T.BoxGeometry(1,1,1);
function monta(a){if(!a||a.userData.limpia)return;
 let cargado=false;a.traverse(o=>{if(o.userData.d)cargado=true});if(!cargado)return; /* el modelo aún no ha llegado */
 const inv=new T.Matrix4(),m4=new T.Matrix4(),v=new T.Vector3();let n=0,z0=9,z1=-9,y0=9,y1=-9;a.updateMatrixWorld(true);inv.copy(a.matrixWorld).invert();
 a.traverse(o=>{if(!o.isMesh||!o.userData.d?.gl)return;const p=o.geometry.attributes.position,I=o.geometry.index.array;m4.multiplyMatrices(inv,o.matrixWorld);
  for(let i=0;i<I.length;i+=3){v.fromBufferAttribute(p,I[i]).applyMatrix4(m4);
   if(v.z>.15&&v.z<1.5&&v.y>.7&&v.y<1.5&&Math.abs(v.x)<.3){n++;z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}}});
 if(n<6||y1-y0<.1){y0=.85;y1=1.15;z0=.25;z1=.8}
 const g=new T.Group(),alto=Math.hypot(y1-y0,z1-z0);g.position.set(0,y0+.025,z1+.015);g.rotation.x=-Math.atan2(z1-z0,y1-y0);
 const brazos=[.42,-.12].map(x=>{const p=new T.Group(),b=new T.Mesh(caja,negro),L=Math.min(.6,alto*.95);p.position.set(x,0,.025);b.scale.set(.022,L,.014);b.position.y=L/2;p.add(b);p.rotation.z=1.45;g.add(p);return p});
 a.add(g);a.userData.limpia=brazos}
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
 try{if((lento+=dt)>1){lento=0;llueve=/lluvia|llovizna|chubascos|tormenta/.test($('meteo')?.textContent||'');monta(coche);pinta(coche);for(const p of window.peers?.values()||[]){monta(p.mesh);pinta(p.mesh)}}
  fase=avanza(fase,vel,dt);faseR=avanza(faseR,llueve?1:0,dt);
  coche.userData.limpia?.forEach(b=>b.rotation.z=angulo(fase));
  for(const p of window.peers?.values()||[])p.mesh?.userData.limpia?.forEach(b=>b.rotation.z=angulo(faseR));
  if(window.graficos)window.graficos.u.tt.value=now%997;
  lluvia(dt,llueve||prueba)}catch(e){window.fallo?.(e)}}
requestAnimationFrame(cuadro);
})();
