function faro(n,color,fuerza){for(const m of FAROS[n]||[]){m.emissive.setHex(fuerza?color:0);m.emissiveIntensity=fuerza}}
function luzTecla(n){
 if(n=='l'){if(!nivel){nivel=2;largas=false}else if(!largas)largas=true;else{nivel=0;largas=false}}
 if(n=='q')inter=inter==1?0:1;if(n=='e')inter=inter==-1?0:-1;if(n=='f')inter=inter==2?0:2;
 if(n=='n'){noche=!noche;sun.intensity=noche?.07:.75;hemi.intensity=noche?.14:.75;
  scene.background=noche?new T.Color(0x060a12):cielo;scene.fog.color.set(noche?0x060a12:0xdde8ee);
  scene.traverse(o=>{if(o.material&&o.material.envMapIntensity!==undefined){const m=o.material;if(m.userData.env===undefined)m.userData.env=m.envMapIntensity;m.envMapIntensity=m.userData.env*(noche?.1:1)}})}}
function preparaOpticas(){optica={};const color={EXT_TL_BRAKE:0xff0500,EXT_TL_THIRD_BRAKE:0xff0500,EXT_TL_TURN_LR:0xff5a00,EXT_TL_TURN_RR:0xff5a00,EXT_HL_TURN_LF:0xff5a00,EXT_HL_TURN_RF:0xff5a00},piezas=[];
 coche.traverse(o=>{if(o.isMesh)for(const n in color)if((FAROS[n]||[]).includes(o.material))piezas.push([n,o])});
 for(const[n,o]of piezas){const m=o.material;m.toneMapped=false;m.needsUpdate=true;m.userData.base=m.color.clone();
  const g=o.geometry.clone(),P=g.attributes.position,N=g.attributes.normal,k=N.normalized?32767:1;
  for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)/k*.006,P.getY(i)+N.getY(i)/k*.006,P.getZ(i)+N.getZ(i)/k*.006);
  const piel=new T.Mesh(g,new T.MeshBasicMaterial({color:color[n],transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));piel.visible=false;o.add(piel);(optica[n]=optica[n]||[]).push([m,piel])}
 for(const m of FAROS.EXT_TL_DRL||[]){m.toneMapped=false;m.needsUpdate=true}}
function enciende(n,si,color){for(const[m,piel]of optica[n]||[]){m.emissive.setHex(si?color:0);m.emissiveIntensity=si?1:0;si?m.color.setHex(0x1a0500):m.color.copy(m.userData.base);piel.visible=si}}
function relé(alto){if(!au)return;const c=au.c,n=alto?0:1,toca=b=>{const o=c.createBufferSource(),g=c.createGain();o.buffer=b;g.gain.value=.6;o.connect(g);g.connect(au.sal);o.start()};
 if(clics[n])return toca(clics[n]);c.decodeAudioData(Uint8Array.from(atob(CLIC[n]),x=>x.charCodeAt(0)).buffer).then(b=>{clics[n]=b;toca(b)}).catch(()=>{})}
function luces(now,brk){frenoRed=brk>.05?1:0;if(REAL[ACTUAL.id])return lucesReales(now,brk);if(!optica&&window.carroc)preparaOpticas();
 if(inter!=interAnt){tInter=now;interAnt=inter;faseAnt=false}
 /* enciende al instante y parpadea a unas 85 veces por minuto */
 const p=inter!=0&&Math.floor((now-tInter)/353)%2==0,i=p&&(inter==1||inter==2),dr=p&&(inter==-1||inter==2),f=brk>.05,cruce=nivel==2,alta=rafaga||(cruce&&largas);
 if(inter&&p!=faseAnt){relé(p);faseAnt=p}
 /* sobre el asfalto solo se aprecia de noche */
 luzStop.intensity=f&&noche?5:0;luzInter.forEach((l,n)=>l.forEach(o=>o.intensity=(n?dr:i)&&noche?4:0));
 if(inter==1&&d>.12||inter==-1&&d<-.12)girado=true;else if(girado&&Math.abs(d)<.02){girado=false;if(inter!=2)inter=0}
 /* diurnas siempre; el resto según mando */
 faro('EXT_HL_DRL',0xdfe9ff,nivel?.7:1);faro('EXT_HL_DRL_LOWER',0xdfe9ff,nivel?.7:1);
 faro('EXT_HL_LB',0xfff4e0,cruce?1.6:0);faro('EXT_HL_HB',0xffffff,alta?2.5:0);
 faro('EXT_TL_DRL',0xff0600,nivel?.45:0);faro('EXT_PLATE_LIGHT',0xffffff,nivel?.8:0);
 faro('EXT_TL_REVERSE',0xffffff,rev?1.5:0);
 if(optica){enciende('EXT_TL_BRAKE',f,0xff0500);enciende('EXT_TL_THIRD_BRAKE',f,0xff0500);
  for(const[n,si]of[['EXT_HL_TURN_LF',i],['EXT_TL_TURN_LR',i],['EXT_HL_TURN_RF',dr],['EXT_TL_TURN_RR',dr]])enciende(n,si,0xff5a00)}
 for(const l of haces){l.intensity=cruce||alta?(alta?4:2.4):0;l.distance=alta?160:55;l.angle=alta?.38:.62;l.target.position.y=alta?.5:0;l.target.position.z=alta?40:16}
 $('tes').textContent=(i?'◀ ':'')+(alta?'Largas':cruce?'Cortas':'Luces apagadas')+(dr?' ▶':'')}
