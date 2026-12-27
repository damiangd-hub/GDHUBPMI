/* Avingudes (Alexandre Rosselló) x Aragó */
{const M=(color,o)=>std(Object.assign({color,roughness:.85,envMapIntensity:.3},o));
const tx=(f,rx,ry,w,h)=>{const c=document.createElement('canvas');c.width=w||256;c.height=h||256;f(c.getContext('2d'),c.width,c.height);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=8;return t};
const add=(geo,m,x,y,z,ry)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;scene.add(o);return o};
const caja=(w,h,d,m,x,y,z,ry)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,ry);
/* recorre las fachadas exteriores de un edificio */
const caras=(i,f)=>{const[alt,an]=P.e[i],r=an[0];let s=0;r.forEach((a,j)=>{const b=r[(j+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]});r.forEach((a,j)=>{const b=r[(j+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<3)return;const k=s<0?-1:1,nx=k*dz/L,nz=-k*dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ry=Math.atan2(nx,nz);f({alt,L,nx,nz,ry,p:(t,o)=>[mx+Math.cos(ry)*t+nx*o,mz-Math.sin(ry)*t+nz*o]})})};
const paño=(c,y0,y1,o,m)=>{const q=c.p(0,o);add(new T.PlaneGeometry(c.L,y1-y0),m,q[0],(y0+y1)/2,q[1],c.ry)};
const vidrio=M(0x26333a,{roughness:.15,metalness:.6}),gris=M(0xb9b8b2),verde=M(0x1f7a55),hormigon=M(0xc9c1b0),metal=M(0x3a3f43,{metalness:.6});
const rotulo=(txt,an,al,fondo,color)=>new T.MeshStandardMaterial({map:tx((g,w,h)=>{g.fillStyle=fondo;g.fillRect(0,0,w,h);g.fillStyle=color;g.font='700 64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2,w-30)},1,1,1024,128)});
/* gran almacén: paneles, nervios verticales, escaparates y marquesina verde */
caras(21,c=>{const n=Math.max(1,Math.round(c.L/3));
 paño(c,4.6,c.alt,.12,M(0xc4c3be,{map:tx((g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);g.strokeStyle='#aaa';g.lineWidth=3;for(let y=0;y<=h;y+=32)g.strokeRect(-2,y,w+4,32);g.strokeRect(0,0,w,h)},n,4)}));
 paño(c,0,3.6,.14,vidrio);
 for(let t=-c.L/2+1;t<c.L/2;t+=7){const q=c.p(t,.4);caja(1.1,c.alt-5,.55,gris,q[0],(c.alt+5)/2,q[1],c.ry);const s=c.p(t+.8,.35);caja(.25,c.alt-8,.3,metal,s[0],c.alt/2+2,s[1],c.ry)}
 let q=c.p(0,.8);caja(c.L,.25,1.6,hormigon,q[0],4,q[1],c.ry);q=c.p(0,1.62);caja(c.L,.45,.06,verde,q[0],3.95,q[1],c.ry);q=c.p(0,.3);caja(c.L+.4,.8,.6,gris,q[0],c.alt+.2,q[1],c.ry);
 if(c.L>30){q=c.p(0,.75);add(new T.PlaneGeometry(14,1.75),rotulo('GRANS MAGATZEMS',0,0,'#c4c3be','#14674a'),q[0],c.alt-2.5,q[1],c.ry)}});
/* edificio en esquina: piedra, ventanales, balcones, coronación calada y bajo comercial */
const fach=(n,p)=>M(0xffffff,{map:tx((g,w,h)=>{g.fillStyle='#b49c80';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle=i%2?'#0000001a':'#ffffff1a';g.fillRect(Math.random()*w,Math.random()*h,3,2)}g.fillStyle='#d9d2c4';g.fillRect(36,44,184,170);g.fillStyle='#34424a';g.fillRect(46,54,164,150);g.fillStyle='#d9d2c4';for(let x=85;x<200;x+=40)g.fillRect(x,54,6,150);g.fillStyle='#8d8a80';g.fillRect(46,54,164,34)},n,p)});
caras(394,c=>{const n=Math.max(1,Math.round(c.L/3.4)),pisos=Math.round((c.alt-4.2)/3);
 paño(c,4.2,c.alt,.13,fach(n,pisos));paño(c,0,3.2,.15,vidrio);let q=c.p(0,.2);caja(c.L,.9,.35,metal,q[0],3.7,q[1],c.ry);
 q=c.p(0,.4);add(new T.PlaneGeometry(Math.min(5,c.L-.5),.62),rotulo('HAMBURGUESERIA',0,0,'#222222','#f4c430'),q[0],3.7,q[1],c.ry);
 if(c.L>7)for(let y=4.2;y<c.alt-3;y+=3){q=c.p(0,.55);caja(3,.14,1,hormigon,q[0],y,q[1],c.ry);q=c.p(0,1.03);for(let t=-1.45;t<=1.5;t+=.29){const s=c.p(t,1.03);caja(.04,.95,.04,metal,s[0],y+.5,s[1])}caja(3,.06,.08,metal,q[0],y+1,q[1],c.ry)}
 for(let t=-c.L/2+.3;t<c.L/2;t+=.7){const s=c.p(t,.1);caja(.3,1.6,.2,hormigon,s[0],c.alt+.8,s[1],c.ry)}});
/* banco: zócalo de lamas y torre con retícula de ventanas */
caras(627,c=>{paño(c,4,c.alt,.12,hormigon);paño(c,0,3.6,.14,vidrio);for(let t=-c.L/2+.6;t<c.L/2;t+=1.3){const q=c.p(t,.4);caja(.35,c.alt-6,.55,hormigon,q[0],(c.alt+4)/2,q[1],c.ry)}let q=c.p(0,.7);caja(c.L,1.4,1.2,hormigon,q[0],4.4,q[1],c.ry)});
{const r=P.e[627][1][0],cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length,x=cx*.5+75*.5,z=cz*.5-324*.5,ry=Math.atan2(101-x,-308-z),m=n=>M(0xffffff,{map:tx((g,w,h)=>{g.fillStyle='#cfc8b8';g.fillRect(0,0,w,h);g.fillStyle='#2c3940';g.fillRect(50,50,156,160)},n,7)});
 add(new T.BoxGeometry(24,20,14),[m(7),m(7),hormigon,hormigon,m(12),m(12)],x,22.4,z,ry);caja(22,2,12,metal,x,33.4,z,ry);
 add(new T.PlaneGeometry(10,1.25),rotulo('BANCA',0,0,'#3a3f43','#ffffff'),x+Math.sin(ry)*6.1,33.4,z+Math.cos(ry)*6.1,ry)}
/* cuadrícula amarilla del cruce */
const am=M(0xe2b71e,{polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-14});
for(const g of[.785,-.785])for(let t=-6;t<=6;t+=2){const l=2*(7.5-Math.abs(t));caja(l,.01,.13,am,101+Math.sin(g)*t,.06,-308+Math.cos(g)*t,g)}
/* acera de Aragó: bicis públicas, quiosco, semáforos y jardinera triangular */
const u=[-.56,.83],v=[-.83,-.56],W=(d,o)=>[82+u[0]*d+v[0]*o,-282+u[1]*d+v[1]*o],ang=Math.atan2(-u[1],u[0]);
const neg=M(0x1c1d1f),colores=[M(0x49b8b0),M(0xd9508a)];
for(let i=0;i<14;i++){const d=3+i*1.3,[x,z]=W(d,6.6);add(new T.CylinderGeometry(.06,.06,.9,8),metal,x,.45,z);
 if(i%3==2)continue;const[bx,bz]=W(d,7.4),g=new T.Group();g.position.set(bx,0,bz);g.rotation.y=ang+1.571;scene.add(g);
 const pon=(geo,m,px,py,rz)=>{const o=new T.Mesh(geo,m);o.position.set(px,py,0);o.rotation.z=rz||0;g.add(o)};
 for(const s of[-.55,.55])pon(new T.TorusGeometry(.33,.035,6,18),neg,s,.36);const m=colores[i%4==1?1:0];
 pon(new T.BoxGeometry(.85,.07,.06),m,0,.55,.35);pon(new T.BoxGeometry(.5,.25,.1),m,-.5,.55);pon(new T.BoxGeometry(.05,.65,.05),m,.48,.7,.2);pon(new T.BoxGeometry(.25,.07,.14),neg,-.25,.9);pon(new T.BoxGeometry(.05,.05,.5),neg,.4,1.05)}
{const[x,z]=W(2,8.5);add(new T.CylinderGeometry(1.1,1.1,2.6,8),M(0x1f4a38),x,1.3,z);add(new T.ConeGeometry(1.8,.8,8),M(0x2d6650),x,3,z);add(new T.SphereGeometry(.18),metal,x,3.55,z);pared(x-1,z,x+1,z,2.6)}
for(const[x,z]of[W(0,6.3),[91,-314],[108,-297]]){add(new T.CylinderGeometry(.09,.11,3.6,8),M(0x2f4f3a),x,1.8,z);caja(.35,.95,.3,M(0xe0a81c),x,3.9,z);['#ff2a1a','#3a3000','#063'].forEach((c,i)=>add(new T.SphereGeometry(.1),new T.MeshBasicMaterial({color:c}),x,4.2-i*.3,z+.16));pared(x-.15,z,x+.15,z,4)}
{const sh=new T.Shape([[0,0],[9,2.2],[9,-2.2]].map(p=>new T.Vector2(...p)));add(new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:false}).rotateX(-Math.PI/2),M(0x6b3f2c),70,0,-297);
 for(let i=0;i<120;i++){const t=2+(i*.618%1)*6.6,s=((i*.377%1)-.5)*t*.4;add(new T.IcosahedronGeometry(.2+(i%5)*.05),M([0x4d7a33,0x6f9440,0x7b5aa6,0xc8702c][i%11<8?i%2:2+i%2],{flatShading:true}),70+t,.55,-297+s)}}
/* plátanos de sombra */
const hoja=M(0x6f8f3c,{alphaTest:.5,side:T.DoubleSide,map:tx(g=>{for(let i=0;i<600;i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*116;g.fillStyle=`hsl(0,0%,${65+Math.random()*35}%)`;g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,12,7,a*3,0,7);g.fill()}})}),tronco=M(0xa59c86);
const hecho=[];for(const[p,an]of P.c.filter(c=>/Arag|Rossell/.test(c[3])))for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;for(let d=0;d<L;d+=8)for(const s of[-1,1]){const x=a[0]+dx/L*d-dz/L*s*(an/2+1.6),z=a[1]+dz/L*d+dx/L*s*(an/2+1.6);
 if(Math.hypot(x-96,z+301)>90||!window.libre(x,z,1)||hecho.some(h=>Math.hypot(h[0]-x,h[1]-z)<6))continue;hecho.push([x,z]);
 add(new T.CylinderGeometry(.14,.24,4.6,8),tronco,x,2.3,z);for(let k=0;k<10;k++){const q=add(new T.PlaneGeometry(3,3),hoja,x+Math.sin(k*2.4)*1.6,5.2+(k%4)*.6,z+Math.cos(k*2.4)*1.6,k*.9);q.rotation.x=(k%3-1)*.7}pared(x-.2,z,x+.2,z,4)}}
}
