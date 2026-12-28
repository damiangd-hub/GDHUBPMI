/* MALLORCA (© colaboradores de OpenStreetMap, ODbL): teselas de 1 km cargadas según la posición */
(()=>{
const S=1000,hay=new Set(MAPA_INDICE),vivas=new Map(),pend=new Map();
const poli=m=>new T.MeshLambertMaterial(Object.assign({side:T.DoubleSide},m));
const az=n=>Math.random()*n;
/* textura procedural: color base, grano y detalles; rx = repeticiones por unidad de uv */
function pinta(base,grano,extra,n=256){return tex(n,n,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<w*h/14;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,'+az(grano)+')':'rgba(255,255,255,'+az(grano)+')';g.fillRect(az(w),az(h),1+az(2),1+az(2))}extra&&extra(g,w,h)},1,1)}
const baldosa=pinta('#bdb6aa',.14,(g,w,h)=>{g.strokeStyle='#8f887d';g.lineWidth=1.5;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}});
const suelo=pinta('#a2957b',.2),hierba=pinta('#5f7d3c',.28),arena=pinta('#d8c595',.15),parking=pinta('#6a6c70',.15,(g,w,h)=>{g.fillStyle='#ddd';for(let x=0;x<w;x+=64)g.fillRect(x,0,3,h*.4)});
const pista=pinta('#a8553d',.12,(g,w,h)=>{g.strokeStyle='#eee';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16)});
const tejas=pinta('#a9603f',.18,(g,w,h)=>{g.fillStyle='#7d432c';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,3);for(let x=0;x<w;x+=12)g.fillRect(x,0,2,h)});
const azotea=pinta('#b4ab9d',.2,(g)=>{g.fillStyle='#8d867b';for(let i=0;i<5;i++)g.fillRect(az(220),az(220),14+az(20),10+az(16))});
/* cuatro fachadas de 4 x 4 ventanas (12 x 12,4 m), con su mapa de luces nocturnas */
function fachada(tipo){const luz=[];for(let i=0;i<16;i++)luz.push(Math.random()<.3);
 const marco=['#f4efe4','#e9e2d0','#5b4a3a','#2e3338'][tipo],persiana=['#35624a','#7a4a2e','#35624a','#8a8f94'][tipo];
 const map=pinta(tipo==2?'#d9c49c':'#f3efe8',.08,(g)=>{if(tipo==2){g.strokeStyle='#b39c74';for(let y=0;y<512;y+=22)for(let x=(y/22%2)*24;x<512;x+=48)g.strokeRect(x,y,48,22)}
  for(let f=0;f<4;f++){g.fillStyle='#0002';g.fillRect(0,f*128+120,512,8);for(let c=0;c<4;c++){const x=c*128+36,y=f*128+22,an=tipo==3?84:52,al=88,x0=tipo==3?x-16:x;
   g.fillStyle=marco;g.fillRect(x0-4,y-4,an+8,al+8);const d=g.createLinearGradient(x0,y,x0+an,y+al);d.addColorStop(0,'#22313f');d.addColorStop(.5,'#6d8aa3');d.addColorStop(1,'#1c2833');g.fillStyle=d;g.fillRect(x0,y,an,al);g.fillStyle=marco;g.fillRect(x0+an/2-2,y,4,al);
   if(tipo<3){g.fillStyle=persiana;for(const px of[x-18,x+an+4]){g.fillRect(px,y,14,al);g.fillStyle='#0004';for(let k=4;k<al;k+=7)g.fillRect(px,y+k,14,2);g.fillStyle=persiana}}
   if((f+c+tipo)%3==0){g.fillStyle='#0005';g.fillRect(x0-14,y+al+2,an+28,6);g.fillStyle='#2b2b2b';g.fillRect(x0-14,y+al-26,an+28,3);for(let k=-14;k<=an+14;k+=9)g.fillRect(x0+k,y+al-26,2,28)}}}},512);
 const luces=tex(256,256,(g)=>{g.fillStyle='#000';g.fillRect(0,0,256,256);luz.forEach((on,i)=>{if(!on)return;g.fillStyle=Math.random()<.8?'#ffcf7a':'#cfe2ff';g.fillRect((i%4)*64+18,(i/4|0)*64+11,tipo==3?38:26,44)})},1,1);
 return poli({map,emissiveMap:luces,emissive:0xffffff,emissiveIntensity:0,vertexColors:true})}