function preparaReal(R_){lamp={};const lista=[];coche.traverse(o=>{if(o.isMesh)lista.push(o)});
 const alta=(g,o)=>{const m=o.material;m.toneMapped=false;m.emissiveMap=null;m.needsUpdate=true;
  const geo=o.geometry.clone(),P=geo.attributes.position,N=geo.attributes.normal,k=N.normalized?32767:1;
  for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)/k*.004,P.getY(i)+N.getY(i)/k*.004,P.getZ(i)+N.getZ(i)/k*.004);
  const piel=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));
  piel.visible=false;o.add(piel);(lamp[g]=lamp[g]||[]).push([m,piel])};
 for(const o of lista){const d=o.userData.d;if(!d)continue;
  /* solo lentes y reflectores: ni carcasas ni calcomanías (se encenderían como cuadrados) */
  if(d.lz){if(d.luz||!d.at&&(d.bl||d.map==(R_.led?11:24)))alta(d.lz,o);continue}
  if(!R_.led||!d.ec||d.ec[0]!=1)continue;
  if(d.ec[1]<.1){alta('LLUVIA',o);continue}
  /* firma en L del M4: una sola malla, se separa en izquierda (+x) y derecha */
  const P=o.geometry.attributes.position,I=o.geometry.index.array,lado=[[],[]];
  for(let i=0;i<I.length;i+=3)lado[P.getX(I[i])>0?0:1].push(I[i],I[i+1],I[i+2]);
  lado.forEach((l,n)=>{const g=o.geometry.clone();g.setIndex(l);const c=new T.Mesh(g,o.material.clone());o.parent.add(c);alta(n?'DRL_R':'DRL_L',c)});
  o.visible=false}
 haces.forEach((l,n)=>l.position.set((n?1:-1)*R_.haz[0],R_.haz[1],R_.haz[2]));
 const pon=(l,[px,py,pz],q)=>{l.position.set(px*q,py,pz);l.target.position.set(px*q*1.4,0,pz+Math.sign(pz)*1.8)};
 pon(luzStop,[0,R_.stop[1],R_.stop[2]],1);luzInter.forEach((par_,n)=>{pon(par_[0],R_.tras,n?-1:1);pon(par_[1],R_.del,n?-1:1)})}
function brilla(g,obj,color,dt,led){let n=nivelL[g]||0;n=led?obj:n+(obj-n)*(1-Math.exp(-dt/(obj>n?.05:.085)));nivelL[g]=n;
 for(const[m,piel]of lamp[g]||[]){m.emissive.setHex(color);m.emissiveIntensity=n;piel.material.color.setHex(color);piel.material.opacity=.55*n;piel.visible=n>.02}
 return n}
