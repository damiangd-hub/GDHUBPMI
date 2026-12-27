/* Plaça d'Espanya e Intermodal */
{const X=378,Z=17,M=(color,o)=>std(Object.assign({color,roughness:.95,envMapIntensity:.25},o));
const tx=(f,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=8;return t};
const azar=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v)};
const add=(geo,m,x,y,z,ry,s)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;(s||scene).add(o);return o};
/* rocas del pedestal de Jaume I */
const roca=M(0xd9c3a2,{flatShading:true,map:tx(g=>{g.fillStyle='#d8c6aa';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=['#a8906c55','#f2e8d555','#8a745833'][i%3];g.fillRect(Math.random()*256,Math.random()*256,3,3)}})});
let k=0;for(let f=0;f<7;f++){const w=1.9-f*.11,d=2.45-f*.11,n=12-f;for(let i=0;i<n;i++,k++){const a=(i+f*.5)/n*6.283,q=add(new T.DodecahedronGeometry(.56+azar(k)*.16),roca,X+Math.cos(a)*w,.95+f*.66,Z+Math.sin(a)*d,azar(k+7)*3);q.scale.set(1,.68,1)}}
/* seto y muro curvo del estanque */
const seto=M(0x6f8a58,{flatShading:true}),muro=M(0xd6c6a8);
for(let i=0;i<44;i++){const a=i/44*6.283;if(i%11<2)continue;const q=add(new T.IcosahedronGeometry(.75,1),seto,X+Math.cos(a)*6.6,.55,Z+Math.sin(a)*6.6,i);q.scale.y=.75;
 add(new T.BoxGeometry(.8,.55,.35),muro,X+Math.cos(a)*5.4,.28,Z+Math.sin(a)*5.4,-a+1.571)}
/* arbolado: copas de hoja y palmeras */
const hoja=c=>M(c,{alphaTest:.5,side:T.DoubleSide,map:tx(g=>{for(let i=0;i<600;i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*116;g.fillStyle=`hsl(0,0%,${65+Math.random()*35}%)`;g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,12,6,a*3,0,7);g.fill()}})});
const sitios=[];for(let r=13,j=0;r<=42;r+=6.5)for(let a=3.5;a<6.1;a+=7/r,j++){const x=X+Math.cos(a)*r+azar(j)*3-1.5,z=Z+Math.sin(a)*r+azar(j+3)*3-1.5;if(window.libre(x,z,1.5))sitios.push([x,z,j])}
for(const p of sitios)arbolZ(p[0],p[1],p[2],.9+(p[2]%5)*.08);
for(const p of sitios)pared(p[0]-.25,p[1],p[0]+.25,p[1],4);
/* celosía triangulada de la Intermodal */
const cel=(rx)=>M(0xc9a988,{side:T.DoubleSide,alphaTest:.5,metalness:.3,map:tx(g=>{g.strokeStyle='#fff';g.lineWidth=13;for(let y=0;y<=256;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}for(let x=-256;x<=512;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x+128,256);g.moveTo(x,0);g.lineTo(x-128,256);g.stroke()}},rx,2)});
{const g=Math.atan2(.75,-.663),C=Math.cos(g),N=Math.sin(g),W=(x,z)=>[336+x*C+z*N,95-x*N+z*C],pon=(geo,m,x,y,z,r=0)=>{const[a,b]=W(x,z);add(geo,m,a,y,b,g+r)};
for(const s of[-1,1]){pon(new T.PlaneGeometry(15,3.2),cel(8),0,5.4,s*5);pon(new T.PlaneGeometry(10,3.2),cel(5),s*7.5,5.4,0,1.571)
 for(const t of[-1,1]){pon(new T.CylinderGeometry(.14,.14,7,10),M(0xb9a58e,{metalness:.4}),s*7,3.5,t*4.6);const[x,z]=W(s*7,t*4.6);pared(x-.15,z,x+.15,z,7)}}
pon(new T.BoxGeometry(15.2,.18,10.2),M(0x8d7b68),0,7.05,0)}
/* balcones con barandilla en las fachadas que miran a la plaza */
const losa=M(0xd9d0c0),reja=M(0x2e3033,{alphaTest:.5,side:T.DoubleSide,map:tx(g=>{g.fillStyle='#fff';g.fillRect(0,0,256,26);for(let x=0;x<256;x+=28)g.fillRect(x,0,7,256)},3,1)});
for(const i of[1829,1830,1831,1832,1846,1847]){const[alt,an]=P.e[i],r=an[0];r.forEach((a,j)=>{const b=r[(j+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<4)return;const nx=dz/L,nz=-dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(nx*(X-mx)+nz*(Z-mz)<=0)return;
 const ry=Math.atan2(nx,nz),n=Math.floor((L-1)/3.2);for(let y=3.8;y<alt-2;y+=3.1)for(let q=0;q<n;q++){const t=((q+.5)/n-.5)*(L-1),x=mx+dx/L*t,z=mz+dz/L*t;
  add(new T.BoxGeometry(2,.14,.8),losa,x+nx*.4,y,z+nz*.4,ry);add(new T.PlaneGeometry(2,.95),reja,x+nx*.79,y+.55,z+nz*.79,ry)}
 add(new T.BoxGeometry(L+.5,.35,.6),losa,mx+nx*.2,alt,mz+nz*.2,ry)})}
}