const calle=new T.MeshStandardMaterial({color:0x8d9094,roughness:.95,envMapIntensity:.25,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
calle.map=pinta('#85878a',.3);window.matCalle=calle;
const capa=(map,n)=>poli({map,polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-n*2});
const M={tierra:capa(suelo,1),verde:capa(hierba,2),agua:new T.MeshStandardMaterial({color:0x2d6a8f,roughness:.12,metalness:.5,envMap:env,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),piscina:poli({color:0x43c3e0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),pista:capa(pista,3),parking:capa(parking,3),arena:capa(arena,2),camino:capa(suelo,5),acera:capa(baldosa,3),peaton:capa(baldosa,6),pintura:poli({color:0xe8e8e2,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}),
 muro0:fachada(0),muro1:fachada(1),muro2:fachada(2),muro3:fachada(3),teja:poli({map:tejas}),plano:poli({map:azotea})};
const AREA=['verde','agua','piscina','pista','parking','arena'];
const TONOS=[0xf0d9a8,0xfff4e0,0xe8b48c,0xffffff,0xe0c090,0xf3c8a0].map(c=>new T.Color(c));
/* mobiliario: piezas compartidas [geometría, material, altura, dx] */
const L=c=>new T.MeshLambertMaterial({color:c}),E=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),caja=(a,b,c)=>new T.BoxGeometry(a,b,c),cil=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n);
const hierro=L(0x33383d),madera=L(0x7a5232),piedra=L(0xcfc2a5),bronce=L(0x4d5a45),bombilla=E(0x777777);
const charco=new T.MeshBasicMaterial({map:tex(64,64,(g)=>{const d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#ffc97a');d.addColorStop(1,'#000');g.fillStyle=d;g.fillRect(0,0,64,64)},1,1),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.35,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-20});
const copa=new T.IcosahedronGeometry(2.1,1),disco=new T.PlaneGeometry(13,13).rotateX(-Math.PI/2);
const MUEBLE={0:[[cil(.14,.22,3),madera,1.5],[copa,L(0x4a6b2f),4.2]],1:[[cil(.07,.11,6),hierro,3],[caja(.55,.18,.55),bombilla,6.05],[disco,charco,.07]],
 2:[[cil(.08,.08,3.2),hierro,1.6],[caja(.32,.9,.3),hierro,3.5],[caja(.18,.18,.34),E(0xff2a1a),3.77],[caja(.18,.18,.34),E(0x20d060),3.23]],
 4:[[caja(1.7,.1,.5),madera,.46],[caja(1.7,.45,.08),madera,.8],[caja(1.5,.45,.1),hierro,.22]],5:[[cil(.05,.05,2.6),hierro,1.3],[caja(.5,.5,.08),L(0xc8281e),2.6]],
 6:[[cil(2.4,2.6,.6,20),piedra,.3],[cil(2.1,2.1,.1,20),M.piscina,.62],[cil(.25,.4,1.8),piedra,1.2]],7:[[caja(2.4,3,2.4),piedra,1.5],[caja(.8,1.1,2),bronce,3.9],[cil(.25,.35,1.4),bronce,4.9]],
 8:[[cil(.25,.2,.8),hierro,.4]],9:[[cil(.05,.05,2.2),hierro,1.1],[cil(.4,.4,.06,8).rotateX(Math.PI/2),L(0xc8281e),2.3]]};
const par=(a,ox,oz)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(ox+a[i]/10,oz+a[i+1]/10));return o};
const bolsa=()=>({p:[],u:[],c:[]});
function tri(B,v,y,uv,col){B.p.push(v.x,y,v.y);B.u.push(...(uv||[v.x/4,v.y/4]));if(col)B.c.push(col.r,col.g,col.b)}
/* cara horizontal siempre mirando hacia arriba */
function cara(B,a,b,c,y,col){if((b.y-a.y)*(c.x-a.x)-(b.x-a.x)*(c.y-a.y)<0)[b,c]=[c,b];for(const v of[a,b,c])tri(B,v,y,null,col)}
function plano(B,rings,y,col){const [o,...h]=rings,todos=o.concat(...h);for(const f of T.ShapeUtils.triangulateShape(o,h))cara(B,todos[f[0]],todos[f[1]],todos[f[2]],y,col)}
function crea(clave,d){
 const [i,j]=clave.split('_').map(Number),g=new T.Group(),ox=i*S,oz=j*S,B={},de=n=>B[n]||=bolsa(),local=a=>par(a,0,0),edif=[],vias=[];
 g.position.set(ox,0,oz);
 for(const rs of d.t===1?[[[0,0,10000,0,10000,10000,0,10000]]]:d.t||[])plano(de('tierra'),rs.map(local),0);
 for(const [k,rs] of d.g)plano(de(AREA[k]),rs.map(local),0);
 const X=d.x.map(([t,a,b])=>[t,a/10,b/10]);
 for(const [w,k,a,nom] of d.r){const P=local(a),m=k==2?'peaton':k==1?'camino':'calle',h=w/2,y=.01;
  for(let n=0;n+1<P.length;n++){const p=P[n],q=P[n+1],t=q.clone().sub(p),L=t.length();if(!L)continue;t.divideScalar(L);
   const nx=-t.y*h,nz=t.x*h,e=h*.45,a0=new T.Vector2(p.x-t.x*e,p.y-t.y*e),b0=new T.Vector2(q.x+t.x*e,q.y+t.y*e),v=(o,s)=>new T.Vector2(o.x+nx*s,o.y+nz*s);
   cara(de(m),v(a0,1),v(a0,-1),v(b0,1),y);cara(de(m),v(b0,1),v(a0,-1),v(b0,-1),y);
   const banda=(capa,s0,s1,t0,t1)=>{const o=(u,l)=>new T.Vector2(p.x+t.x*u-t.y*l,p.y+t.y*u+t.x*l);cara(de(capa),o(t0,s0),o(t0,s1),o(t1,s0),y);cara(de(capa),o(t1,s0),o(t0,s1),o(t1,s1),y)};
   if(k==0&&w>=5){banda('acera',-h-2,h+2,0,L);
    if(w>=6){for(let u=2;u+3<L;u+=8)banda('pintura',-.07,.07,u,u+3);if(w>=8){banda('pintura',h-.35,h-.22,0,L);banda('pintura',-h+.22,-h+.35,0,L)}}
    /* farolas estimadas donde el OSM no las tiene */
    for(let u=12;u<L;u+=32){const l=(h+1.1)*((u/32|0)%2?1:-1);X.push([1,p.x+t.x*u-t.y*l,p.y+t.y*u+t.x*l])}}
   vias.push([p.x+ox,p.y+oz,q.x+ox,q.y+oz,h,k,nom])}}
 /* pasos de cebra orientados según su calle */
 for(const [tp,px,pz] of X){if(tp!=3)continue;let mej=null,md=4;for(const v of vias){if(v[5])continue;const ax=v[0]-ox,az_=v[1]-oz,dx=v[2]-v[0],dz=v[3]-v[1],f=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az_)*dz)/(dx*dx+dz*dz||1))),q=Math.hypot(px-ax-f*dx,pz-az_-f*dz);if(q<md){md=q;mej=v}}
  if(!mej)continue;const t=new T.Vector2(mej[2]-mej[0],mej[3]-mej[1]).normalize(),h=mej[4],o=(u,l)=>new T.Vector2(px+t.x*u-t.y*l,pz+t.y*u+t.x*l);
  for(let l=-h+.3;l+.5<h;l+=1){cara(de('pintura'),o(-1.5,l),o(-1.5,l+.5),o(1.5,l),.012);cara(de('pintura'),o(1.5,l),o(-1.5,l+.5),o(1.5,l+.5),.012)}}
 /* árboles sembrados en zonas verdes */
 for(const [k,rs] of d.g){if(k)continue;const R_=local(rs[0]);for(let n=0;n<R_.length&&n<60;n+=2){const c=R_[(n+R_.length/2|0)%R_.length],p=R_[n].clone().lerp(c,.15);X.push([0,p.x,p.y])}}
 const ins=new T.Object3D(),grupos={};for(const x_ of X)if(MUEBLE[x_[0]])(grupos[x_[0]]||=[]).push(x_);
 for(const tp in grupos){const lista=grupos[tp];for(const [geo,mat,alt] of MUEBLE[tp]){const m=new T.InstancedMesh(geo,mat,lista.length);m.userData.comun=1;m.frustumCulled=false;
  lista.forEach(([,px,pz],n)=>{const e=tp==0?.75+((px*7+pz*13)%10+10)%10/16:1;ins.position.set(px,alt*e,pz);ins.scale.setScalar(e);ins.rotation.y=tp==0?px:0;ins.updateMatrix();m.setMatrixAt(n,ins.matrix)});
  m.castShadow=mat!==charco&&tp!=1;if(mat===charco)m.userData.luz=1,m.visible=noche;g.add(m)}}
 for(const [alto,tono,a] of d.e){const P=local(a),col=TONOS[tono];let s=0;
  for(let n=0;n<P.length;n++){const p=P[n],q=P[(n+1)%P.length],L=p.distanceTo(q),u=Math.max(1,Math.round(L/3))/4,v=Math.max(1,Math.round(alto/3.1))/4,W=de('muro'+(tono+(P[0].x|0&1))%4);
   for(const [o,yy,uu,vv] of[[p,0,0,0],[q,0,u,0],[q,alto,u,v],[p,0,0,0],[q,alto,u,v],[p,alto,0,v]])tri(W,o,yy,[uu,vv],col)}
  plano(de(alto<10?'teja':'plano'),[P],alto);
  const W=P.map(p=>[p.x+ox,p.y+oz]),xs=W.map(p=>p[0]),zs=W.map(p=>p[1]);edif.push({W,a:Math.min(...xs),b:Math.max(...xs),c:Math.min(...zs),d:Math.max(...zs)})}
 for(const n in B){const b=B[n],G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(b.p,3));G.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));
  if(b.c.length)G.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
  G.computeVertexNormals();
  if(!n.startsWith('muro')){const N=G.attributes.normal;for(let v=0;v<N.count;v++)N.setXYZ(v,0,1,0)}
  const m=new T.Mesh(G,n=='calle'?calle:M[n]);m.receiveShadow=true;m.castShadow=n.startsWith('muro')||n=='teja'||n=='plano';g.add(m)}
 scene.add(g);vivas.set(clave,{g,edif,vias,i,j})}