function lucesReales(now,brk){const R_=REAL[ACTUAL.id];if(!lamp){if(!window.carroc)return;preparaReal(R_)}
 const dt=Math.min(.05,(now-tLuz)/1000);tLuz=now;
 if(inter!=interAnt){tInter=now;interAnt=inter;faseAnt=false;girado=false}
 /* 1,5 Hz, dentro de los 60-120 por minuto que exige la norma */
 const p=inter!=0&&Math.floor((now-tInter)/333)%2==0,izq=inter==1||inter==2,der=inter==-1||inter==2,
  f=brk>.05,cruce=nivel==2,alta=rafaga||(cruce&&largas),B=(g,o,c)=>brilla(g,o,c,dt,R_.led);
 if(inter&&p!=faseAnt){relé(p);faseAnt=p}
 if(inter==1&&d>.12||inter==-1&&d<-.12)girado=true;else if(girado&&Math.abs(d)<.02){girado=false;if(inter!=2)inter=0}
 /* M4: en frenada de emergencia las luces de freno destellan a 4 Hz */
 if(R_.led&&brk>.85&&acel<-7&&Math.abs(v)>14)urgente=true;if(brk<.5||Math.abs(v)<1)urgente=false;
 const freno_=urgente?(Math.floor(now/125)%2?0:1):f?1:nivel?.28:0;
 const s=B('EXT_TL_BRAKE',freno_,0xff0500);
 /* P1: los extremos de la tira trasera son freno y, al señalizar, intermitente */
 const una=ACTUAL.id=='p1',tras=(g,on)=>on||!una?B(g,p&&on?1:0,0xff7000):B(g,freno_,0xff0500)*0;
 const tl=tras('EXT_TL_TURN_LR',izq),tr=tras('EXT_TL_TURN_RR',der);B('STOP3',f?1:0,0xff0500);
 const dl=B('EXT_HL_TURN_LF',p&&izq?1:0,0xff7000),dr_=B('EXT_HL_TURN_RF',p&&der?1:0,0xff7000);
 B('EXT_HL_LB',cruce||alta?(alta?1:.8):0,0xfff1d8);B('EXT_HL_HB',alta?1:0,0xffffff);
 /* M4: la L es luz diurna blanca y, en el lado señalizado, pasa a ámbar */
 brilla('DRL_L',izq?(p?1:0):1,izq?0xff7000:0xe4ecff,dt,true);brilla('DRL_R',der?(p?1:0):1,der?0xff7000:0xe4ecff,dt,true);
 B('LLUVIA',nivel?.35:0,0xff0500);
 luzStop.intensity=noche?5*s:0;
 [[tl,dl],[tr,dr_]].forEach((q,n)=>q.forEach((a,j)=>luzInter[n][j].intensity=noche?4*a:0));
 for(const l of haces){l.intensity=cruce||alta?(alta?4:2.4):0;l.distance=alta?160:55;l.angle=alta?.38:.62;l.target.position.y=alta?.5:0;l.target.position.z=alta?40:16}
 $('tes').textContent=(p&&izq?'◀ ':'')+(alta?'Largas':cruce?'Cortas':'Luces apagadas')+(p&&der?' ▶':'')}
/* puertas de bisagra: por encima de la cintura solo se llevan la chapa de la propia puerta, el retrovisor y el cristal lateral;
   así el techo, el montante y el parabrisas se quedan en el coche. c = {gl: es cristal, nx: cuánto mira de lado} */
function enPuerta(C,s,x,y,z,c){const a=x*s;if(a<=0)return false;const retrovisor=a>.84&&y>.68&&y<1.12&&z>.2&&z<1;
 if(C.tipo!='bisagra'||y<=.9)return a>(y>.88?.45:.62)&&enContorno(C.puerta,z,y)||a>.9&&y>.68&&z>.3&&z<1;
 if(retrovisor)return true;if(!enContorno(C.puerta,z,y))return false;
 return y<1.04&&a>.76||!!c&&c.gl&&c.nx>.55&&a>.5}
