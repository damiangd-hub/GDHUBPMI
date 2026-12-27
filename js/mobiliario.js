/* Semáforos, papeleras, macetones, palmeras y plátanos de Palma */
{const M=(color,o)=>std(Object.assign({color,roughness:.7,envMapIntensity:.45},o));
const V=(x,y,z)=>new T.Vector3(x,y,z),azar=i=>{const v=Math.sin(i*78.233)*43758.5453;return v-Math.floor(v)};
const fundir=l=>{const g=new T.BufferGeometry(),p=[],n=[];for(let q of l){q=q.index?q.toNonIndexed():q;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const tubo=(a,b,r0,r1)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r1,r0,d.length(),9);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())));return g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)};
/* viento en el sombreador */
const tiempo={value:0},viento=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=tiempo;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fz=instanceMatrix[3][0]+instanceMatrix[3][2];transformed.x+=sin(uT*1.3+fz+position.y*.7)*.05*position.y*.2;transformed.z+=cos(uT*1.1+fz+position.x)*.035;')};return m};
/* conjunto instanciado: varias piezas que comparten posiciones */
const O=new T.Object3D(),conjunto=(piezas,max)=>{const l=piezas.map(([g,m])=>{const im=new T.InstancedMesh(g,m,max);im.count=0;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.onBeforeRender=()=>tiempo.value=performance.now()/1000;scene.add(im);return im});
 return(x,z,ry,e)=>{if(l[0].count>=max)return;O.position.set(x,0,z);O.rotation.y=ry||0;O.scale.setScalar(e||1);O.updateMatrix();for(const im of l){im.setMatrixAt(im.count++,O.matrix);im.instanceMatrix.needsUpdate=true}}};
/* plátano de sombra: tronco ramificado y miles de hojas */
const madera=[tubo(V(0,0,0),V(0,3,0),.24,.17)],puntas=[V(0,6.6,0)];
for(let i=0;i<6;i++){const a=i*1.05,m=V(Math.cos(a)*.9,4.3+azar(i)*.5,Math.sin(a)*.9),f=V(Math.cos(a+.3)*2.1,5.3+azar(i+9),Math.sin(a+.3)*2.1);madera.push(tubo(V(0,2.6+i*.08,0),m,.11,.075),tubo(m,f,.075,.03));puntas.push(f,m.clone().add(V(0,1.5,0)))}
const forma=new T.Shape([[0,-.16],[.07,-.05],[.17,-.07],[.11,.03],[.14,.1],[.04,.09],[0,.19],[-.04,.09],[-.14,.1],[-.11,.03],[-.17,-.07],[-.07,-.05]].map(p=>new T.Vector2(...p)));
const hojaG=new T.ShapeGeometry(forma),hojas=[[],[]];let k=0;
for(const p of puntas)for(let i=0;i<110;i++,k++){const g=hojaG.clone();g.rotateX(azar(k)*3-1.5);g.rotateY(azar(k+1)*6.3);const r=Math.cbrt(azar(k+2))*1.25,a=azar(k+3)*6.3,b=Math.acos(2*azar(k+4)-1);g.scale(1.25,1.25,1.25);g.translate(p.x+r*Math.sin(b)*Math.cos(a),p.y+r*Math.cos(b)*.7,p.z+r*Math.sin(b)*Math.sin(a));hojas[i%3?0:1].push(g)}
const verde=c=>viento(M(c,{side:T.DoubleSide,roughness:.6,emissive:new T.Color(c).multiplyScalar(.12)}));
window.arbolZ=conjunto([[fundir(madera),M(0xa79d88,{roughness:1})],[fundir(hojas[0]),verde(0x4d752b)],[fundir(hojas[1]),verde(0x749a3a)]],220);
/* palmera datilera: estípite anillado y frondas con folíolos */
const tronco=[];for(let i=0;i<30;i++){const y=i*.27,x=Math.pow(i/30,2)*.6;tronco.push(new T.CylinderGeometry(.19,.25-i*.001,.28,10).translate(x,y+.14,0))}
const frondas=[];for(let f=0;f<22;f++){const az=f*2.399,sube=1.25-(f%7)*.27,pts=[],tri=[];for(let i=0;i<=16;i++){const t=i/16,r=t*3.6;pts.push(V(r*Math.cos(sube*(1-t*.3)),r*Math.sin(sube)-t*t*2.2,0))}
 for(let i=1;i<16;i++){const p=pts[i],q=pts[i+1],l=.85*Math.sin(Math.PI*(i/17))+.15;for(const s of[-1,1])for(const h of[0,.5]){const b=p.clone().lerp(q,h),c=p.clone().lerp(q,h+.3),d=b.clone().add(V(l*.45,-l*.3,s*l*.8));tri.push(b,c,d)}}
 const g=new T.BufferGeometry().setFromPoints(tri);g.computeVertexNormals();g.rotateY(az);g.translate(.6,8.1,0);frondas.push(g);
 for(let i=0;i<16;i+=4){const r=tubo(pts[i],pts[i+4],.04-i*.002,.035-i*.002);r.rotateY(az);tronco.push(r.translate(.6,8.1,0))}}
