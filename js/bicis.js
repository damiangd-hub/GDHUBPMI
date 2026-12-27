/* Carril bici de Palma y bicicleta pública (modelo propio, instanciado) */
{const M=(color,o)=>std(Object.assign({color,roughness:.55,envMapIntensity:.4},o));
const V=(x,y,z)=>new T.Vector3(x,y,z||0),piezas={};
const pon=(m,g)=>(piezas[m]=piezas[m]||[]).push(g.index?g.toNonIndexed():g);
const tubo=(m,a,b,r)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),8);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1),d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);pon(m,g)};
const curva=(m,pts,r)=>pon(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),20,r,8));
for(const x of[-.56,.56]){pon('goma',new T.TorusGeometry(.32,.028,10,36).translate(x,.35,0));pon('metal',new T.TorusGeometry(.29,.011,6,36).translate(x,.35,0));
 for(let i=0;i<18;i++){const a=i*Math.PI/9;tubo('metal',V(x,.35,i%2?.025:-.025),V(x+Math.cos(a)*.29,.35+Math.sin(a)*.29),.0022)}
 tubo('metal',V(x,.35,-.08),V(x,.35,.08),.022);pon('cuadro',new T.TorusGeometry(.375,.018,6,28,x<0?2.5:2).rotateZ(x<0?.35:.6).translate(x,.35,0))}