const carta=(o,P,a,b,c)=>{const v=i=>new T.Vector3(P.getX(i),P.getY(i),P.getZ(i)),A=v(a),n=v(b).sub(A).cross(v(c).sub(A)).normalize();return{gl:!!o.userData.d?.gl,nx:Math.abs(n.x)}};
function cortaPaneles(){let cara;const C=PANELES[ACTUAL.id],raiz=window.carroc,lista=[],V=T.Vector3;
 const nuevo=(nombre,pivote,fuera,test)=>{const g=new T.Group();g.position.copy(pivote);raiz.add(g);const q={nombre,g,fuera,test,a:0,meta:0,pts:[]};lista.push(q);return q};
 for(const s of[1,-1]){const q=nuevo('puerta '+(s>0?'izquierda':'derecha'),new V(s*.82,C.tipo=='bisagra'?.5:.66,C.puerta[1][0]+.04),new V(s,0,0),
   (x,y,z,c)=>enPuerta(C,s,x,y,z,c));
  q.s=s;q.cierre=new V(s*.7,C.manilla[1],C.manilla[0])}
 raiz.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;for(let p=o;p&&p!==raiz;p=p.parent)if(p.position.lengthSq()>1e-8||p.rotation.x||p.rotation.y||p.rotation.z)return;espejos.push(o)});
 const mallas=espejos.splice(0);
 for(const o of mallas){const G=o.geometry,P=G.attributes.position,I=G.index.array,resto=[],de=lista.filter(q=>q.g).map(()=>[]);
  const nv=[],clase=(x,y,z)=>lista.findIndex(q=>q.test(x,y,z,cara)),base=P.count;
  const pos=i=>i<base?[P.getX(i),P.getY(i),P.getZ(i)]:nv[i-base].p;
  const medio=(a,b)=>{const p=pos(a),q=pos(b);nv.push({a,b,p:[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]});return base+nv.length-1};
  const reparte=(a,b,c,h)=>{const A=pos(a),B=pos(b),D=pos(c),n=clase((A[0]+B[0]+D[0])/3,(A[1]+B[1]+D[1])/3,(A[2]+B[2]+D[2])/3);
   if(h<3&&[A,B,D].some(p=>clase(...p)!==n)){const d=medio(a,b),e=medio(b,c),f=medio(c,a);reparte(a,d,f,h+1);reparte(d,b,e,h+1);reparte(f,e,c,h+1);reparte(d,e,f,h+1)}else (n<0?resto:de[n]).push(a,b,c)};
  for(let i=0;i<I.length;i+=3){cara=carta(o,P,I[i],I[i+1],I[i+2]);reparte(I[i],I[i+1],I[i+2],0)}
  if(!de.some(d=>d.length))continue;
  const atr={};for(const k in G.attributes){const A=G.attributes[k],t=A.itemSize,Arr=(A.isInterleavedBufferAttribute?A.data.array:A.array).constructor,out=new Arr((base+nv.length)*t),f=['getX','getY','getZ','getW'];
   for(let i=0;i<base;i++)for(let j=0;j<t;j++)out[i*t+j]=A[f[j]](i);
   nv.forEach((m,n)=>{for(let j=0;j<t;j++)out[(base+n)*t+j]=(out[m.a*t+j]+out[m.b*t+j])/2});
   atr[k]=new T.BufferAttribute(out,t,A.normalized)}
  const geo=ind=>{const g=new T.BufferGeometry();for(const k in atr)g.setAttribute(k,atr[k]);g.setIndex(ind);return g};
  o.geometry=geo(resto);
  de.forEach((ind,n)=>{if(!ind.length)return;const q=lista[n],m=new T.Mesh(geo(ind),o.material);m.position.copy(q.g.position).negate();m.castShadow=o.castShadow;m.renderOrder=o.renderOrder;m.visible=o.visible;q.g.add(m);espejos.push([o,m]);
   for(const i of ind)q.pts.push(...pos(i))})}
 /* la manilla o el cierre se apoyan en la superficie real de cada panel */
 for(const q of lista){const c=q.cierre,P=q.pts;let m=null;
  for(let i=0;i<P.length;i+=3){if(q.s){if(Math.abs(P[i+2]-c.z)<.12&&Math.abs(P[i+1]-c.y)<.12)m=Math.max(m??0,Math.abs(P[i]))}else if(Math.abs(P[i])<.2&&Math.abs(P[i+2]-c.z)<.12)m=Math.max(m??0,P[i+1])}
  if(m!=null)q.s?c.x=q.s*(m+.02):c.y=m+.02;
  q.marca=new T.Object3D();q.marca.position.copy(c).sub(q.g.position);q.g.add(q.marca);
  const b=q.boton=document.createElement('button');b.className='abre';b.onclick=()=>{b.blur();q.meta=q.meta?0:1;if(q.meta){q.tope=libreHasta(q);if(q.tope<.98)aviso(q.tope<.15?'No hay espacio para abrir la puerta':'Obstáculo: la puerta se detiene antes')}};document.body.appendChild(b);
  montaPuerta(q,C)}
 return lista}
