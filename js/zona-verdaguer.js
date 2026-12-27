/* Carrer Jacint Verdaguer x Bisbe Massanet. Ejes locales: x = a lo largo de la calle, l = hacia la acera ancha (SE) */
{const g=new T.Group(),A=Math.atan2(.657,.754);g.position.set(-74,0,439);g.rotation.y=A;scene.add(g);
const W=(d,l)=>[-74+.754*d-.657*l,439-.657*d-.754*l];
const M=(color,o)=>std(Object.assign({color,roughness:.9,envMapIntensity:.3},o));
const lienzoT=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=8;return t};
const grano=(x,w,h,n)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?'#ffffff14':'#00000018';x.fillRect(Math.random()*w,Math.random()*h,2,2)}};
const malla=(geo,m,d,y,l,ry)=>{const o=new T.Mesh(geo,m);o.position.set(d,y,-l);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;g.add(o);return o};
const caja=(w,h,f,m,d,y,l,ry)=>malla(new T.BoxGeometry(w,h,f),m,d,y,l,ry);
const piso=(largo,ancho,m,d,l,y)=>{const o=malla(new T.PlaneGeometry(largo,ancho).rotateX(-Math.PI/2),m,d,y,l);o.castShadow=false;return o};
const pintura=c=>M(c,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});
const blanco=pintura(0xe8e8e2),azul=pintura(0x3567a8);
const losa=(L)=>M(0xffffff,{map:lienzoT(256,256,(x,w,h)=>{x.fillStyle='#aaa59d';x.fillRect(0,0,w,h);grano(x,w,h,2500);x.strokeStyle='#77736d';x.lineWidth=2;for(let i=0;i<=256;i+=64){x.strokeRect(i,-2,0,260);x.strokeRect(-2,i,260,0)}},L/1.6,5),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
for(const[a,b]of[[-68,-7],[7,56]]){const L=b-a,c=(a+b)/2;
 piso(L,8,losa(L),c,8.8,.05);                                   /* paseo SE */
 for(const l of[4.65,-4.65])caja(L,.14,.3,M(0xb9b6ae),c,.07,l);  /* bordillos */
 for(const l of[.14,-.14])piso(L,.1,blanco,c,l,.06);             /* doble continua */
 for(const l of[2.55,-2.55]){piso(L,.1,azul,c,l,.06);for(let d=a+2;d<b;d+=5)piso(.1,1.9,azul,d,l+Math.sign(l)*.95,.06)}}
for(const d of[-9,9])for(let l=-4;l<=4;l+=1)piso(3,.5,blanco,d,l,.065); /* pasos de peatones */
const flecha=new T.Shape([[-2,-.09],[.6,-.09],[.6,-.45],[2,0],[.6,.45],[.6,.09],[-2,.09]].map(p=>new T.Vector2(...p)));
for(const[d,l,r]of[[-20,1.35,0],[-44,1.35,0],[20,-1.35,Math.PI],[44,-1.35,Math.PI]])malla(new T.ShapeGeometry(flecha).rotateX(-Math.PI/2),blanco,d,.065,l,r);
/* farolas de doble brazo */
const acero=M(0x9aa0a4,{metalness:.7,roughness:.4}),luz=M(0xf4f1e6,{emissive:0x333020});
for(let d=-58;d<=50;d+=27){malla(new T.CylinderGeometry(.08,.15,9,10),acero,d,4.5,5.4);
 for(const s of[-1,1]){caja(.09,.09,1.5,acero,d,9.05,5.4+s*.7).rotation.x=s*.12;caja(.34,.14,.75,acero,d,9.15,5.4+s*1.6);caja(.26,.04,.55,luz,d,9.06,5.4+s*1.6)}
 pared(...W(d-.15,5.4),...W(d+.15,5.4),9)}
/* contenedores: orgánico/vidrio, papel, resto */
const goma=M(0x222325),gris=M(0x676b6e,{metalness:.3,roughness:.6});
[0x3f8f4a,0x7f9fc4,0xb9bcbd,0x8b8e90].forEach((c,i)=>{const d=-27+i*1.9,l=-5.9,t=M(c,{roughness:.6});
 caja(1.6,1.15,1.05,gris,d,.78,l);caja(1.7,.16,1.15,t,d,1.44,l);caja(1.5,.12,.9,t,d,1.56,l);caja(.5,.35,.02,M(0xf0f0ec),d,.9,l+.54);
 for(const x of[-.6,.6])for(const z of[-.4,.4])malla(new T.CylinderGeometry(.12,.12,.1,10).rotateX(Math.PI/2),goma,d+x,.14,l+z);
 pared(...W(d-.8,l+.55),...W(d+.8,l+.55),1.6)});
/* árboles con alcorque */
const hojas=M(0xffffff,{map:lienzoT(256,256,x=>{for(let i=0;i<700;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*118;x.fillStyle=`hsl(${82+Math.random()*30},45%,${20+Math.random()*25}%)`;x.beginPath();x.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,11,5,a*3,0,7);x.fill()}}),alphaTest:.5,side:T.DoubleSide}),corteza=M(0x6b5b4a);
for(let d=-62,n=0;d<=54;d+=9,n++){if(Math.abs(d)<12)continue;const l=6.8,e=.85+(n%3)*.12;
 piso(1.3,1.3,pintura(0x4a3a2b),d,l,.075);malla(new T.CylinderGeometry(.09,.15,3,8),corteza,d,1.5,l);
 for(let i=0;i<9;i++){const q=malla(new T.PlaneGeometry(2.4*e,2.4*e),hojas,d+Math.sin(i*2.4)*.7,3.4*e+(i%3)*.45,l+Math.cos(i*2.4)*.7,i*.7);q.rotation.x=(i%3-1)*.6}
 pared(...W(d-.15,l),...W(d+.15,l),3)}
/* bancos de madera */
const madera=M(0x8a5a32);
for(const d of[-48,-30,23,41]){for(let i=0;i<3;i++){caja(1.8,.05,.13,madera,d,.48,10.2+i*.16);caja(1.8,.13,.04,madera,d,.65+i*.17,10.68)}
 for(const x of[-.75,.75])caja(.07,.48,.55,goma,d+x,.24,10.4);pared(...W(d-.9,10.4),...W(d+.9,10.4),1)}
}