/* cuadro de paso bajo */
curva('cuadro',[[.38,.82,0],[.27,.5,0],[.08,.3,0],[-.12,.3,0]],.032);curva('cuadro',[[.36,.68,0],[.18,.45,0],[-.05,.4,0],[-.18,.45,0]],.018);
tubo('cuadro',V(-.12,.3),V(-.27,.82),.028);tubo('cuadro',V(.36,.9),V(.41,.72),.036);
for(const z of[-.055,.055]){tubo('cuadro',V(-.12,.3,z*.5),V(-.56,.35,z),.015);tubo('cuadro',V(-.23,.68,z*.4),V(-.56,.35,z),.013);tubo('metal',V(.41,.72,z),V(.56,.35,z),.017)}
/* sillín, manillar, puños y timbre */
tubo('metal',V(-.26,.78),V(-.3,.93),.017);pon('goma',new T.SphereGeometry(.1,14,8).scale(1.4,.38,.8).translate(-.31,.95,0));
tubo('metal',V(.36,.9),V(.34,1.05),.018);curva('metal',[[.22,1.07,-.29],[.32,1.09,-.16],[.35,1.05,0],[.32,1.09,.16],[.22,1.07,.29]],.013);
for(const z of[-.29,.29])tubo('goma',V(.17,1.07,z),V(.26,1.07,z),.022);pon('metal',new T.SphereGeometry(.025,8,6).translate(.29,1.11,.18));
/* cesta de varillas */
for(let i=0;i<=5;i++){const t=i/5,x=.47+t*.26,z=-.16+t*.32;for(const s of[-.16,.16])tubo('metal',V(x,.78,s),V(x,.98,s),.005);for(const s of[.47,.73])tubo('metal',V(s,.78,z),V(s,.98,z),.005)}
for(const y of[.78,.88,.98]){for(const s of[-.16,.16])tubo('metal',V(.47,y,s),V(.73,y,s),.007);for(const s of[.47,.73])tubo('metal',V(s,y,-.16),V(s,y,.16),.007)}
/* transmisión, pedales, pata y luces */
pon('goma',new T.TorusGeometry(.085,.014,6,20).translate(-.12,.3,.07));for(const y of[.085,-.085])tubo('goma',V(-.12,.3+y,.07),V(-.56,.35+y*.5,.07),.006);
for(const s of[1,-1]){tubo('metal',V(-.12,.3,s*.09),V(-.12+s*.11,.3-s*.11,s*.11),.012);pon('goma',new T.BoxGeometry(.09,.028,.09).translate(-.12+s*.11,.3-s*.11,s*.16))}
tubo('metal',V(-.22,.3,-.06),V(-.32,.02,-.18),.011);pon('blanco',new T.SphereGeometry(.035,8,6).translate(.66,.72,0));pon('rojo',new T.BoxGeometry(.03,.05,.09).translate(-.93,.45,0));
/* faldón trasero y franja */
const f=new T.Shape();f.moveTo(-.93,.4);f.quadraticCurveTo(-.88,.74,-.55,.75);f.quadraticCurveTo(-.25,.72,-.18,.42);f.lineTo(-.56,.36);f.closePath();
for(const z of[-.08,.07]){pon('cuadro',new T.ExtrudeGeometry(f,{depth:.012,bevelEnabled:false}).translate(0,0,z));pon('blanco',new T.BoxGeometry(.46,.035,.006).translate(-.55,.58,z<0?z-.004:z+.016))}
const geo={};for(const k in piezas){const g=new T.BufferGeometry();for(const n of['position','normal']){const a=[];for(const p of piezas[k])a.push(...p.attributes[n].array);g.setAttribute(n,new T.Float32BufferAttribute(a,3))}geo[k]=g}
const mats={goma:M(0x18191b,{roughness:.9}),metal:M(0xaeb4b8,{metalness:.8,roughness:.3}),blanco:M(0xf2f2ee),rojo:M(0xc0261c)};
const color=[M(0x45c1c4,{side:T.DoubleSide}),M(0xc93a86,{side:T.DoubleSide})],bicis=[];
/* estaciones: tótem, anclajes y bicis */
const totem=(x,z,ry,num,nom)=>{const c=document.createElement('canvas');c.width=256;c.height=1024;const g=c.getContext('2d'),txt=(s,y,px,col)=>{g.fillStyle=col;g.font=`700 ${px}px sans-serif`;g.textAlign='center';g.fillText(s,128,y,236)};
 g.fillStyle='#f4f5f3';g.fillRect(0,0,256,1024);txt('BICI PÚBLICA',150,34,'#178f93');g.fillStyle='#e89a1c';g.fillRect(0,210,256,230);txt('nº '+num,315,90,'#fff');txt(nom,395,28,'#fff');txt('Ajuntament de Palma',520,24,'#333');for(let i=0;i<121;i++)if((i*7+i%5)%3){g.fillStyle='#111';g.fillRect(62+i%11*12,680+(i/11|0)*12,12,12)}
 const t=new T.CanvasTexture(c);t.anisotropy=8;const lado=M(0x8e969a,{metalness:.6}),cara=std({map:t,roughness:.6}),o=new T.Mesh(new T.BoxGeometry(.55,2.3,.14),[lado,lado,lado,lado,cara,cara]);o.position.set(x,1.15,z);o.rotation.y=ry;o.castShadow=true;scene.add(o);pared(x-.25,z,x+.25,z,2.3)};
const estacion=(x0,z0,ux,uz,n,num,nom)=>{const ry=Math.atan2(-uz,ux);totem(x0,z0,ry+1.571,num,nom);
 for(let i=0;i<n;i++){const d=1.1+i*.75,x=x0+ux*d,z=z0+uz*d;bicis.push([x,z,ry+1.571,i%5==3?1:0]);const p=new T.Mesh(new T.CylinderGeometry(.05,.05,.85,8),mats.metal);p.position.set(x-uz*.95,.42,z+ux*.95);p.castShadow=true;scene.add(p)}
 pared(x0+ux,z0+uz,x0+ux*(n*.75+1),z0+uz*(n*.75+1),1.2)};
estacion(82-.83*6.8,-282-.56*6.8,-.56,.83,12,7,'ARAGÓ');
{let m=null;for(const[p,an,t]of P.c){if(t==2)continue;for(let i=1;i<p.length;i++){const a=p[i-1],dx=p[i][0]-a[0],dz=p[i][1]-a[1],L=Math.hypot(dx,dz);if(L<12)continue;const d=Math.hypot(a[0]+dx/2-216,a[1]+dz/2-233);if(!m||d<m.d)m={d,a,ux:dx/L,uz:dz/L,an}}}
 if(m){const o=m.an/2+1.4;estacion(m.a[0]-m.uz*o,m.a[1]+m.ux*o,m.ux,m.uz,14,13,'PARC DE SES ESTACIONS')}}
