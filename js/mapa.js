/* MALLORCA (© colaboradores de OpenStreetMap, ODbL): teselas de 1 km cargadas según la posición */
(()=>{
const S=1000,hay=new Set(MAPA_INDICE),vivas=new Map(),pend=new Map();
const poli=m=>new T.MeshLambertMaterial(Object.assign({side:T.DoubleSide},m));
const capa=(color,n)=>poli({color,polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-n*2});
const ventanas=tex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d8d2c8';g.fillRect(0,h-8,w,8);g.fillStyle='#2f3f4c';g.fillRect(36,28,56,74);g.fillStyle='#8fb0c4';g.fillRect(40,32,22,66);g.fillStyle='#5d7c92';g.fillRect(66,32,22,66)},1,1);
const calle=new T.MeshStandardMaterial({color:0x8d9094,roughness:.95,envMapIntensity:.25,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
window.matCalle=calle;
const M={tierra:capa(0xb7ab92,1),verde:capa(0x6f8b4a,2),agua:capa(0x3f7ea6,3),camino:capa(0x9a8565,5),peaton:capa(0xc9bfae,6),muro:poli({map:ventanas,vertexColors:true}),techo:poli({vertexColors:true})};
const TONOS=[0xd9c3a0,0xe8dcc4,0xc99f7a,0xf0e8da,0xbfa47e,0xd8b48c].map(c=>new T.Color(c)),TEJA=new T.Color(0xa9674a),PLANO=new T.Color(0xb9b1a4);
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
 for(const [k,rs] of d.g)plano(de(k?'agua':'verde'),rs.map(local),0);
 for(const [w,k,a] of d.r){const P=local(a),m=k==2?'peaton':k==1?'camino':'calle',h=w/2,y=.01;
  for(let n=0;n+1<P.length;n++){const p=P[n],q=P[n+1],t=q.clone().sub(p),L=t.length();if(!L)continue;t.divideScalar(L);
   const nx=-t.y*h,nz=t.x*h,e=h*.45,a0=new T.Vector2(p.x-t.x*e,p.y-t.y*e),b0=new T.Vector2(q.x+t.x*e,q.y+t.y*e),v=(o,s)=>new T.Vector2(o.x+nx*s,o.y+nz*s);
   cara(de(m),v(a0,1),v(a0,-1),v(b0,1),y);cara(de(m),v(b0,1),v(a0,-1),v(b0,-1),y);
   vias.push([p.x+ox,p.y+oz,q.x+ox,q.y+oz,h])}}
 for(const [alto,tono,a] of d.e){const P=local(a),col=TONOS[tono];let s=0;
  for(let n=0;n<P.length;n++){const p=P[n],q=P[(n+1)%P.length],L=p.distanceTo(q),u=Math.max(1,Math.round(L/3)),v=Math.max(1,Math.round(alto/3.1)),W=de('muro');
   for(const [o,yy,uu,vv] of[[p,0,0,0],[q,0,u,0],[q,alto,u,v],[p,0,0,0],[q,alto,u,v],[p,alto,0,v]])tri(W,o,yy,[uu,vv],col)}
  plano(de('techo'),[P],alto,alto<10?TEJA:PLANO);
  const W=P.map(p=>[p.x+ox,p.y+oz]),xs=W.map(p=>p[0]),zs=W.map(p=>p[1]);edif.push({W,a:Math.min(...xs),b:Math.max(...xs),c:Math.min(...zs),d:Math.max(...zs)})}
 for(const n in B){const b=B[n],G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(b.p,3));G.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));
  if(b.c.length)G.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
  G.computeVertexNormals();
  if(n!='muro'){const N=G.attributes.normal;for(let v=0;v<N.count;v++)N.setXYZ(v,0,1,0)}
  const m=new T.Mesh(G,n=='calle'?calle:M[n]);m.receiveShadow=true;m.castShadow=n=='muro'||n=='techo';g.add(m)}
 scene.add(g);vivas.set(clave,{g,edif,vias,i,j})}
window.mapaTile=(c,d)=>pend.set(c,d);
const pedidas=new Set();
const dist=(i,j)=>Math.hypot(Math.max(i*S-x,0,x-(i+1)*S),Math.max(j*S-z,0,z-(j+1)*S));
const mar=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x2d6a8f}));mar.position.y=-.3;scene.add(mar);
function paso(){
 mar.position.x=x;mar.position.z=z;
 const ci=Math.floor(x/S),cj=Math.floor(z/S);
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const c=i+'_'+j;
  if(!hay.has(c)||vivas.has(c)||pedidas.has(c)||dist(i,j)>650)continue;pedidas.add(c);
  const s=document.createElement('script');s.src='datos/mapa/'+c+'.js?v='+VERSION;s.onload=()=>s.remove();s.onerror=()=>{s.remove();pedidas.delete(c)};document.head.appendChild(s)}
 /* como mucho una tesela por turno, para no dar tirones */
 const s=pend.entries().next().value;if(s){pend.delete(s[0]);pedidas.delete(s[0]);try{crea(...s)}catch(e){fallo(e)}}
 for(const [c,v] of vivas)if(dist(v.i,v.j)>1100){scene.remove(v.g);v.g.children.forEach(m=>m.geometry.dispose());vivas.delete(c)}}
setInterval(paso,80);
/* choques con edificios; las calles que pasan bajo ellos quedan libres */
const enVia=(px,pz)=>{for(const v of vivas.values())for(const [ax,az,bx,bz,h] of v.vias){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(px-ax-t*dx,pz-az-t*dz)<h)return true}return false};
const enCasa=(px,pz)=>{for(const v of vivas.values())for(const e of v.edif){if(px<e.a||px>e.b||pz<e.c||pz>e.d)continue;let s=false;const W=e.W;
 for(let i=0,j=W.length-1;i<W.length;j=i++)if(W[i][1]>pz!==W[j][1]>pz&&px<(W[j][0]-W[i][0])*(pz-W[i][1])/(W[j][1]-W[i][1])+W[i][0])s=!s;if(s)return true}return false};
window.chocaMapaReal=r=>borde(r).some(([px,pz])=>enCasa(px,pz)&&!enVia(px,pz));
})();