window.palmeraZ=conjunto([[fundir(tronco),M(0x7d654a,{roughness:1,flatShading:true})],[fundir(frondas),verde(0x55772f)],[new T.SphereGeometry(.42,12,10).scale(1,1.4,1).translate(.6,7.9,0),M(0x9a7a45)]],120);
/* semáforo ocre con mástil verde y figura de peatón */
const ocre=M(0xc79a3a),poste=M(0x3f5f50,{metalness:.55,roughness:.45}),negro=M(0x141414);
const luz=c=>new T.MeshBasicMaterial({color:c}),apagado=luz(0x241a10);
window.semaforo=(x,z,ry,brazo)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);
 const add=(geo,m,px,py,pz)=>{const o=new T.Mesh(geo,m);o.position.set(px||0,py||0,pz||0);o.castShadow=true;g.add(o);return o},luces=[];
 const cabeza=(px,py,n)=>{add(new T.BoxGeometry(.34,.33*n,.24),ocre,px,py);const l=[];for(let i=0;i<n;i++){const y=py+.33*(n-1)/2-i*.33;l.push(add(new T.CircleGeometry(.11,20),apagado,px,y,.125));
  add(new T.CylinderGeometry(.14,.14,.17,16,1,true,Math.PI*.5,Math.PI).rotateX(Math.PI/2),M(0xc79a3a,{side:T.DoubleSide}),px,y,.2)}return l};
 add(new T.CylinderGeometry(.075,.095,3.3,12),poste,0,1.65);add(new T.CylinderGeometry(.13,.14,.4,12),poste,0,.2);
 const veh=cabeza(0,3.65,3),pea=cabeza(-.36,2.85,2);
 pea.forEach((o,i)=>{const s=new T.Shape([[-.02,.08],[.02,.08],[.04,.01],[.07,-.02],[.03,-.02],[.05,-.09],[.02,-.09],[0,-.03],[-.02,-.09],[-.05,-.09],[-.03,.01],[-.06,-.03],[-.05,.03]].map(p=>new T.Vector2(...p)));o.geometry=new T.ShapeGeometry(s);o.position.z=.127});
 if(brazo){add(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,3.3,0),V(0,5,0),V(.5,5.9,0),V(3,6.8,0),V(5,6.9,0)]),32,.075,10),poste);veh.push(...cabeza(5.1,6.75,3))}
 const rojo=luz(0xff2417),amb=luz(0xffaa10),ok=luz(0x22e06a),fase=Math.abs(x*7+z*3)%40;
 const act=()=>{const t=(performance.now()/1000+fase)%40,c=t<18?0:t<36?2:1;veh.forEach((o,i)=>o.material=i%3==c?[rojo,amb,ok][c]:apagado);const paso=c==0;pea[0].material=paso?apagado:rojo;pea[1].material=paso?ok:apagado};act();veh[0].onBeforeRender=act;pared(x-.12,z,x+.12,z,3.8)};
/* papelera gris acanalada con capota */
const gris=M(0x55595c,{metalness:.4,roughness:.5}),cuerpo=[new T.CylinderGeometry(.27,.25,.86,28).translate(0,.45,0)];
for(let i=0;i<36;i++){const a=i*Math.PI/18;cuerpo.push(new T.BoxGeometry(.014,.8,.014).translate(Math.cos(a)*.272,.46,Math.sin(a)*.272))}
for(const s of[-1,1])cuerpo.push(new T.BoxGeometry(.05,.2,.3).translate(s*.23,.98,0));
window.papelera=conjunto([[fundir(cuerpo),gris],[fundir([new T.SphereGeometry(.3,24,10,0,6.29,0,Math.PI/2).scale(1,.45,1).translate(0,1.07,0),new T.CylinderGeometry(.3,.3,.04,24).translate(0,1.07,0),new T.CylinderGeometry(.285,.285,.05,24).translate(0,.04,0)]),M(0x6a6f73,{metalness:.5,roughness:.4})],[new T.CylinderGeometry(.16,.16,.18,16).translate(0,.97,0),negro]],60);
/* macetón de cuenco con arbusto */
const perfil=[[0,0],[.42,0],[.5,.1],[.82,.42],[.86,.55],[.76,.55],[.72,.48]].map(p=>new T.Vector2(...p));
const mata=[[],[]];for(let i=0;i<700;i++){const a=azar(i)*6.3,b=Math.acos(azar(i+1)),r=.55+azar(i+2)*.2,g=hojaG.clone();g.scale(.6,.6,.6);g.rotateX(azar(i+3)*3);g.rotateY(a*3);mata[i%3?0:1].push(g.translate(r*Math.sin(b)*Math.cos(a),.55+r*Math.cos(b)*.85,r*Math.sin(b)*Math.sin(a)))}
window.maceton=conjunto([[new T.LatheGeometry(perfil,28),M(0x4a4744,{side:T.DoubleSide})],[fundir(mata[0]),verde(0x3f6a28)],[fundir(mata[1]),verde(0x6b8f36)]],40);
}