const O=new T.Object3D(),inst=(g,m,l)=>{if(!l.length)return;const im=new T.InstancedMesh(g,m,l.length);l.forEach((b,i)=>{O.position.set(b[0],0,b[1]);O.rotation.y=b[2];O.updateMatrix();im.setMatrixAt(i,O.matrix)});im.castShadow=true;im.frustumCulled=false;scene.add(im)};
for(const k in geo)if(k=='cuadro')[0,1].forEach(c=>inst(geo[k],color[c],bicis.filter(b=>b[3]==c)));else inst(geo[k],mats[k],bicis);
/* carril bici: asfalto granate, líneas, flechas, pictograma, separadores e hitos */
const plano=(c,o)=>M(c,Object.assign({roughness:.95,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18},o));
const granate=plano(0x8a4340),blanco=plano(0xe9e8e2,{polygonOffsetFactor:-11,polygonOffsetUnits:-22}),negro=M(0x222222),amar=M(0xe0b81e),verde=M(0x2f8f57);
const dib=document.createElement('canvas');dib.width=128;dib.height=256;{const g=dib.getContext('2d');g.strokeStyle=g.fillStyle='#e9e8e2';g.lineWidth=7;for(const x of[30,98]){g.beginPath();g.arc(x,190,24,0,7);g.stroke()}g.beginPath();g.moveTo(30,190);g.lineTo(55,140);g.lineTo(90,140);g.lineTo(64,190);g.lineTo(30,190);g.moveTo(98,190);g.lineTo(84,120);g.lineTo(100,120);g.stroke();g.beginPath();g.moveTo(64,20);g.lineTo(90,65);g.lineTo(70,65);g.lineTo(70,100);g.lineTo(58,100);g.lineTo(58,65);g.lineTo(38,65);g.fill()}
const picto=plano(0xffffff,{map:new T.CanvasTexture(dib),transparent:true,polygonOffsetFactor:-12,polygonOffsetUnits:-24});
const tira=(w,l,m,x,z,ry,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),m);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;scene.add(o)};
const cosa=(g,m,x,y,z,ry)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=true;scene.add(o)};
const bulto=new T.CylinderGeometry(.11,.14,.55,8).rotateX(Math.PI/2),hito=new T.CylinderGeometry(.09,.1,.75,12),aro=new T.CylinderGeometry(.096,.098,.07,12);
let metros=0;for(const[p,an,t,nom]of P.c){if(t==2||!/Alexandre Rosselló|Comte de Sallent/.test(nom||''))continue;
 for(let i=1;i<p.length;i++){const a=p[i-1],dx=p[i][0]-a[0],dz=p[i][1]-a[1],L=Math.hypot(dx,dz);if(L<1)continue;const ux=dx/L,uz=dz/L,ry=Math.atan2(ux,uz),o=an/2-1.1,at=(d,l)=>[a[0]+ux*d-uz*l,a[1]+uz*d+ux*l];
  let q=at(L/2,o);tira(1.8,L+.3,granate,q[0],q[1],ry,.045);for(const s of[-.85,.85,-1.25]){q=at(L/2,o+s);tira(.11,L,blanco,q[0],q[1],ry,.055)}
  for(let d=2;d<L-1;d+=3.2,metros+=3.2){q=at(d,o-1.05);cosa(bulto,(metros|0)%2?negro:amar,q[0],.06,q[1],ry);
   if((metros/3.2|0)%5==0){cosa(hito,verde,q[0],.4,q[1]);for(const y of[.55,.68])cosa(aro,mats.blanco,q[0],y,q[1])}
   if((metros/3.2|0)%8==2){q=at(d,o);tira(1,2,picto,q[0],q[1],ry+Math.PI,.06)}}}}
console.log('carril bici',Math.round(metros),'m;',bicis.length,'bicis')}
