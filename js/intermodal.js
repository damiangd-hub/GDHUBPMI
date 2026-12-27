/* ESTACIÓ INTERMODAL integrada en la ciudad: boca bajo la pérgola, vestíbulo (-6) y andenes (-13) */
(()=>{const espera=setInterval(()=>{if(typeof camera=='undefined'||typeof scene=='undefined')return;clearInterval(espera);monta()},300);
function monta(){const X=336,Z=95,V=T.Vector3,G=new T.Group(),GIRO=Math.atan2(.75,-.663),CS=Math.cos(GIRO),SN=Math.sin(GIRO);G.position.set(X,0,Z);G.rotation.y=GIRO;/* paralela a Eusebi Estada (OSM): se baja hacia el NE */
const mundo=(lx,lz)=>[X+lx*CS+lz*SN,Z-lx*SN+lz*CS],local=(x,z)=>[(x-X)*CS-(z-Z)*SN,(x-X)*SN+(z-Z)*CS];scene.add(G);
const azar=()=>Math.random();
function lienzo(w,h,f,rx=1,ry=1){const t=tex(w,h,f,Math.max(1,rx),Math.max(1,ry));t.anisotropy=R.capabilities.getMaxAnisotropy();t.encoding=R.outputEncoding;return t}
const grano=(base,juntas,n=2600)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=azar()<.5?'#ffffff14':'#00000012';g.fillRect(azar()*w,azar()*h,1+azar()*2,1+azar()*2)}g.strokeStyle=juntas;g.lineWidth=3;g.strokeRect(0,0,w,h)};
/* luz propia: bajo tierra no depende del sol */
const mt=(map,l=.55,o)=>new T.MeshStandardMaterial(Object.assign({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:l,color:0x777777,roughness:.4,envMapIntensity:0},o));
const liso=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,emissive:c,emissiveIntensity:.3,roughness:.35,metalness:.3},o));
function box(w,h,d,m,x,y,z,p=G){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o}
const pan=(w,h,d,base,junta,lado,l)=>{const a=Math.max(w,d),b=w>d?(h>d?h:d):h;return mt(lienzo(256,256,grano(base,junta),a/lado,(h<.5?Math.min(w,d):h)/lado),l)};
const muro=(w,h,d,x,y,z)=>box(w,h,d,pan(w,h,d,'#dcd9d0','#9d9a92',1.6),x,y,z);
const losa=(x0,x1,z0,z1,y,base,junta)=>box(x1-x0,.3,z1-z0,mt(lienzo(256,256,grano(base,junta),(x1-x0)/1.2,(z1-z0)/1.2),.5),(x0+x1)/2,y-.15,(z0+z1)/2);
const acero=liso(0xc3c8cc,{metalness:.85,roughness:.22,emissiveIntensity:.12,envMap:env,envMapIntensity:1}),negro=liso(0x0b0d10,{emissiveIntensity:0,roughness:.12,envMap:env,envMapIntensity:.6}),
 vidrio=liso(0xa9d3e0,{transparent:true,opacity:.25,depthWrite:false,roughness:.05,envMap:env,envMapIntensity:1.2}),amarillo=mt(lienzo(64,64,(g,w,h)=>{g.fillStyle='#e6b414';g.fillRect(0,0,w,h);g.fillStyle='#b98d05';for(let x=4;x<w;x+=14)g.fillRect(x,0,6,h)},1,90),.45);