window.mapaTile=(c,d)=>pend.set(c,d);
const pedidas=new Set();
const dist=(i,j)=>Math.hypot(Math.max(i*S-x,0,x-(i+1)*S),Math.max(j*S-z,0,z-(j+1)*S));
const mar=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x2d6a8f}));mar.position.y=-.3;scene.add(mar);
let noche=false,turno=0;
const rotulo=document.createElement('div');rotulo.style.cssText='position:fixed;right:12px;top:12px;z-index:4;background:#0b1219d9;color:#fff;font:700 16px system-ui;padding:8px 14px;border-radius:6px;border-bottom:3px solid #22d3ee;pointer-events:none';rotulo.hidden=true;document.body.appendChild(rotulo);
function ambiente(){noche=sun.intensity<.2;
 for(let n=0;n<4;n++)M['muro'+n].emissiveIntensity=noche?.9:0;
 bombilla.color.setHex(noche?0xffe2a8:0x777777);
 if(noche)hemi.intensity=.42;
 for(const v of vivas.values())for(const m of v.g.children)if(m.userData.luz)m.visible=noche;
 let nom='',md=12;for(const v of vivas.values())for(const [ax,az_,bx,bz,h,k,n] of v.vias){if(!n)continue;const dx=bx-ax,dz=bz-az_,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az_)*dz)/(dx*dx+dz*dz||1))),q=Math.hypot(x-ax-f*dx,z-az_-f*dz);if(q<md){md=q;nom=n}}
 rotulo.hidden=!nom;if(rotulo.textContent!==nom)rotulo.textContent=nom}
