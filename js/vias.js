/* Vía del tren de Sóller (ancho 914 mm): gálibo libre, plataforma, catenaria y API para trenes */
{const pts=[];for(const t of P.via)for(const p of t){const u=pts[pts.length-1];if(!u||Math.hypot(u[0]-p[0],u[1]-p[1])>.5)pts.push(p)}
const acum=[0];for(let i=1;i<pts.length;i++)acum.push(acum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
const largo=acum[acum.length-1];
const en=s=>{s=Math.max(0,Math.min(largo,s));let i=1;while(i<pts.length-1&&acum[i]<s)i++;const a=pts[i-1],b=pts[i],L=acum[i]-acum[i-1],k=(s-acum[i-1])/L,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;return{s,x:a[0]+ux*L*k,z:a[1]+uz*L*k,ux,uz,rumbo:Math.atan2(ux,uz)}};
const distancia=(x,z)=>{let m=1e9;for(let i=1;i<pts.length;i++){const a=pts[i-1],dx=pts[i][0]-a[0],dz=pts[i][1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k))}return m};
/* coloca un objeto apoyado en dos bogies; el frente del modelo debe mirar a +Z */
const colocar=(o,s,batalla)=>{const a=en(s-(batalla||6)/2),b=en(s+(batalla||6)/2);o.position.set((a.x+b.x)/2,.14,(a.z+b.z)/2);o.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)};
const trenes=[];
const agregar=(vagones,op)=>{const t=Object.assign({s:15,velocidad:6,paso:10,batalla:6},op),n=vagones.length;let antes=performance.now();t.vagones=vagones;
 vagones.forEach(o=>scene.add(o));const mover=()=>{const ahora=performance.now(),dt=Math.min(.1,(ahora-antes)/1000);antes=ahora;t.s+=t.velocidad*dt;const cola=(n-1)*t.paso+t.batalla/2;if(t.s>largo-t.batalla/2||t.s<cola){t.velocidad*=-1;t.s=Math.max(cola,Math.min(largo-t.batalla/2,t.s))}vagones.forEach((o,i)=>colocar(o,t.s-i*t.paso,t.batalla));requestAnimationFrame(mover)};mover();trenes.push(t);return t};
window.VIA={puntos:pts,largo,ancho:.914,en,distancia,colocar,agregarTren:agregar,trenes};
/* 1. despejar el gálibo: instancias, mallas sueltas y colisiones */
const M4=new T.Matrix4(),p=new T.Vector3(),cero=new T.Matrix4().makeScale(0,0,0),caja=new T.Box3(),dim=new T.Vector3();let quitados=0;
scene.updateMatrixWorld(true);
scene.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;
 if(o.isInstancedMesh){bb.getSize(dim);if(dim.y<.3||Math.max(dim.x,dim.z)>12)return;const lim=dim.y>1.5?3.2:2;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);p.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);if((p.x||p.z)&&distancia(p.x,p.z)<lim){o.setMatrixAt(i,cero);o.instanceMatrix.needsUpdate=true;quitados++}}}
 else{caja.copy(bb).applyMatrix4(o.matrixWorld).getSize(dim);if(dim.y<.3||dim.x>4.5||dim.z>4.5||caja.max.y<0||caja.min.y>8)return;caja.getCenter(p);if(distancia(p.x,p.z)<2.2){o.visible=false;quitados++}}});