function lucesRival(auto){if(!brilloRed){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#fff');d.addColorStop(.25,'#fffc');d.addColorStop(1,'#fff0');g.fillStyle=d;g.fillRect(0,0,64,64);brilloRed=new T.CanvasTexture(c)}
 const R_=REAL[auto.userData.idRed]||{},del=R_.del||[.66,.62,2.12],tras=R_.tras||[.68,.68,-2.22],L={};
 for(const[n,p,color,tam]of[['faro',del,0xfff4e0,.55],['piloto',tras,0xff0500,.4],['intD',[del[0]+.1,del[1]-.08,del[2]],0xff7a00,.4],['intT',[tras[0]+.08,tras[1]-.06,tras[2]],0xff7a00,.4],['atras',[.3,.5,tras[2]],0xffffff,.3]])
  L[n]=[1,-1].map(q=>{const o=new T.Sprite(new T.SpriteMaterial({map:brilloRed,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(p[0]*q,p[1],p[2]+Math.sign(p[2])*.07);o.scale.setScalar(tam);o.visible=false;auto.add(o);return o});
 return L}
function puertaRival(auto,id,s){const C=PANELES[id];if(!C)return null;
 const piv=new T.Vector3(s*.8,C.tipo=='tijera'?.55:C.tipo=='diedro'?.78:.55,Math.max(...C.puerta.map(p=>p[0]))-.03),g=new T.Group();g.position.copy(piv);
 const mallas=[];auto.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;for(let p=o;p&&p!==auto;p=p.parent)if(p.position.lengthSq()>1e-8)return;mallas.push(o)});
 for(const o of mallas){const P=o.geometry.attributes.position,I=o.geometry.index.array,resto=[],hoja=[];
  for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],x=(P.getX(a)+P.getX(b)+P.getX(c))/3,y=(P.getY(a)+P.getY(b)+P.getY(c))/3,z=(P.getZ(a)+P.getZ(b)+P.getZ(c))/3;
   (enPuerta(C,s,x,y,z,carta(o,P,a,b,c))?hoja:resto).push(a,b,c)}
  if(!hoja.length)continue;const parte=ind=>{const n=new T.BufferGeometry();for(const k in o.geometry.attributes)n.setAttribute(k,o.geometry.attributes[k]);n.setIndex(ind);return n};
  o.geometry=parte(resto);const m=new T.Mesh(parte(hoja),o.material);m.position.copy(piv).negate();g.add(m)}
 auto.add(g);const eje=C.tipo=='bisagra'?new T.Vector3(0,-s,-.03*s):C.tipo=='tijera'?new T.Vector3(1,-s*.09,0):new T.Vector3(.85,-s*.45,-s*.38);
 return{g,eje:eje.normalize(),max:MEC[id].max}}
function montaPuerta(q,C){const V=T.Vector3,s=q.s,P=q.pts,zf=Math.max(...C.puerta.map(p=>p[0]));
 let xb=0;const lado=[];for(let i=0;i<P.length;i+=3){const x=Math.abs(P[i]),y=P[i+1],z=P[i+2];if(y>.35&&y<.75){lado.push(x);if(z>zf-.14)xb=Math.max(xb,x)}}
 lado.sort((a,b)=>a-b);const xin=(lado[lado.length*.2|0]||.8)-.04;
 /* la bisagra se lleva al canto delantero, 7 cm por dentro de la chapa, sin mover la puerta cerrada */
 const nuevoPiv=new V(s*((xb||.86)-.07),C.tipo=='tijera'?.55:C.tipo=='diedro'?.78:.55,zf-.03),d=nuevoPiv.clone().sub(q.g.position);
 q.g.children.forEach(c=>c.position.sub(d));q.g.position.copy(nuevoPiv);q.p0=nuevoPiv.clone();
 q.eje=C.tipo=='bisagra'?new V(0,-s,-.03*s).normalize():C.tipo=='tijera'?new V(1,-s*.09,0).normalize():new V(.85,-s*.45,-s*.38).normalize();
 /* panel interior, reposabrazos y estribo */
 const forro=new T.MeshStandardMaterial({color:0x15171b,roughness:.8,side:T.DoubleSide}),metal=new T.MeshStandardMaterial({color:0x8a8f96,metalness:.8,roughness:.35});
 const sh=new T.Shape(C.puerta.map(p=>new T.Vector2((p[0]-.08)*.93+.08,Math.min(.82,Math.max(p[1],.27)))));
 const panel=new T.Mesh(new T.ShapeGeometry(sh),forro);panel.rotation.y=-Math.PI/2;panel.position.set(s*xin,0,0).sub(nuevoPiv);
 const zs=C.puerta.map(p=>p[0]),zm=(Math.max(...zs)+Math.min(...zs))/2,L=Math.max(...zs)-Math.min(...zs);
 const brazo=new T.Mesh(new T.BoxGeometry(.07,.06,L*.55),forro);brazo.position.set(s*(xin-.04),.6,zm).sub(nuevoPiv);
 const tirador=new T.Mesh(new T.BoxGeometry(.03,.025,.13),metal);tirador.position.set(s*(xin-.03),.71,zm+.12).sub(nuevoPiv);
 q.forro=[panel,brazo,tirador];q.g.add(...q.forro);q.forro.forEach(m=>m.visible=false);
 const estribo=new T.Mesh(new T.BoxGeometry(.16,.03,L*.8),metal);estribo.position.set(s*(xin-.06),.27,zm);estribo.visible=false;window.carroc.add(estribo);q.estribo=estribo;
 /* punta: el punto de la puerta más alejado de la bisagra */
 let m=0;for(let i=0;i<P.length;i+=3){const p=new V(P[i],P[i+1],P[i+2]),r=p.distanceTo(nuevoPiv);if(r>m){m=r;q.punta=p.sub(nuevoPiv)}}
 q.val=0;q.obj=0;q.u=1;q.de=0}