/* ---- suelos ---- */
const V6=-6,V13=-13,CL='#d9d5ca',JU='#a8a398';
losa(-16,16,-18,-6,V6,CL,JU);losa(-16,16,-34,-30,V6,CL,JU);losa(-16,-3.5,-30,-18,V6,CL,JU);losa(3.5,16,-30,-18,V6,CL,JU);
losa(-4,4,-120,-16,V13,CL,JU);losa(-16,-8.4,-120,-16,V13,CL,JU);losa(8.4,16,-120,-16,V13,CL,JU);
for(const x of[-8.7,-3.7,3.7,8.7])box(.55,.02,104,amarillo,x,V13+.015,-68);
for(const s of[-1,1]){box(4.4,.3,104,pan(4.4,.3,104,'#4b443d','#3a342f',1),s*6.2,-14.35,-68);for(const d of[-.72,.72])box(.09,.17,104,acero,s*6.2+d,-14.12,-68);for(let z=-119;z<-16;z+=1.1)box(2.4,.08,.3,negro,s*6.2,-14.22,z)}
/* ---- cerramientos: sin un solo hueco ---- */
for(const x of[-4.95,4.95])muro(.3,6,12,x,-3,0);muro(10.2,2.6,.3,0,-1.3,-6.15);
for(const x of[-16.2,16.2]){muro(.4,3.5,28,x,-4.25,-20);muro(.4,8.4,104,x,-10.4,-68)}
muro(32.8,3.5,.3,0,-4.25,-34.15);for(const x of[-10.5,10.5])muro(11.4,3.4,.3,x,-4.3,-5.85);
muro(32.8,8.4,.3,0,-10.4,-15.85);muro(32.8,8.4,.3,0,-10.4,-120.2);
for(const s of[-1,1]){box(4,4.6,.1,new T.MeshBasicMaterial({color:0x020203}),s*6.2,-12,-119.9)}
for(const s of[-1,1])box(.3,1.5,104,pan(.3,1.5,104,'#55514b','#333',2),s*4.05,-14.0,-68),box(.3,1.5,104,pan(.3,1.5,104,'#55514b','#333',2),s*8.35,-14,-68);
/* techos de lamas con luminarias */
const lamas=(w,d,x,y,z)=>{box(w,.2,d,mt(lienzo(128,128,(g)=>{g.fillStyle='#8f8a80';g.fillRect(0,0,128,128);g.fillStyle='#55524c';for(let i=0;i<128;i+=16)g.fillRect(i,0,5,128)},w/2,d/2),.35),x,y,z);const luz=new T.MeshBasicMaterial({color:0xfff6e0});for(let a=-w/2+3;a<w/2;a+=6)for(let b=-d/2+3;b<d/2;b+=6){const c=new T.Mesh(new T.CircleGeometry(.22,20),luz);c.rotation.x=Math.PI/2;c.position.set(x+a,y-.11,z+b);G.add(c)}};
lamas(32,28,0,-2.4,-20);lamas(32,86,0,-6.4,-77);for(const x of[-9.5,9.5])lamas(13,18,x,-6.4,-25);
/* ---- escaleras mecánicas y fija ---- */
const estria=lienzo(64,64,g=>{g.fillStyle='#4a4e52';g.fillRect(0,0,64,64);g.fillStyle='#202326';for(let x=0;x<64;x+=6)g.fillRect(x,0,2,64);g.fillStyle='#d8c22a';g.fillRect(0,0,64,4)});
const huella=mt(estria,.35,{roughness:.3,metalness:.5}),granito=mt(lienzo(128,128,grano('#8d8a86','#6a6764',1500),2,1),.4);
/* 4 mecánicas + fija central. Mirando hacia abajo: a la derecha (+x) bajan, a la izquierda (-x) suben */
const esc=[],tramo=(za,zb,ya,yb,xs,ancho,fija)=>{const L=Math.hypot(za-zb,ya-yb),ang=Math.atan2(ya-yb,za-zb),my=(ya+yb)/2,mz=(za+zb)/2,n=Math.round((ya-yb)/.2),borde=xs[1]+ancho/2;
 for(const x of[-xs[1],-xs[0],0,xs[0],xs[1]]){const dir=Math.sign(x),w=dir?ancho:fija,e={x,w,za,zb,ya,yb,dir,p:[]};for(let i=0;i<n;i++){const u=(i+.5)/n,o=box(w,.34,(za-zb)/n+.03,dir?huella:granito,x,ya+(yb-ya)*u-.17,za+(zb-za)*u);e.p.push(o)}if(dir)esc.push(e);
  for(const s of[-1,1]){const h=x+s*(w/2+.04);box(.04,.9,L,vidrio,h,my+.5,mz).rotation.x=-ang;box(.08,.08,L,dir?negro:acero,h,my+.98,mz).rotation.x=-ang;box(.08,.22,L,acero,h,my+.05,mz).rotation.x=-ang}}
 box(borde*2+.3,.25,L,acero,0,my-.55,mz).rotation.x=-ang};
