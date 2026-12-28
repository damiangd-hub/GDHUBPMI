/* PRESET ULTRA: cielo HDR para los reflejos y asfalto con relieve */
(()=>{
let hdr,asf,puesto=false,suelo;
function cielo(){
 const W=1024,H=512,d=new Float32Array(W*H*4),sol=new T.Vector3(.45,.8,.3).normalize();
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
 const ruido=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=sm(0,1,x-i),g=sm(0,1,y-j),q=(a,b)=>h(((a%p)+p)%p,b);return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=(i+.5)/W,el=((j+.5)/H-.5)*Math.PI,az=(u-.5)*2*Math.PI,y=Math.sin(el),x=Math.cos(el)*Math.cos(az),z=Math.cos(el)*Math.sin(az);
  let c;
  if(y>=0){c=mix([.92,.96,1],[.22,.42,.72],Math.pow(y,.55));
   let n=0,a=.5,f=8;for(let o=0;o<5;o++){n+=a*ruido(u*f,y*f*1.6,f);a*=.5;f*=2}
   c=mix(c,[1.15,1.15,1.18],sm(.48,.72,n)*sm(.02,.2,y));
   const s=x*sol.x+y*sol.y+z*sol.z,brillo=Math.pow(Math.max(0,s),600)*3+(s>.9994?40:0);c=[c[0]+brillo,c[1]+brillo*.93,c[2]+brillo*.8]}
  else c=mix([.62,.65,.62],[.14,.14,.13],sm(0,.25,-y));
  d.set([c[0],c[1],c[2],1],(j*W+i)*4)}
 const t=new T.DataTexture(d,W,H,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
 const g=new T.PMREMGenerator(R),r=g.fromEquirectangular(t).texture;t.dispose();g.dispose();return r}
function asfalto(){
 const N=1024,alt=new Float32Array(N*N);
 /* gravilla: miles de piedras pequeñas, repetibles en los bordes */
 for(let k=0;k<26000;k++){const cx=Math.random()*N,cy=Math.random()*N,r=1.5+Math.random()*3.5,a=.3+Math.random()*.7;
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const q=1-(x*x+y*y)/(r*r);if(q<=0)continue;const p=((cy+y+N)%N|0)*N+((cx+x+N)%N|0);alt[p]=Math.max(alt[p],a*Math.sqrt(q))}}
 const col=new Uint8Array(N*N*4),nor=new Uint8Array(N*N*4),rug=new Uint8Array(N*N*4),v=new T.Vector3();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p=y*N+x,a=alt[p],g=82+a*38+Math.random()*14,raya=0;
  col.set([g+raya,g+raya+3,g+raya+6,255],p*4);
  v.set((alt[y*N+(x+N-1)%N]-alt[y*N+(x+1)%N])*2,(alt[((y+N-1)%N)*N+x]-alt[((y+1)%N)*N+x])*2,1).normalize();
  nor.set([v.x*127+128,v.y*127+128,v.z*127+128,255],p*4);
  const r=235-a*60;rug.set([r,r,r,255],p*4)}
 const tex=d=>{const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=R.capabilities.getMaxAnisotropy();t.needsUpdate=true;return t};
 return{map:tex(col),normalMap:tex(nor),roughnessMap:tex(rug)}}
/* los coches se cargan más tarde: se repasa la escena cada segundo */
const reflejos=()=>{if(!hdr)return;const de=puesto?env:hdr,a=puesto?hdr:env;scene.traverse(o=>{const m=o.material;if(m&&m.envMap===de){m.envMap=a;m.needsUpdate=true}})};
function sombraLejos(n){const s=solLejos.shadow;s.mapSize.set(n,n);if(s.map){s.map.dispose();s.map=null}s.needsUpdate=true}
let base;
window.ultra=si=>{
 if(si===puesto)return;
 if(!suelo){const m=window.matCalle;if(m){suelo={material:m};base={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,roughness:m.roughness}}}
 if(si){hdr||=cielo();asf||=asfalto()}
 puesto=si;
 if(suelo){Object.assign(suelo.material,si?Object.assign({roughness:1},asf):base);suelo.material.needsUpdate=true}
 sombraLejos(si?4096:2048);reflejos()};
setInterval(reflejos,1000);
})();