function libreHasta(q){if(!q.punta)return 1;const M=MEC[ACTUAL.id],c=window.carroc;c.updateWorldMatrix(true,false);
 const h=c.localToWorld(q.p0.clone());let ok=0;
 for(let f=.1;f<=1.001;f+=.1){const p=c.localToWorld(q.punta.clone().applyAxisAngle(q.eje,M.max*f).add(q.p0));if(cruce(h.x,h.z,p.x,p.z,p.y)<1)break;ok=f}
 return ok}
function chasquido(cierre){if(typeof mudo!='undefined'&&mudo)return;const A=sonP||(sonP=new(window.AudioContext||window.webkitAudioContext)());A.resume();
 const golpe=(t,f,dur,vol)=>{const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.4,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+dur)};
 const t=A.currentTime;if(cierre){golpe(t,120,.18,.35);golpe(t+.015,900,.04,.08)}else{golpe(t,1400,.03,.07);golpe(t+.05,700,.05,.09)}}
function animaPaneles(now){requestAnimationFrame(animaPaneles);if(!piezasAb)return;const dt=Math.min(.05,(now-tAb)/1000),V=T.Vector3,C=PANELES[ACTUAL.id],M=MEC[ACTUAL.id];tAb=now;
 const parado=Math.abs(v)<.6,r=R.domElement.getBoundingClientRect();
 for(const q of piezasAb){if(!libre_||!parado)q.meta=0;
  const obj=q.meta?q.tope:0;
  if(obj!==q.obj){if(obj&&q.val<.001)chasquido(false);q.obj=obj;q.de=q.val;q.u=0}
  if(q.u<1){q.u=Math.min(1,q.u+dt/(q.obj?M.t:M.t*.7));const u=q.u;let e;
   if(q.obj){e=u*u*u*(u*(u*6-15)+10);if(u>.72)e+=(C.tipo=='bisagra'?.012:.022)*Math.sin((u-.72)/.28*Math.PI*2)*(1-u)*3} /* amortiguador / retenedor */
   else e=u*u*(1.6-.6*u); /* el cierre gana inercia y encaja en el resbalón */
   q.val=q.de+(q.obj-q.de)*e;if(u==1&&!q.obj){q.val=0;chasquido(true)}}
  q.a=q.val;q.g.quaternion.setFromAxisAngle(q.eje,M.max*q.val);
  /* la puerta sale unos milímetros al soltar el pestillo */
  q.g.position.copy(q.p0);q.g.position.x+=q.s*Math.min(.025,q.val*.25);
  const abierta=q.val>.01;q.forro.forEach(m=>m.visible=abierta);q.estribo.visible=abierta;
  const p=q.marca.getWorldPosition(tmpA),n=tmpB.copy(q.fuera).applyQuaternion(window.carroc.getWorldQuaternion(tmpQ));
  const ver=libre_&&parado&&!interior&&(q.a>.5||n.x*(camera.position.x-p.x)+n.y*(camera.position.y-p.y)+n.z*(camera.position.z-p.z)>0);p.project(camera);
  q.boton.hidden=!ver||p.z>1;
  q.boton.style.left=r.left+(p.x+1)/2*r.width+'px';q.boton.style.top=r.top+(1-p.y)/2*r.height+'px';
  q.boton.textContent=(q.meta?'Cerrar ':'Abrir ')+q.nombre}
 for(const[o,m]of espejos)m.visible=o.visible}