for(const[k,l]of rej)rej.set(k,l.filter(([a,b,c,d,al])=>!(al<12&&Math.hypot(c-a,d-b)<9&&distancia((a+c)/2,(b+d)/2)<3)));
/* 2. plataforma */
const M=(color,o)=>std(Object.assign({color,roughness:.9,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-24},o));
const lote=(geo,mat,l)=>{const im=new T.InstancedMesh(geo,mat,l.length),o=new T.Object3D();l.forEach(([x,y,z,ry,sz],i)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.set(1,1,sz||1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im};
const pasos=[];for(const[c,an,t]of P.c){if(t==2)continue;for(let i=1;i<c.length;i++)for(let j=1;j<pts.length;j++){const a=c[i-1],p0=pts[j-1],rx=c[i][0]-a[0],rz=c[i][1]-a[1],sx=pts[j][0]-p0[0],sz=pts[j][1]-p0[1],den=rx*sz-rz*sx;if(Math.abs(den)<.5*Math.hypot(rx,rz)*Math.hypot(sx,sz))continue;const k=((p0[0]-a[0])*sz-(p0[1]-a[1])*sx)/den,u=((p0[0]-a[0])*rz-(p0[1]-a[1])*rx)/den;if(k>=-.02&&k<=1.02&&u>=0&&u<=1)pasos.push([acum[j-1]+u*(acum[j]-acum[j-1]),an/2+.5])}}
const cruce_=q=>pasos.some(([s,m])=>Math.abs(q.s-s)<m);
const G={balasto:[],losa:[],bordillo:[],trav:[],riel:[],brillo:[],piedra:[]};
for(let s=.5;s<largo;s+=1){const q=en(s),x=cruce_(q),lado=(l,y,sz)=>[q.x-q.uz*l,y,q.z+q.ux*l,q.rumbo,sz||1.04];
 (x?G.losa:G.balasto).push(lado(0,x?.075:.07));
 for(const l of[-.457,.457]){G.riel.push(lado(l,x?.1:.13));G.brillo.push(lado(l,x?.128:.188))}
 if(!x){for(const l of[-1.4,1.4])G.bordillo.push(lado(l,.11));G.trav.push(lado(0,.105,1));
  for(let i=0;i<7;i++){const v=Math.sin((s*9+i)*91.7)*43758.5,f=v-Math.floor(v);G.piedra.push([q.x-q.uz*(f*2.4-1.2)+q.ux*(i/7-.5),.11,q.z+q.ux*(f*2.4-1.2)+q.uz*(i/7-.5),f*9,1])}}}
const oxido=M(0x6b4a36,{metalness:.7,roughness:.55});
lote(new T.BoxGeometry(2.7,.04,1),M(0x8d7f6d),G.balasto);lote(new T.BoxGeometry(2.7,.03,1),M(0x77756f),G.losa);
lote(new T.BoxGeometry(.18,.2,1),M(0xb4afa5),G.bordillo);lote(new T.BoxGeometry(1.6,.05,.2),M(0x54402f),G.trav);
lote(new T.BoxGeometry(.075,.11,1),oxido,G.riel);lote(new T.BoxGeometry(.055,.012,1),M(0xc8c9c7,{metalness:.9,roughness:.25}),G.brillo);
lote(new T.DodecahedronGeometry(.065),M(0x9a8d7c,{flatShading:true}),G.piedra);
/* cuadrícula amarilla del cruce de Eusebi Estada */
{let s0=0,m=1e9;for(let s=0;s<largo;s+=2){const q=en(s),d=Math.hypot(q.x-230,q.z-243);if(d<m){m=d;s0=s}}const q=en(s0),l=[];
 for(const g of[.785,-.785])for(let t=-7;t<=7;t+=1.4)l.push([q.x+q.ux*t,.135,q.z+q.uz*t,q.rumbo+g,3.6]);
 lote(new T.BoxGeometry(.11,.004,1),M(0xe0ad1c),l)}
/* 3. catenaria: postes reticulados con base a franjas, ménsulas e hilo de contacto */
const acero=M(0x70777a,{metalness:.7,roughness:.45}),negro=M(0x1b1b1b),amar=M(0xd9a81a);
const add=(g,m,x,y,z,ry)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=true;scene.add(o);return o};
const hilo=[];for(let s=8;s<largo;s+=28){let t=s;while(cruce_(en(t))&&t<s+14)t+=2;const q=en(t),x=q.x-q.uz*1.75,z=q.z+q.ux*1.75;if(cruce_(q))continue;
 for(const a of[-.11,.11])for(const b of[-.11,.11])add(new T.BoxGeometry(.04,6.4,.04),acero,x+a,3.2,z+b);
 for(let y=1.6;y<6.2;y+=.45)add(new T.BoxGeometry(.25,.025,.25),acero,x,y,z,.78);
 for(let i=0;i<6;i++)add(new T.BoxGeometry(.3,.22,.3),i%2?negro:amar,x,.12+i*.22,z);
 add(new T.BoxGeometry(2,.06,.06),acero,q.x-q.uz*.8,5.85,q.z+q.ux*.8,q.rumbo);pared(x-.18,z,x+.18,z,6)}
for(let s=0;s<largo-1;s+=4){const q=en(s+2);hilo.push([q.x,5.55,q.z,q.rumbo,4.05])}
lote(new T.BoxGeometry(.018,.018,1),negro,hilo);
/* comprobación: puntos del gálibo con colisión */
let tapados=0;for(let s=1;s<largo;s+=1){const q=en(s);if(cruce(q.x+q.uz*1.3,q.z-q.ux*1.3,q.x-q.uz*1.3,q.z+q.ux*1.3,0)<1)tapados++}
VIA.comprobacion={tapados,largo:Math.round(largo)};}