tramo(6,-6,0,V6,[2,3.65],1.5,2.3);tramo(-18,-30,V6,V13,[1.5,2.75],1.1,1.7);
/* ---- calle: barandillas, dintel y rótulo ---- */
for(const x of[-4.95,4.95]){box(.08,1.1,12,vidrio,x,.55,0);box(.12,.08,12,acero,x,1.12,0)}
box(10,1.1,.08,vidrio,0,.55,-6);box(10.1,.08,.12,acero,0,1.12,-6);
const rot=(txt,w,h,x,y,z,fondo)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,map:lienzo(1024,Math.round(1024*h/w),(g,W,H)=>{g.fillStyle=fondo;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='700 '+H*.52+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2)})}));m.position.set(x,y,z);G.add(m);return m};
rot('ⓂⓉ  ESTACIÓ INTERMODAL',9,.8,0,3.35,5,'#0b4f8a');rot('Som el teu transport',5.6,.8,0,-1.5,-5.97,'#8d887c');
/* ---- vestíbulo: línea de control continua con 4 portillos que se abren solos ---- */
const P_=[-9,-3,3,9],hojas=[],ZT=-12;let a=-16;
for(const p of[...P_,17]){const b=Math.min(16,p-.6);if(b>a){box(b-a,1.15,.06,vidrio,(a+b)/2,-5.42,ZT);box(b-a,.07,.1,acero,(a+b)/2,-4.83,ZT)}a=p+.6;if(p>16)break;
 for(const s of[-1,1]){box(.28,1.05,1.5,acero,p+s*.74,-5.48,ZT);box(.2,.03,.3,new T.MeshBasicMaterial({color:0x2bd47a}),p+s*.74,-4.94,ZT+.55);hojas.push({o:box(.56,.8,.05,vidrio,p+s*.32,-5.4,ZT),p,s})}}
rot('Estació Intermodal - Palma        ↓ Tren / Metro',20,.7,0,-3.0,ZT,'#15181c');
/* ---- andén: pilares de acero, pantallas apagadas, bancos y señales ---- */
for(let z=-40;z>-118;z-=16){const c=new T.Mesh(new T.CylinderGeometry(.55,.55,6.7,40),acero);c.position.set(0,-9.65,z);G.add(c);
 for(const s of[-1,1]){box(1.5,.86,.1,negro,s*.8,-9.9,z+.68);box(1.42,.78,.02,negro,s*.8,-9.9,z+.74)}
 rot('Sortida · Salida  →   '+(z%32?'07':'09'),3.4,.5,0,-9,z-8,'#10357a');box(.08,2.2,.08,acero,0,-7.6,z-8);
 for(const x of[-1,1]){box(.5,.08,2,acero,x*1.6,-12.55,z-8);box(.06,.5,2,acero,x*1.38,-12.25,z-8);for(const d of[-.8,.8])box(.4,.42,.07,acero,x*1.6,-12.8,z-8+d)}}