function creaRetro(){const C=RETRO[ACTUAL.id],W=MOVIL?384:640,H=W*3/8,rt=new T.WebGLRenderTarget(W,H);
 const cam=new T.PerspectiveCamera(38,8/3,.3,180),vidrio=new T.MeshBasicMaterial({map:rt.texture,color:0xd8dee4,side:T.DoubleSide,toneMapped:false,fog:false}),
  marco=new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.35,metalness:.4,side:T.DoubleSide});
 const lista=[];
 for(const[lado,d,u]of[[1,C.L,.8],[-1,C.L,.2],[0,C.C,.5]]){const V_=window.VIDRIOS&&window.VIDRIOS[lado>0?'L':lado<0?'R':'C'];
  if(V_){ /* la imagen va sobre el cristal real del modelo, sin marco añadido */
   const eje=i=>V_.filter((_,k)=>k%3==i),min=a=>a.reduce((x,y)=>Math.min(x,y)),max=a=>a.reduce((x,y)=>Math.max(x,y)),[X,Y,Z]=[0,1,2].map(eje),
    x0=min(X),w=max(X)-x0,y0=min(Y),al=max(Y)-y0,c=[x0+w/2,y0+al/2,(min(Z)+max(Z))/2];let du=lado?.38:.66,dv=du*8/3*al/w;if(dv>.9){du*=.9/dv;dv=.9}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V_,3));geo.setAttribute('uv',new T.Float32BufferAttribute(X.flatMap((x,i)=>[u+((x-c[0])/w)*du,.5+((Y[i]-c[1])/al)*dv]),2));
   const g=new T.Group();g.add(new T.Mesh(geo,vidrio));window.carroc.add(g);lista.push({g,lado,c,puesto:!lado});continue}
  const h=d.h.map(p=>[lado<0?-p[0]:p[0],p[1]]),[a,b,c]=d.z,za=(x,y)=>(lado<0?-a:a)*x+b*y+c;
  const xs=h.map(p=>p[0]),ys=h.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,al=Math.max(...ys)-y0,cx=x0+w/2,cy=y0+al/2;
  let du=lado?.38:.66,dv=du*8/3*al/w;if(dv>.9){du*=.9/dv;dv=.9}
  const V=[cx,cy,za(cx,cy)],U=[u,.5],I=[],M=[],J=[],n=h.length;
  h.forEach(([x,y],i)=>{V.push(x,y,za(x,y));U.push(u+((x-cx)/w)*du,.5+((y-cy)/al)*dv);I.push(0,1+i,1+(i+1)%n);
   const dx=x-cx,dy=y-cy,k=.007/Math.hypot(dx,dy);M.push(x,y,za(x,y)-.0015,x+dx*k,y+dy*k,za(x+dx*k,y+dy*k)-.0015);
   const p=i*2,q=(i+1)%n*2;J.push(p,p+1,q,p+1,q+1,q)});
  const geo=(v,ind,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();return g};
  const g=new T.Group();g.add(new T.Mesh(geo(V,I,U),vidrio),new T.Mesh(geo(M,J),marco));window.carroc.add(g);
  lista.push({g,lado,c:[cx,cy,za(cx,cy)],puesto:!lado})}
 retro={rt,cam,lista,n:0}}
function pintaRetro(){if(!window.carroc||!RETRO[ACTUAL.id])return;if(!retro)creaRetro();
 /* los espejos laterales viajan con su puerta */
 if(piezasAb)for(const e of retro.lista)if(!e.puesto){const q=piezasAb.find(q=>q.s===e.lado);if(q&&!q.val){if(q.test(...e.c))q.g.attach(e.g);e.puesto=true}}
 /* ahorro: en cabina 1 de cada 2 fotogramas (3 en móvil); por fuera, 1 de cada 8 y solo de cerca */
 const cada=interior?(MOVIL?3:2):8;if(retro.n++%cada||(!interior&&(modo!=0||camera.position.distanceTo(coche.position)>16)))return;
 const c=retro.cam;coche.updateMatrixWorld(true);c.position.set(0,1.12,-.6).applyMatrix4(coche.matrixWorld);c.lookAt(tmpA.set(0,.85,-20).applyMatrix4(coche.matrixWorld));
 const auto=R.shadowMap.autoUpdate,antes=R.getRenderTarget();R.shadowMap.autoUpdate=false;
 /* se ocultan solo las mallas del coche: ocultar sus luces obligaría a recompilar materiales */
 const oc=[];coche.traverse(o=>{if(o.isMesh&&o.visible){o.visible=false;oc.push(o)}});
 R.setRenderTarget(retro.rt);R.render(scene,c);R.setRenderTarget(antes);for(const o of oc)o.visible=true;R.shadowMap.autoUpdate=auto}
