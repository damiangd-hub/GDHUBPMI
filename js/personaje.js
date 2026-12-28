
/* PERSONAJE: conductor y peatón. Base «Male Body» de Alexander Antipov (CC BY 4.0) */
(async()=>{
const D=await datos('modelo-peaton'),B=await new Response(new Blob([Uint8Array.from(atob(D.z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=D.n,V=T.Vector3,Q=T.Quaternion;
const geo=new T.BufferGeometry(),pos=Float32Array.from(new Int16Array(B,0,n*3),q=>q/10000);
geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(new Uint8Array(B,n*6,n*4)),4));
const pesos=Float32Array.from(new Uint8Array(B,n*10,n*4));for(let i=0;i<pesos.length;i+=4){const t=pesos[i]+pesos[i+1]+pesos[i+2]+pesos[i+3];for(let j=0;j<4;j++)pesos[i+j]/=t}/* suma exacta 1: lejos del origen el error estiraba la malla */
geo.setAttribute('skinWeight',new T.BufferAttribute(pesos,4));geo.setAttribute('manga',new T.BufferAttribute(new Uint8Array(B,n*14,n),1,true));
geo.setIndex(new T.BufferAttribute(new Uint16Array(B,D.i,D.ni),1));geo.computeVertexNormals();
/* ropa calculada por píxel sobre la postura original: bordes limpios */
const mat=new T.MeshStandardMaterial({roughness:.82,skinning:true}),uFP={value:0},uAg={value:0};mat.extensions={derivatives:true};
mat.onBeforeCompile=s=>{s.uniforms.uFP=uFP;s.uniforms.uAg=uAg;s.vertexShader='uniform float uAg;attribute float manga;varying vec3 vR;varying float vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vM=manga;\nif(manga>.5&&abs(position.x)>.4&&position.y<.96){float l=sign(position.x);vec3 A=normalize(vec3(.12*l,-.22,.04)),N=vec3(-l,0.,0.);N=normalize(N-A*dot(N,A));float t=dot(position-vec3(.48*l,.95,0.),A),f=t-.09,g=uAg*2.3;if(f>0.&&g>.01){float Rc=.094/g,q=f/Rc,h=dot(position-vec3(.48*l,.95,0.),N);transformed+=A*((Rc-h)*sin(q)-f)+N*((Rc-h)*(1.-cos(q)));}}');
 s.fragmentShader='uniform float uFP;varying vec3 vR;varying float vM;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec3 piel=vec3(.55,.33,.23),c=piel;if(uFP>.5&&vM<.5&&vR.y>1.49)discard;
 float x=abs(vR.x),y=vR.y,z=vR.z;bool brazo=vM>.5;
 float grano=fract(sin(dot(floor(vR.xy*700.),vec2(12.9,78.2)))*43758.5);
 if(brazo){if(y>1.0)c=vec3(.79,.79,.77);if(y>1.0&&y<1.03)c=vec3(.66,.66,.64);}
 else{
  if(y<1.515-.05*smoothstep(.0,.07,z)*(1.-smoothstep(.0,.1,x)))c=vec3(.79,.79,.77);
  if(y>1.0&&y<1.47&&x<.012&&z>.0)c=vec3(.7,.7,.68);
  if(y>1.0&&y<1.47&&abs(x-.014)<.0015&&z>.0)c=vec3(.45);
  if(y<1.0){c=vec3(.035,.075,.15)*(.85+.3*grano);if(abs(x-.012)<.002&&y>.82&&z>.0)c*=1.8;}
  if(y>.975&&y<1.01){c=vec3(.03,.018,.01);if(x<.03&&z>.0)c=vec3(.5,.45,.3);}
  float linea=1.72-.11*smoothstep(.02,-.06,z);
  if(y>linea&&(y>1.74||z<.06))c=vec3(.03,.018,.01)*(.6+grano);
  if(y>1.665&&y<1.678&&x>.015&&x<.055&&z>.08)c=vec3(.03,.018,.01);
  if(y>1.645&&y<1.658&&x>.022&&x<.043&&z>.08)c=vec3(.02,.015,.012);
 }
 if(y<.115)c=vec3(.75,.75,.73);if(y<.028)c=vec3(.12);if(y<.115&&y>.075&&x>.12&&z>.01&&z<.08)c=vec3(.1);
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>',`
 float roughnessFactor=roughness;
 bool cuero=vR.y<.115||(vR.y>.975&&vR.y<1.01),carne=vM>.5?vR.y<=1.0:(vR.y>1.47&&vR.y<1.73);
 roughnessFactor=cuero?.45:carne?.56:vR.y<1.0?.88:.93;`).replace('#include <normal_fragment_maps>',`
 {float fino=clamp(1.-length(fwidth(vR))*500.,0.,1.);
  bool desnudo=vM>.5?vR.y<=1.0:(vR.y>1.47&&vR.y<1.73);
  float hb=desnudo?sin(vR.x*900.)*sin(vR.y*1100.+vR.z*700.)*.00004*fino
   :sin(vR.x*1500.)*sin(vR.y*1500.+vR.z*900.)*.00012*fino
   +.0022*sin(vR.y*150.+sin(vR.x*60.)*2.)*(exp(-pow((vR.y-1.17)*14.,2.))+exp(-pow((vR.y-.5)*12.,2.)));
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
  normal=normalize(abs(det)*normal-sign(det)*(dFdx(hb)*r1+dFdy(hb)*r2));}`)};
/* esqueleto: articulaciones en la postura original */
const M=q=>new V(...q),R0=[[0,.95,0],[0,1.08,0],[0,1.25,0],[0,1.5,-.01],[0,1.585,0],
 [.19,1.43,-.03],[.36,1.17,-.04],[.48,.95,0],[-.19,1.43,-.03],[-.36,1.17,-.04],[-.48,.95,0],
 [.1,.92,0],[.14,.5,0],[.16,.09,-.03],[-.1,.92,0],[-.14,.5,0],[-.16,.09,-.03]].map(M),PADRE=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
let hueso=R0.map((p,i)=>{const b=new T.Bone();b.position.copy(p);if(PADRE[i]>=0)b.position.sub(R0[PADRE[i]]);return b});PADRE.forEach((p,i)=>p>=0&&hueso[p].add(hueso[i]));
const malla=new T.SkinnedMesh(geo,mat);malla.add(hueso[0]);scene.add(malla);malla.updateMatrixWorld(true);malla.bind(new T.Skeleton(hueso));malla.castShadow=true;malla.frustumCulled=false;malla.visible=false;
const W=R0.map(()=>new Q());
const base=(d,p)=>{const a=d.clone().normalize(),b=p.clone().addScaledVector(a,-p.dot(a)).normalize();return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,b,new V().crossVectors(a,b)))};
const gira=(i,q)=>{W[i].copy(q);hueso[i].quaternion.copy(PADRE[i]<0?q:W[PADRE[i]].clone().invert().multiply(q))};
const lugar=(i,desde,org)=>R0[i].clone().sub(R0[desde]).applyQuaternion(W[desde]).add(org);
/* cinemática inversa de dos huesos: hombro-codo-mano o cadera-rodilla-tobillo */
function ik(a,b,c,raiz,meta,polo,poloRep){const l1=R0[a].distanceTo(R0[b]),l2=R0[b].distanceTo(R0[c]),d=meta.clone().sub(raiz),L=Math.max(.05,Math.min(d.length(),l1+l2-.002));d.normalize();
 const u=(l1*l1+L*L-l2*l2)/(2*l1*L),h=Math.sqrt(Math.max(0,1-u*u)),p=polo.clone().addScaledVector(d,-polo.dot(d)).normalize();
 const codo=raiz.clone().addScaledVector(d,u*l1).addScaledVector(p,h*l1),fin=raiz.clone().addScaledVector(d,L);
 for(const[i,j,o,f]of[[a,b,raiz,codo],[b,c,codo,fin]])gira(i,base(f.clone().sub(o),p).multiply(base(R0[j].clone().sub(R0[i]),poloRep).invert()));
 return fin}
/* postura completa a partir de objetivos en coordenadas del mundo */
function postura(P){const yq=new Q().setFromAxisAngle(new V(0,1,0),P.yaw),eu=(x,y,z)=>yq.clone().multiply(new Q().setFromEuler(new T.Euler(x,y,z,'YXZ')));
 hueso[0].position.copy(P.cad);gira(0,eu(P.incl*.35,P.tors,P.lado));gira(1,eu(P.incl*.75,-P.tors*.3,0));gira(2,eu(P.incl,-P.tors*1.3,-P.lado));
 const mi=P.mira||0,gx=P.gx||0,gz=P.gz||0;gira(3,eu(P.incl*.4,-P.tors*.4+mi*.4,0));gira(4,eu(P.incl*.1,mi,0));
 /* fuerzas: se reparten por la columna; la cabeza se estabiliza */
 [P.gp||0,.6,1,.8,.55].forEach((k,i)=>{if(k)gira(i,eu(gz*k,0,gx*k).multiply(yq.clone().invert()).multiply(W[i].clone()))});
 const p1=lugar(1,0,P.cad),p2=lugar(2,1,p1),fr=new V(0,0,1).applyQuaternion(yq),lat=new V(1,0,0).applyQuaternion(yq);
 [[5,6,7,1,0],[8,9,10,-1,1]].forEach(([a,b,c,s,k_])=>{const h=lugar(a,2,p2),polo=fr.clone().multiplyScalar(-1).addScaledVector(lat,s*(P.vol?.4:.22)).add(new V(0,-1.3*(P.vol||0),0));
  ik(a,b,c,h,P.manos[k_],polo,new V(0,0,-1));
  const gq=P.giro?new Q().setFromAxisAngle(P.eje,P.giro[k_]):new Q();
  const agarre=base(new V(-s*.14,.34,.93).applyQuaternion(yq).applyQuaternion(gq),lat.clone().multiplyScalar(-s).applyQuaternion(gq)).multiply(base(R0[c].clone().sub(R0[b]),new V(-s,0,0)).invert());
  gira(c,W[b].clone().slerp(agarre,Math.max(0,Math.min(1,P.vol||0))))});
 [[11,12,13,1,0],[14,15,16,-1,1]].forEach(([a,b,c,s,k_])=>{const h=lugar(a,0,P.cad);ik(a,b,c,h,P.pies[k_],fr.clone().addScaledVector(lat,s*.12),new V(0,0,1));gira(c,eu(P.punta[k_],0,0))})}
/* ---- estado ---- */
let jy=0,vj=0,ag=0,agachado=false,sprint=false,pie=[],modoP='coche',py=0,px=0,pz=0,ang=0,vel=0,fase=0,reloj=0,sec=null,nueva=true,joy=[0,0],boton2=false,antesPad=false,puertaAntes=false,inerL=0,lad=0,inc=0;
const tec={},camA=new V(),html=document.documentElement;
const coch=(x_,y,z_)=>{const c=window.carroc;return c.localToWorld(new V(x_,y,z_))};
const suelo=(x_,y,z_)=>{const p=coch(x_,0,z_);p.y=y;return p};
const volante=()=>OJO.clone().add(new V(0,-.24,.42));
/* conductor sentado: manos sobre el aro; al pasar el umbral sueltan y recolocan, de una en una */
const off=[0,0],cambio=[null,null],F={gx:0,vx:0,gz:0,vz:0,al:0,v:0,th:null,w:0,pedal:0,gas:0,lp:0,lv:0,ip:0,iv:0};
const muelle=(o,p,vp,meta,dt,k=70,c=13)=>{o[vp]+=((meta-o[p])*k-o[vp]*c)*dt;o[p]+=o[vp]*dt};
function fisica(dt){if(!(dt>0))return;if(F.th===null){F.th=th;F.v=v}
 const w=Math.atan2(Math.sin(th-F.th),Math.cos(th-F.th))/dt,a=(v-F.v)/dt,k=1-Math.exp(-8*dt);F.th=th;F.v=v;F.w+=(w-F.w)*k;F.al+=(Math.max(-15,Math.min(15,a))-F.al)*k;
 const h=Math.min(dt,.033);muelle(F,'gx','vx',Math.max(-.15,Math.min(.15,v*F.w*.011)),h);muelle(F,'gz','vz',Math.max(-.11,Math.min(.17,-F.al*.016)),h);
 const freno=F.al*Math.sign(v||1)<-2.5;F.pedal+=((freno?1:0)-F.pedal)*k;F.gas+=((!freno&&F.al*Math.sign(v||1)>.3?1:0)-F.gas)*k}
function sentado(dt=0){const c=volante(),W_=window.VOL||{c,e:new V(0,-.27,.963),r:.17,o:0},e=W_.e;
 const phi=Math.max(-7,Math.min(7,-d*CAR.relacion)),u=new V(0,1,0).addScaledVector(e,-e.y).normalize(),giro_=[0,0],manos=[],ejeM=e.clone().applyQuaternion(window.carroc.getWorldQuaternion(new Q()));
 [0,1].forEach(i=>{const s_=i?-1:1;let c_=cambio[i],lev=0;
  if(!c_&&!cambio[1-i]&&Math.abs(phi+off[i])>1.7)c_=cambio[i]={de:off[i],a:off[i]-Math.sign(phi+off[i])*2,t:0};
  if(!phi&&!c_&&off[i])c_=cambio[i]={de:off[i],a:0,t:0};
  if(c_){c_.t=Math.min(1,c_.t+dt/.2);off[i]=c_.de+(c_.a-c_.de)*suave(c_.t);lev=Math.sin(Math.PI*c_.t);if(c_.t>=1)cambio[i]=null}
  const th_=giro_[i]=phi+off[i],q=new Q().setFromAxisAngle(e,th_);
  const p=new V(s_*Math.cos(.14),0,0).addScaledVector(u,Math.sin(.14)).multiplyScalar(W_.r+lev*.03).addScaledVector(e,-W_.o-lev*.06).applyQuaternion(q).add(W_.c);
  p.add(new V(s_*.022,-.01,-.085).applyQuaternion(q));manos[i]=coch(p.x,p.y,p.z)});
 const cy=c.y-.42,cz=c.z-.37,suelo_=Math.max(.14,cy-.14);
 return{cad:coch(c.x,cy,cz),yaw:th,incl:-.3,tors:0,lado:0,vol:1,manos,giro:giro_,eje:ejeM,gx:F.gx,gz:F.gz,mira:Math.max(-.55,Math.min(.55,F.w*.35+phi*.06)),
  pies:[coch(c.x+.14,suelo_,cz+.68),coch(c.x-.13+.09*F.pedal,suelo_,cz+.7+.035*Math.max(F.pedal,F.gas))],punta:[-.3,-.3+.14*Math.max(F.pedal,F.gas)]}}
function dePie(x_,z_,yaw){const f=new V(Math.sin(yaw),0,Math.cos(yaw)),l=new V(f.z,0,-f.x),p=new V(x_,0,z_),en=(s,y,a)=>p.clone().addScaledVector(l,s).addScaledVector(f,a).setY(y);
 return{cad:en(0,.944,0),yaw,incl:.03,tors:0,lado:0,vol:0,manos:[en(.27,.93,.03),en(-.27,.93,.03)],pies:[en(.12,.09,-.02),en(-.12,.09,-.02)],punta:[0,0]}}
const KA=[-.5,-.55,-.05,.56,.5],KH=[.16,.46,.4,.24,.09],KP=[.6,.9,.45,0,-.1];
const curva=(K,t)=>{const x=t*4,i=Math.min(3,x|0),u=x-i,p=K[Math.max(0,i-1)],q=K[i],w=K[i+1],z=K[Math.min(4,i+2)];return q+.5*u*(w-p+u*(2*p-5*q+4*w-z+u*(3*(q-w)+z-p)))};
/* ciclo de marcha: apoyo sin patinar, vuelo al correr, brazos en contrafase */
function andando(x_,z_,yaw,v_,dt){const P=dePie(x_,z_,yaw),r=Math.max(0,Math.min(1,(v_-1.8)/2.2)),ciclo=1.08-.4*r,apoyo=.6-.36*r,a=Math.min(1,v_/1.2);
 if(v_<.05){reloj+=dt;const p_=Math.sin(reloj*.45),b_=Math.sin(reloj*1.7),l_=new V(Math.cos(yaw),0,-Math.sin(yaw));
  P.cad.addScaledVector(l_,p_*.028);P.cad.y+=b_*.004-.008;P.lado=p_*.035;P.incl+=b_*.012;P.mira=Math.sin(reloj*.31)*Math.sin(reloj*.13)*.7;
  P.manos.forEach((m,i)=>{m.addScaledVector(l_,p_*.025);m.y+=.012+b_*.006});return P}
 fase=(fase+dt/ciclo)%1;const zan=v_*ciclo*apoyo,f=new V(Math.sin(yaw),0,Math.cos(yaw)),l=new V(f.z,0,-f.x);
 P.cad.y=.944-.035*a-.03*r+(1-r)*.022*Math.cos(fase*12.566)-r*.035*Math.cos((fase-apoyo/2)*12.566);
 [0,1].forEach(i=>{const s=i?-1:1,u=(fase+i*.5)%1;let adel,alto=.09,punta;
  if(u<apoyo){const t=u/apoyo;adel=zan*(.5-t);punta=t<.15?-.25*(1-t/.15):t>.7?(t-.7)/.3*.55:0;alto+=t>.7?(t-.7)/.3*.07:0}
  else{const t=(u-apoyo)/(1-apoyo),e=t*t*(3-2*t);adel=zan*(e-.5);alto+=Math.sin(Math.PI*Math.min(1,t*(1+.3*r)))*(.11+.32*r)*a+(1-t)*.07;punta=.55*(1-t)-.25*t;
   /* carrera: el talón sube hacia el glúteo, la rodilla avanza y el pie baja a apoyar */
   adel+=(curva(KA,t)*zan-adel)*r;alto+=(curva(KH,t)-alto)*r;punta+=(curva(KP,t)-punta)*r}
  adel-=.08*r;
  P.pies[i].copy(P.cad).addScaledVector(l,s*(.1-.03*r)).addScaledVector(f,adel+r*.05).setY(alto);P.punta[i]=punta});
 /* brazos: ángulos de hombro y codo; al correr el codo va a unos 90° y sale hacia atrás */
 const inc_=.04+.2*r,f_=(ang_,l)=>new V().addScaledVector(f,Math.sin(ang_)*l).setY(-Math.cos(ang_)*l);
 [0,1].forEach(i=>{const s=i?-1:1,o=-Math.cos((fase+i*.5-.03)*6.283),u_=(o+1)/2;
  const hombro=(o*.38*(1-r)+(-.95+1.45*u_)*r)*a,codo=((.18+.35*u_)*(1-r)+(1.4+.35*u_)*r)*a+.12*(1-a);
  P.manos[i].copy(P.cad).addScaledVector(l,s*(.25-.06*u_*r)).addScaledVector(f,Math.sin(inc_)*.42);P.manos[i].y+=.47;
  P.manos[i].add(f_(hombro,.31)).add(f_(hombro+codo,.25))});
 P.incl=.04+.2*r;P.tors=Math.cos(fase*6.283)*(.07+.09*r)*a;P.lado=Math.sin(fase*6.283)*.035*(1-r)*a;return P}
const suave=t=>t*t*(3-2*t);
function loco(x_,z_,yaw,v_,dt){if(v_>=.5)return andando(x_,z_,yaw,v_,dt);const A=andando(x_,z_,yaw,0,dt);if(v_<.02)return A;
 const B_=andando(x_,z_,yaw,Math.max(v_,.06),dt),P=mezcla(A,B_,v_/.5);P.mira=A.mira*(1-v_/.5);return P}
function mezcla(A,B_,t){const e=suave(t),l=(a,b)=>a.clone().lerp(b,e),m=(a,b)=>a+(b-a)*e,giro_=Math.atan2(Math.sin(B_.yaw-A.yaw),Math.cos(B_.yaw-A.yaw));
 const P={cad:l(A.cad,B_.cad),yaw:A.yaw+giro_*e,incl:m(A.incl,B_.incl),tors:m(A.tors,B_.tors),lado:m(A.lado,B_.lado),vol:m(A.vol,B_.vol),manos:[0,1].map(i=>l(A.manos[i],B_.manos[i])),pies:[0,1].map(i=>l(A.pies[i],B_.pies[i])),punta:[0,1].map(i=>m(A.punta[i],B_.punta[i]))};
 for(const i of[0,1])if(A.pies[i].distanceTo(B_.pies[i])>.25)P.pies[i].y+=Math.sin(Math.PI*e)*.2;return P}
/* puntos clave de la puerta del conductor (lado +x del coche) */
function claves(){const c=volante(),z_=c.z-.5,S=sentado();
 const girado=(()=>{const P=dePie(0,0,th+Math.PI/2);P.cad=coch(c.x+.32,c.y-.32,c.z-.4);P.incl=.28;P.pies=[suelo(1.2,.09,c.z-.52),suelo(1.22,.09,c.z-.25)];P.manos=[coch(.78,c.y,z_-.1),coch(.62,c.y-.05,c.z-.1)];return P})();
 const alz=(()=>{const p=suelo(1.28,0,z_),P=dePie(p.x,p.z,th+Math.PI/2);P.cad.y=.8;P.incl=.45;return P})();
 const q=suelo(1.55,0,z_-.12),fuera=dePie(q.x,q.z,th+.2);
 const cierra=dePie(q.x,q.z,th-.25);cierra.manos[1]=suelo(1.55,.9,z_+.35);
 const tir=dePie(q.x,q.z,th-.25);tir.cad.y=.88;tir.incl=.32;tir.manos[1]=suelo(1.03,.93,z_+.05);
 const man={...S,vol:.3,giro:null,manos:[coch(c.x+.4,c.y-.08,c.z-.12),S.manos[1]]};
 return{S,man,girado,alz,fuera,cierra,tir,q}}
function puerta(abrir){if(abrir){puertaAntes=libre_;libre_=true;if(!piezasAb)piezasAb=cortaPaneles()}const q=piezasAb.find(p=>p.s===1);
 q.meta=abrir?1:0;if(abrir)q.tope=libreHasta(q);else setTimeout(()=>{libre_=puertaAntes},2200);return q}
function secuencia(pasos,fin){sec={pasos,i:0,t:0,de:pasos[0][0],fin}}
function salir(){if(Math.abs(v)>.6)return aviso('Detén el coche para bajar');if((window.prof||0)<-.05)return aviso('No se puede bajar en el subterráneo');
 const K=claves();if(cruce(x,z,K.q.x+(K.q.x-x)*.25,K.q.z+(K.q.z-z)*.25,.9)<1)return aviso('No hay sitio para bajar aquí');
 if(puerta(true).tope<.6){puerta(false);return aviso('No hay espacio para abrir la puerta')}
 v=0;for(const i in k)k[i]=0;window.apie=true;interior=false;modo=0;giro=0;nueva=true;modoP='sec';html.classList.add('apie');
 secuencia([[K.S,0],[K.man,.45],[K.man,.4],[K.girado,.85],[K.alz,.55],[K.fuera,.75],[K.tir,.45],[K.cierra,.4,()=>puerta(false)],[dePie(K.q.x,K.q.z,th),.9]],()=>{modoP='pie';px=K.q.x;pz=K.q.z;ang=th;vel=0})}
function entrar(){const K=claves();if(Math.hypot(px-K.q.x,pz-K.q.z)>2.6)return aviso('Acércate a la puerta del conductor');
 const desde=dePie(px,pz,ang),mira=Math.atan2(K.q.x-px,K.q.z-pz),dist=Math.hypot(px-K.q.x,pz-K.q.z);modoP='sec';vel=0;
 secuencia([[desde,0],[dePie(px,pz,mira),.25],[dePie(K.q.x,K.q.z,mira),.15+dist/1.5,null,true],[K.tir,.45],[K.cierra,.45,()=>puerta(true)],[K.fuera,1.1],[K.alz,.7],[K.girado,.6],[K.S,.8],[K.man,.45],[K.S,.45,()=>puerta(false)],[K.S,.5]],
  ()=>{modoP='coche';window.apie=false;giro=0;first=true;html.classList.remove('apie');for(const i in tec)tec[i]=0})}
const alternar=()=>{if(!window.carroc||modoP=='sec')return;modoP=='coche'?salir():entrar()};
/* ---- controles propios a pie: los del coche quedan desactivados ---- */
const tecla=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const n_=e.key.toLowerCase(),baja=e.type=='keydown';
 if(n_=='f'&&window.apie||n_=='b'){if(baja&&!e.repeat)alternar();e.preventDefault();e.stopImmediatePropagation();return}
 if(!window.apie)return;tec[e.code]=baja?1:0;e.preventDefault();e.stopImmediatePropagation()};
addEventListener('keydown',tecla,true);addEventListener('keyup',tecla,true);addEventListener('blur',()=>{for(const i in tec)tec[i]=0});
const boton=document.createElement('button');boton.style.cssText='position:fixed;right:12px;top:52%;z-index:9;background:#111418e0;border-color:var(--luz)';boton.id='bajar';boton.onclick=()=>{boton.blur();alternar()};
const st_=document.createElement('div');st_.id='joy';st_.innerHTML='<i></i>';const cr=document.createElement('button');cr.id='correr';cr.textContent='Correr';document.body.append(boton,st_,cr);
const mueve=e=>{const r=st_.getBoundingClientRect();let a=(e.clientX-r.left-r.width/2)/45,b=(e.clientY-r.top-r.height/2)/45;const m=Math.max(1,Math.hypot(a,b));joy=[a/m,b/m];st_.firstChild.style.transform=`translate(${joy[0]*40}px,${joy[1]*40}px)`};
st_.onpointerdown=e=>{e.stopPropagation();st_.setPointerCapture(e.pointerId);mueve(e)};st_.onpointermove=e=>{if(st_.hasPointerCapture(e.pointerId))mueve(e)};
st_.onpointerup=st_.onpointercancel=()=>{joy=[0,0];st_.firstChild.style.transform=''};
cr.onpointerdown=e=>{e.preventDefault();boton2=true};cr.onpointerup=cr.onpointercancel=cr.onpointerleave=()=>boton2=false;
const libreA=(bx,bz)=>{const l=Math.hypot(bx-px,bz-pz);if(l<1e-4)return true;const m=(l+.3)/l;return cruce(px,pz,px+(bx-px)*m,pz+(bz-pz)*m,.9)>=1};
/* ONLINE: la postura viaja relativa al coche de cada jugador (conduciendo, entrando, saliendo o a pie) */
let ult=null;const otros=new Map(),matR=mat.clone();matR.onBeforeCompile=s=>{mat.onBeforeCompile(s);s.uniforms.uFP={value:0};s.uniforms.uAg={value:0}};
window.poseRed=()=>{if(!ult||!window.carroc)return null;const P=ult,c=window.carroc,l=p=>c.worldToLocal(p.clone()).toArray();
 return[...l(P.cad),P.yaw-th,P.incl,P.tors,P.lado,P.vol,...l(P.manos[0]),...l(P.manos[1]),...l(P.pies[0]),...l(P.pies[1]),...P.punta,P.mira||0].map(n=>Math.round(n*1000)/1000)};
function figura(){const h=R0.map((p,i)=>{const b=new T.Bone();b.position.copy(p);if(PADRE[i]>=0)b.position.sub(R0[PADRE[i]]);return b});PADRE.forEach((p,i)=>p>=0&&h[p].add(h[i]));
 const m=new T.SkinnedMesh(geo,matR);m.add(h[0]);scene.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton(h));m.frustumCulled=false;return{m,h,v:null}}
function remotos(dt){const J=window.peers;if(!J)return;const k=1-Math.exp(-14*dt),mio=hueso;
 for(const[id,o]of otros)if(!J.get(id)?.pe){scene.remove(o.m);o.m.skeleton.dispose();otros.delete(id)}
 for(const[id,p]of J){if(!p.pe||!p.mesh)continue;let o=otros.get(id);if(!o)otros.set(id,o=figura());
  o.v=o.v?o.v.map((a,i)=>a+(i==3?Math.atan2(Math.sin(p.pe[i]-a),Math.cos(p.pe[i]-a)):p.pe[i]-a)*k):p.pe.slice();
  o.m.visible=p.mesh.visible;p.mesh.updateMatrixWorld(true);const a=o.v,w=i=>p.mesh.localToWorld(new V(a[i],a[i+1],a[i+2]));
  hueso=o.h;postura({cad:w(0),yaw:a[3]+p.mesh.rotation.y,incl:a[4],tors:a[5],lado:a[6],vol:a[7],manos:[w(8),w(11)],pies:[w(14),w(17)],punta:[a[20],a[21]],mira:a[22]})}
 hueso=mio}
/* se llama cada fotograma desde el bucle del juego */
window.persona=(dt,w)=>{if(!window.carroc)return;window.carroc.updateWorldMatrix(true,false);
 const pad=[...(navigator.getGamepads?.()||[])].find(Boolean),pb=!!pad?.buttons[window.apie?3:1]?.pressed;if(pb&&!antesPad&&document.hasFocus())alternar();antesPad=pb;
 /* mando a pie: □ saltar · ○ agacharse · R3 correr */
 const B=i=>!!pad?.buttons[i]?.pressed,ah=[B(2)||!!tec.Space,B(1)||!!tec.KeyC,B(11)],pulsa=ah.map((v_,i)=>v_&&!pie[i]);pie=ah;
 if(modoP=='pie'&&window.apie){if(pulsa[0]&&jy===0){vj=4.3;agachado=false}if(pulsa[1]&&jy===0)agachado=!agachado;if(pulsa[2]){sprint=!sprint;agachado=false}}else{agachado=sprint=false;jy=vj=0}
 if(vj||jy){vj-=13*dt;jy+=vj*dt;if(jy<=0)jy=vj=0}ag+=((agachado?1:0)-ag)*(1-Math.exp(-12*dt));
 malla.visible=true;remotos(dt);uFP.value=interior&&modoP=='coche'?1:0;uAg.value+=((modoP=='coche'?1:0)-uAg.value)*(1-Math.exp(-8*dt));
 if(window.apie)interior=false;
 boton.hidden=modoP=='sec'||(modoP=='coche'?Math.abs(v)>.6:Math.hypot(px-x,pz-z)>4);let tx=modoP=='coche'?'Bajar del coche':'Subir al coche';if(!html.classList.contains('movil'))tx+=modoP=='coche'?' (B)':' (F)';if(boton.textContent!==tx)boton.textContent=tx;
 st_.style.display=cr.style.display=modoP=='pie'?'':'none';
 fisica(dt);if(modoP=='coche')return postura(ult=sentado(dt));
 let P;
 if(modoP=='sec'){const paso=sec.pasos[sec.i+1];
  if(sec.t===0&&paso[2])paso[2]();sec.t+=dt*2.1/paso[1];const t=Math.min(1,sec.t),A=sec.de;
  if(paso[3]){const c_=A.cad.clone().lerp(paso[0].cad,t);P=andando(c_.x,c_.z,paso[0].yaw,A.cad.distanceTo(paso[0].cad)*2.1/paso[1],dt)}else P=mezcla(A,paso[0],t);
  px=P.cad.x;pz=P.cad.z;ang=P.yaw;
  if(t>=1){sec.de=paso[0];sec.i++;sec.t=0;if(sec.i>=sec.pasos.length-1){const f=sec.fin;sec=null;f()}}}
 else{let mx=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0)+joy[0],my=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0)-joy[1];
  if(pad){const z0=q=>Math.abs(q)>.18?q:0;mx+=z0(pad.axes[0]);my-=z0(pad.axes[1]);giro-=z0(pad.axes[2])*2.5*dt}
  const m_=Math.min(1,Math.hypot(mx,my)),corre=!agachado&&(tec.ShiftLeft||tec.ShiftRight||boton2||sprint),meta=m_*(agachado?.8:corre?4.6:tec.KeyQ?2.9:1.5);if(m_<.1)sprint=false;
  const velA=vel;vel+=(meta-vel)*(1-Math.exp(-(meta>vel?3:6)*dt));const acel=(vel-velA)/Math.max(dt,.001),pyA=py;
  if(m_>.1){const rumbo=camA.lengthSq()?Math.atan2(px-camA.x,pz-camA.z):ang,quiere=rumbo+Math.atan2(-mx,my),dif=Math.atan2(Math.sin(quiere-ang),Math.cos(quiere-ang));ang+=dif*(1-Math.exp(-(9-vel)*dt));inerL=Math.max(-.16,Math.min(.16,-dif*vel*.05))}else inerL=0;
  let nx=px+Math.sin(ang)*vel*dt,nz=pz+Math.cos(ang)*vel*dt;
  const I=window.inter,h_=I?.alt(nx,nz,py);if(h_!==undefined){if(h_===null){nx=px;nz=pz;vel=0}else py=h_}
  else if(!libreA(nx,nz)){if(libreA(nx,pz))nz=pz;else if(libreA(px,nz))nx=px;else{nx=px;nz=pz;vel=0}}
  const dx=nx-x,dz=nz-z,lx=dx*Math.cos(th)-dz*Math.sin(th),lz=dx*Math.sin(th)+dz*Math.cos(th);
  if(Math.abs(lx)<1.2&&Math.abs(lz)<2.55){nx=px;nz=pz;const fx=Math.sin(ang)*vel*dt,fz=Math.cos(ang)*vel*dt;
   for(const[a,b]of[[fx,0],[0,fz]]){const X_=px+a-x,Z_=pz+b-z;if(Math.abs(X_*Math.cos(th)-Z_*Math.sin(th))>=1.2||Math.abs(X_*Math.sin(th)+Z_*Math.cos(th))>=2.55){nx=px+a;nz=pz+b;break}}}
  px=nx;pz=nz;if(I){const m_2=I.arrastre(px,pz,py,dt),h2=m_2?I.alt(px+m_2[0],pz+m_2[1],py):null;if(typeof h2=='number'){px+=m_2[0];pz+=m_2[1];py=h2}}P=loco(px,pz,ang,vel,dt);P.cad.y+=py+jy-.36*ag;for(const v_ of P.manos)v_.y+=py+jy-.24*ag;for(const v_ of P.pies)v_.y+=py+jy+Math.min(.18,jy*.5);P.incl+=.42*ag;
  /* mirada: cabeza hacia la cámara antes que el cuerpo */
  if(camA.lengthSq()){const cy_=Math.atan2(px-camA.x,pz-camA.z),df=Math.atan2(Math.sin(cy_-ang),Math.cos(cy_-ang));F.mp??=0;F.mp+=((Math.abs(df)<2.3?Math.max(-1,Math.min(1,df)):0)-F.mp)*(1-Math.exp(-7*dt));P.mira=(P.mira||0)*(vel<.1?.5:0)+F.mp}
  /* peso: muelle amortiguado para giros, frenazos y pendientes */
  const pend=vel>.3?Math.max(-.6,Math.min(.6,(py-pyA)/(vel*Math.max(dt,.001)))):0,h=Math.min(dt,.033);
  muelle(F,'lp','lv',Math.max(-.17,Math.min(.17,inerL)),h,60,11);muelle(F,'ip','iv',Math.max(-.14,Math.min(.12,acel*.028))+pend*.2,h,55,10);
  P.gx=F.lp;P.gz=F.ip;P.gp=.35}
 postura(ult=P);
 /* cámara orbital: se arrastra con el ratón o el dedo y no atraviesa paredes */
 const a=th+giro,R_=(modoP=='sec'?4.2:3.4)*zoom,cx=px-Math.sin(a)*R_*(modoP=='sec'?.35:1)+(modoP=='sec'?Math.cos(th)*R_*.9:0),cz=pz-Math.cos(a)*R_*(modoP=='sec'?.35:1)-(modoP=='sec'?Math.sin(th)*R_*.9:0),t_=cruce(px,pz,cx,cz,2),q=t_<1?Math.max(.25,t_-.1):1;
 const obj=new V(px+(cx-px)*q,py+1.55+elev*2.2,pz+(cz-pz)*q);
 if(py<-.05){obj.set(px-Math.sin(a)*2.4,py+2.15+Math.max(0,Math.min(.9,elev)),pz-Math.cos(a)*2.4);const lz=window.inter.local(px,pz)[1];window.inter.encaja(obj,py>-5.9&&lz>-6?4.4:py<-12&&lz<-30?3.8:15.5)}if(nueva){camA.copy(camera.position);nueva=false}camA.lerp(obj,1-Math.exp(-(modoP=='sec'?3:8)*dt));
 camera.position.copy(camA);camera.lookAt(px,py+1.15+jy*.5-.3*ag,pz)};
})().catch(e=>console.warn('personaje',e));
