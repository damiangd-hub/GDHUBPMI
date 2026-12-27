/* AJUSTES, SOMBRA DE CONTACTO Y ASFALTO */
(()=>{
/* cámara, marchas y luces: solo se escribe cuando cambian, así dos ventanas no se pisan sin motivo */
const lee=()=>JSON.stringify({modo,interior,manual,nivel,largas});
try{const a=JSON.parse(localStorage.getItem('ajustes'));if(a){modo=a.modo===1?1:0;interior=!!a.interior;if(a.manual===false&&manual)modoCambio();nivel=[0,1,2].includes(a.nivel)?a.nivel:0;largas=!!a.largas}}catch(e){}
let visto=lee();
const guarda=()=>{if(window.apie)return;const s=lee();if(s!==visto){visto=s;try{localStorage.setItem('ajustes',s)}catch(e){}}};
setInterval(guarda,1000);addEventListener('pagehide',guarda);
/* al cambiar de pestaña: ni teclas pegadas ni salto de tiempo al volver */
document.addEventListener('visibilitychange',()=>{for(const i in k)k[i]=0;pito=false;last=performance.now();guarda()});
addEventListener('focus',()=>last=performance.now());

/* sombra de contacto: una textura, una geometría y un material para todos los coches */
const W=64,H=128,d=new Uint8Array(W*H*4),suave=t=>Math.max(0,Math.min(1,t));
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W*2.6-1.3,z=(j+.5)/H*5.4-2.7;
 let a=.5*suave((1.1-Math.abs(x))/.4)*suave((2.5-Math.abs(z))/.6);
 const r=Math.hypot((Math.abs(x)-.82)/.3,(Math.abs(z)-1.35)/.5);a=1-(1-a)*(1-.6*suave(1.4-r));
 d[(j*W+i)*4+3]=a*255}
const t=new T.DataTexture(d,W,H,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
const geo=new T.PlaneGeometry(2.6,5.4).rotateX(-Math.PI/2),mat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-24});
const pon=a=>{if(!a||a.userData.contacto)return;const m=new T.Mesh(geo,mat);m.position.y=.03;a.userData.contacto=m;a.add(m)};
pon(coche);setInterval(()=>{for(const p of window.peers?.values()||[])pon(p.mesh)},1000);

/* asfalto, cebras y aceras: rugosidad irregular para que los reflejos no sean uniformes */
const n=128,r=new Uint8Array(n*n*4),g=Array.from({length:256},Math.random);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=170+55*g[(y>>3)*16+(x>>3)]+30*Math.random();r.set([v,v,v,255],(y*n+x)*4)}
const rug=new T.DataTexture(r,n,n,T.RGBAFormat);rug.wrapS=rug.wrapT=T.RepeatWrapping;rug.magFilter=T.LinearFilter;rug.minFilter=T.LinearMipmapLinearFilter;rug.generateMipmaps=true;rug.needsUpdate=true;
const suelo=()=>scene.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&m.polygonOffset&&m.map&&m.roughness>.85&&!m.roughnessMap){m.roughnessMap=rug;m.needsUpdate=true}});
suelo();setTimeout(suelo,4000);
})();