/* ---- trenes ---- */
const tren=(color,franja,x,z)=>{const g=new T.Group();g.position.set(x,0,z);G.add(g);
 const piel=mt(lienzo(1024,256,(c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);c.fillStyle='#0c1116';c.fillRect(0,52,w,92);for(let i=14;i<w;i+=92){const q=c.createLinearGradient(i,58,i+74,138);q.addColorStop(0,'#44586a');q.addColorStop(1,'#141d26');c.fillStyle=q;c.fillRect(i,60,74,76)}c.fillStyle=franja;c.fillRect(0,206,w,50);c.fillStyle=franja;c.font='700 40px system-ui';c.fillText('tib      SFM',420,190)}),.4,{envMap:env,envMapIntensity:.5,roughness:.2});
 const perfil=new T.Shape();[[-1.45,0],[1.45,0],[1.45,2.5],[1.1,2.95],[-1.1,2.95],[-1.45,2.5]].forEach((p,i)=>i?perfil.lineTo(...p):perfil.moveTo(...p));
 for(const c of[-9.8,9.8]){const cuerpo=new T.Mesh(new T.ExtrudeGeometry(perfil,{depth:19,bevelEnabled:true,bevelSize:.06,bevelThickness:.25,bevelSegments:4}),liso(color=='#f4f4f1'?0xf4f4f1:0x14276b,{envMap:env}));cuerpo.position.set(0,-13.25,c-9.5);g.add(cuerpo);
  for(const s of[-1,1]){const l=new T.Mesh(new T.PlaneGeometry(19,2.5),piel);l.rotation.y=s*Math.PI/2;l.position.set(s*1.52,-11.97,c);g.add(l);for(const d of[-4.5,4.5])for(const h of[-.37,.37]){box(.05,2.2,.7,liso(0xf2c200),s*1.54,-11.95,c+d+h,g);box(.02,1,.46,negro,s*1.57,-11.6,c+d+h,g)}}
  box(2,.35,8,liso(0x80858a),0,-9.95,c,g);for(const d of[-6.5,6.5]){box(2.2,.45,3,negro,0,-13.55,c+d,g);for(const s of[-.72,.72])for(const e of[-.9,.9]){const r=new T.Mesh(new T.CylinderGeometry(.4,.4,.14,24),negro);r.rotation.z=Math.PI/2;r.position.set(s,-13.65,c+d+e);g.add(r)}}}
 box(2.4,2.4,.6,negro,0,-11.9,0,g);
 for(const s of[-1,1]){box(2.3,1.25,.06,negro,0,-11.25,s*19.62,g);for(const x_ of[-.95,.95])box(.28,.16,.05,new T.MeshBasicMaterial({color:s>0?0xfff6d8:0xff2a1a}),x_,-12.55,s*19.66,g)}return g};