function humear(dt){const f=Math.max(patina,Math.min(1,(derrape-.11)*7));
 if(f>0){resto+=dt*40*f;const c=Math.cos(th),q=Math.sin(th);
  while(resto>=1){resto--;for(const l of[-.82,.82]){const p=humos[nh++%humos.length];p.t=0;p.f=f;p.vx=(Math.random()-.5)*1.6-q*patina*2.5;p.vz=(Math.random()-.5)*1.6-c*patina*2.5;
   p.o.position.set(x+l*c-1.3*q+(Math.random()-.5)*.3,.3,z-l*q-1.3*c+(Math.random()-.5)*.3);p.o.material.rotation=Math.random()*6.3;p.o.visible=true}}}
 for(const p of humos){if(!p.o.visible)continue;p.t+=dt;const e=p.t/2.6;if(e>=1){p.o.visible=false;continue}
  p.o.position.x+=p.vx*dt;p.o.position.z+=p.vz*dt;p.o.position.y+=dt*(.35+e*.5);p.o.scale.setScalar(.5+2.8*Math.sqrt(e));p.o.material.opacity=.5*Math.min(1,p.f+.35)*(1-e*e)}}
/* online: se encienden las lentes del propio modelo, igual que en tu coche */
function lentesRival(auto,id){const R_=REAL[id],lista=[],mallas=[];auto.traverse(o=>{const d=o.isMesh&&o.userData.d;if(d&&d.lz&&(!R_||d.luz||!d.at&&(d.bl||d.map==(R_.led?11:24))))mallas.push([d.lz,o])});
 /* M4: la firma en L no trae nombre; se separa en izquierda (+x) y derecha, como en tu coche */
 if(id=='m4'){const firma=[];auto.traverse(o=>{const d=o.isMesh&&o.userData.d;if(d&&!d.lz&&d.ec&&d.ec[0]==1&&d.ec[1]>=.1)firma.push(o)});
  for(const o of firma){const P=o.geometry.attributes.position,I=o.geometry.index.array,lado=[[],[]];
   for(let i=0;i<I.length;i+=3)lado[P.getX(I[i])>0?0:1].push(I[i],I[i+1],I[i+2]);
   lado.forEach((l,n)=>{const g=o.geometry.clone();g.setIndex(l);const m=new THREE.Mesh(g,o.material);o.parent.add(m);mallas.push([n?'DRL_R':'DRL_L',m])});o.visible=false}}
 for(const[g,o]of mallas){const m=o.material=o.material.clone();m.toneMapped=false;m.emissiveMap=null;m.emissive.setHex(0);
  const geo=o.geometry.clone(),P=geo.attributes.position,N=geo.attributes.normal,k=N.normalized?32767:1;
  for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)/k*.004,P.getY(i)+N.getY(i)/k*.004,P.getZ(i)+N.getZ(i)/k*.004);
  const piel=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  piel.visible=false;o.add(piel);lista.push([g,m,piel])}
 return lista}
function enciendeRival(lista,niv,alta,inter,freno,on,atras){const senI=inter==1||inter==2,senD=inter==-1||inter==2,izq=on&&senI,der=on&&senD,stop=freno?1:niv?.28:0,largas=alta?1:0,cortas=niv==2||alta?.9:0;
 for(const[g,m,piel]of lista){const[c,n]=g=='DRL_L'?(senI?[0xff7000,izq?1:0]:[0xe4ecff,1]):g=='DRL_R'?(senD?[0xff7000,der?1:0]:[0xe4ecff,1]):g=='EXT_HL_DRL'||g=='EXT_HL_DRL_LOWER'?[0xdfe9ff,niv?.7:1]:g=='EXT_TL_DRL'?[0xff0600,niv?.45:0]:g=='EXT_PLATE_LIGHT'?[0xffffff,niv?.8:0]:g=='EXT_TL_REVERSE'?[0xffffff,atras?1:0]:/TL_TURN_LR|HL_TURN_LF/.test(g)?[0xff7000,izq?1:0]:/TL_TURN_RR|HL_TURN_RF/.test(g)?[0xff7000,der?1:0]:/BRAKE/.test(g)?[0xff0500,stop]:g=='STOP3'?[0xff0500,freno?1:0]:g=='EXT_HL_HB'?[0xffffff,largas]:g=='EXT_HL_LB'?[0xfff1d8,cortas]:[0,0];
  m.emissive.setHex(c);m.emissiveIntensity=n;piel.material.color.setHex(c);piel.material.opacity=.55*n;piel.visible=n>.02}}