function paso(){
 if(++turno%4==0)ambiente();
 mar.position.x=x;mar.position.z=z;
 const ci=Math.floor(x/S),cj=Math.floor(z/S);
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const c=i+'_'+j;
  if(!hay.has(c)||vivas.has(c)||pedidas.has(c)||dist(i,j)>650)continue;pedidas.add(c);
  const s=document.createElement('script');s.src='datos/mapa/'+c+'.js?v='+VERSION;s.onload=()=>s.remove();s.onerror=()=>{s.remove();pedidas.delete(c)};document.head.appendChild(s)}
 /* como mucho una tesela por turno, para no dar tirones */
 const s=pend.entries().next().value;if(s){pend.delete(s[0]);pedidas.delete(s[0]);try{crea(...s)}catch(e){fallo(e)}}
 for(const [c,v] of vivas)if(dist(v.i,v.j)>1100){scene.remove(v.g);v.g.children.forEach(m=>m.userData.comun||m.geometry.dispose());vivas.delete(c)}}
setInterval(paso,80);
/* choques con edificios; las calles que pasan bajo ellos quedan libres */
const enVia=(px,pz)=>{for(const v of vivas.values())for(const [ax,az,bx,bz,h] of v.vias){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(px-ax-t*dx,pz-az-t*dz)<h)return true}return false};
const enCasa=(px,pz)=>{for(const v of vivas.values())for(const e of v.edif){if(px<e.a||px>e.b||pz<e.c||pz>e.d)continue;let s=false;const W=e.W;
 for(let i=0,j=W.length-1;i<W.length;j=i++)if(W[i][1]>pz!==W[j][1]>pz&&px<(W[j][0]-W[i][0])*(pz-W[i][1])/(W[j][1]-W[i][1])+W[i][0])s=!s;if(s)return true}return false};
window.chocaMapaReal=r=>borde(r).some(([px,pz])=>enCasa(px,pz)&&!enVia(px,pz));
})();