const t1=tren('#f4f4f1','#c8202a',6.2,-70);tren('#14276b','#9ac43a',-6.2,-66);
/* ---- suelos pulidos con reflejo en tiempo real (RTX) ---- */
const movil=!!window.MOVIL,espejos=[];
for(const[y,x0,x1,z0,z1]of[[V6,-16,16,-18,-6],[V13,-4,4,-120,-34]]){const rt=new T.WebGLRenderTarget(movil?512:1024,movil?512:1024);rt.texture.encoding=R.outputEncoding;const m=new T.Matrix4();
 const o=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:rt.texture},m:{value:m}},
  vertexShader:'uniform mat4 m;varying vec4 p;varying vec3 w;void main(){p=m*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D t;varying vec4 p;varying vec3 w;void main(){vec2 q=p.xy/p.w;vec3 c=(texture2D(t,q).rgb*2.+texture2D(t,q+vec2(.002,0.)).rgb+texture2D(t,q-vec2(.002,0.)).rgb)*.25;float f=pow(1.-abs(normalize(cameraPosition-w).y),3.);gl_FragColor=vec4(c,.1+.45*f);}'}));
 o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,y+.03,(z0+z1)/2);G.add(o);espejos.push(o);
 const vc=new T.PerspectiveCamera(),P=new V(),C=new V(),mira=new V(),rot_=new T.Matrix4(),N=new V(0,1,0),pl=new T.Plane(),cl=new T.Vector4(),q=new T.Vector4();
 o.onBeforeRender=(rd,sc,cam)=>{if(cam!==camera)return;P.setFromMatrixPosition(o.matrixWorld);C.setFromMatrixPosition(cam.matrixWorld);if(C.y<P.y)return;rot_.extractRotation(cam.matrixWorld);
  mira.set(0,0,-1).applyMatrix4(rot_).add(C);vc.position.set(C.x,2*P.y-C.y,C.z);vc.up.set(0,1,0).applyMatrix4(rot_).reflect(N);mira.y=2*P.y-mira.y;vc.lookAt(mira);vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse).multiply(o.matrixWorld);
  pl.setFromNormalAndCoplanarPoint(N,P).applyMatrix4(vc.matrixWorldInverse);cl.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;q.set((Math.sign(cl.x)+e[8])/e[0],(Math.sign(cl.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cl.multiplyScalar(2/cl.dot(q));e[2]=cl.x;e[6]=cl.y;e[10]=cl.z+1;e[14]=cl.w;
  const antes=rd.getRenderTarget(),s=rd.shadowMap.autoUpdate;espejos.forEach(z=>z.visible=false);rd.shadowMap.autoUpdate=false;rd.setRenderTarget(rt);rd.clear();rd.render(sc,vc);rd.setRenderTarget(antes);rd.shadowMap.autoUpdate=s;espejos.forEach(z=>z.visible=true)}}
window.boca=true;
/* el coche no puede caer por la boca */
[[-4.95,-6.1],[4.95,-6.1],[4.95,6.1],[-4.95,6.1]].forEach((p,i,q)=>pared(...mundo(...p),...mundo(...q[(i+1)%4]),1.2));
/* ---- a pie ---- */
const planos=[[-16,16,-18,-5.9,V6],[-16,16,-34,-30,V6],[-16,-3,-30,-18,V6],[3,16,-30,-18,V6],[-4,4,-120,-16,V13]];
let yj=0,antes=performance.now();
window.inter={
 /* la cámara no atraviesa los muros laterales */
 encaja(o,w){const[lx,lz]=local(o.x,o.z),p=mundo(Math.max(-w,Math.min(w,lx)),lz);o.x=p[0];o.z=p[1]},local,
 /* undefined: calle normal · null: no se puede pasar · número: altura del suelo */
 alt(x,z,y){const[lx,lz]=local(x,z);
  if(y>-.3&&Math.abs(lx)<4.6&&lz>=6&&lz<8)return 0;/* embocadura: el muro invisible es solo para coches */if(y>-.3&&!(Math.abs(lx)<4.95&&Math.abs(lz)<6))return;
  if(y<-5&&y>-7&&Math.abs(lz-ZT)<.45&&!P_.some(p=>Math.abs(lx-p)<.45))return null;
  if(y<-9&&[-40,-56,-72,-88,-104].some(c=>Math.hypot(lx,lz-c)<.85))return null;
  let m=null;const ve=h=>{if(Math.abs(h-y)<.7&&(m===null||h>m))m=h};
  for(const s of planos)if(lx>s[0]&&lx<s[1]&&lz>s[2]&&lz<s[3])ve(s[4]);
  for(const[za,zb,ya,yb,w]of[[6,-6,0,V6,4.45],[-18,-30,V6,V13,3.35]])if(Math.abs(lx)<w&&lz<=za+.05&&lz>=zb-.05)ve(ya+(yb-ya)*Math.max(0,Math.min(1,(za-lz)/(za-zb))));
  return m},
 /* arrastre de las escaleras mecánicas: [dx,dz] en el mundo */
 arrastre(x,z,y,dt){const[lx,lz]=local(x,z);for(const e of esc)if(Math.abs(lx-e.x)<e.w/2&&lz<e.za-.1&&lz>e.zb+.1&&Math.abs(y-(e.ya+(e.yb-e.ya)*(e.za-lz)/(e.za-e.zb)))<.5){const d=-e.dir*.65*dt;return[d*SN,d*CS]}return null}};
(function anima(now){requestAnimationFrame(anima);const dt=Math.min(.05,(now-antes)/1000);antes=now;
 G.visible=Math.hypot(camera.position.x-X,camera.position.z-Z)<150;if(!G.visible)return;yj+=dt;
 estria.offset.y=yj%1;for(const e of esc){const n=e.p.length,d=e.za-e.zb;e.p.forEach((o,i)=>{const u=(((i+.5)/n+e.dir*yj*.65/d)%1+1)%1;o.position.z=e.za-d*u;o.position.y=e.ya+(e.yb-e.ya)*u-.17})}
 const[lx,lz]=local(camera.position.x,camera.position.z);for(const h of hojas){const ab=Math.abs(lx-h.p)<2&&Math.abs(lz-ZT)<4.5&&camera.position.y<-2;h.o.position.x+=(h.p+h.s*(ab?.72:.32)-h.o.position.x)*Math.min(1,dt*6)}
 /* el tren blanco: 25 s parado, avanza hacia el túnel y vuelve */const c=yj%70,f=c<25?0:c<40?((c-25)/15)**2:c<55?1:((70-c)/15)**2;t1.position.z=-70-29*f})(performance.now())}})();
