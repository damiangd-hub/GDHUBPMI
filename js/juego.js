
const T=THREE,MOVIL=window.MOVIL=document.documentElement.classList.contains('movil'),R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
if(MOVIL){const m=R.capabilities.getMaxAnisotropy();R.capabilities.getMaxAnisotropy=()=>Math.min(8,m)}
let pr=Math.min(devicePixelRatio,2),fpsN=0,fpsT=0;
R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=MOVIL?T.PCFShadowMap:T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;document.body.prepend(R.domElement);
{const C=T.ShaderChunk,antes=C.lights_fragment_begin;
C.lights_fragment_begin=antes.replace(/#if defined\( USE_SHADOWMAP \) && \( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS \)\s*directionalLightShadow = directionalLightShadows\[ i \];[^\n]*\n[^\n]*\n\s*#endif/,`#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX == 0 ) && NUM_DIR_LIGHT_SHADOWS > 1
		if ( directLight.visible && receiveShadow ) {
			vec3 cs = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w;
			vec2 bd = abs( cs.xy - .5 ) * 2.;
			float kc = 1. - smoothstep( .85, .98, max( bd.x, bd.y ) );
			float lejos = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );
			float cerca = kc > 0. ? getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.;
			directLight.color *= mix( lejos, cerca, kc );
		}
		#endif`);
if(C.lights_fragment_begin==antes)console.warn('sombras lejanas no aplicadas')}
const tmpA=new T.Vector3(),tmpB=new T.Vector3(),tmpQ=new T.Quaternion();
const scene=new T.Scene();scene.background=new T.Color(0x9fc4dc);scene.fog=new T.Fog(0x9fc4dc,120,450);
const camera=new T.PerspectiveCamera(62,1,.1,900);
// El lienzo ocupa siempre toda la pantalla por CSS; el búfer sigue su tamaño real (iOS da medidas antiguas al girar)
R.domElement.style.cssText+=';position:fixed;left:0;top:0;width:100%;height:100%';
let vistaW=0,vistaH=0;
function size(){const c=R.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h||(w===vistaW&&h===vistaH))return;
vistaW=w;vistaH=h;R.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
const remedir=()=>{size();[100,350,800].forEach(t=>setTimeout(size,t))};
for(const e of['resize','orientationchange','pageshow'])addEventListener(e,remedir);
if(window.visualViewport)visualViewport.addEventListener('resize',remedir);
if(window.ResizeObserver)new ResizeObserver(size).observe(R.domElement);
setInterval(size,500);remedir();
const hemi=new T.HemisphereLight(0xffffff,0x66704f,.75);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff0d0,.75);sun.castShadow=true;sun.shadow.mapSize.setScalar(Math.min(2048,R.capabilities.maxTextureSize));
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:100,far:450});sun.shadow.bias=-.0001;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
/* segunda luz sin brillo: solo aporta el mapa de sombras de 200 m */
const solLejos=new T.DirectionalLight(0x000000,0);solLejos.castShadow=true;{const m=matchMedia('(pointer:coarse)').matches?2048:Math.min(2048,R.capabilities.maxTextureSize);solLejos.shadow.mapSize.set(m,m)}
Object.assign(solLejos.shadow.camera,{left:-205,right:205,top:205,bottom:-205,near:1,far:900});solLejos.shadow.bias=-.0003;solLejos.shadow.normalBias=.2;solLejos.shadow.autoUpdate=false;scene.add(solLejos,solLejos.target);
const dirSol=new T.Vector3(),dirAnt=new T.Vector3(),centroAnt=new T.Vector3(1e9,0,0),ejeX=new T.Vector3(),ejeY=new T.Vector3(),cen=new T.Vector3();let tSombra=0;
function sombras(p,ahora){const d=window.solDir||[.45,.8,.3];dirSol.set(d[0],Math.max(.07,d[1]),d[2]).normalize();
 /* el centro avanza de téxel en téxel para que los bordes no tiemblen */
 ejeX.set(dirSol.z,0,-dirSol.x).normalize();ejeY.crossVectors(dirSol,ejeX);const t=60/sun.shadow.mapSize.x,a=p.dot(ejeX),b=p.dot(ejeY);
 cen.copy(p).addScaledVector(ejeX,Math.round(a/t)*t-a).addScaledVector(ejeY,Math.round(b/t)*t-b);
 sun.target.position.copy(cen);sun.position.copy(cen).addScaledVector(dirSol,300);
 if(ahora-tSombra>(MOVIL?4000:1000)||centroAnt.distanceTo(p)>(MOVIL?40:15)||dirAnt.distanceTo(dirSol)>.002){tSombra=ahora;centroAnt.copy(p);dirAnt.copy(dirSol);
  solLejos.target.position.copy(p);solLejos.position.copy(p).addScaledVector(dirSol,400);solLejos.shadow.needsUpdate=true;
  scene.traverse(q=>{if(q.isMesh&&!q.material.transparent)q.receiveShadow=true})}}

const mats={};const mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
function redonda(w,h,d){const m=Math.min(w,h,d);if(m<.035)return new T.BoxGeometry(w,h,d);
 const r=Math.min(.14,m*.4),g=new T.BoxGeometry(2,2,2,7,7,7),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2];
 for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)],c=[],n=[];
  v.forEach((t,a)=>{const k=Math.round((1-Math.abs(t))*3.5),q=Math.sign(t)*(H[a]-r*[0,.25,.6,1][k]),ci=Math.max(r-H[a],Math.min(H[a]-r,q));c[a]=ci;n[a]=q-ci});
  const l=Math.hypot(...n)||1;P.setXYZ(i,c[0]+n[0]/l*r,c[1]+n[1]/l*r,c[2]+n[2]/l*r);N.setXYZ(i,n[0]/l,n[1]/l,n[2]/l)}
 return g}
function box(p,w,h,d,c,x,y,z){const m=new T.Mesh(redonda(w,h,d),c.isMaterial?c:mat(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m}
/* TEXTURAS generadas en canvas */
function tex(w,h,draw,rx,ry){const c=document.createElement('canvas'),k=w<=512&&h<=512?2:1;c.width=w*k;c.height=h*k;const cx=c.getContext('2d');cx.scale(k,k);draw(cx,w,h);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
const ruido=(base,n)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'#0002':'#fff2';g.fillRect(Math.random()*w,Math.random()*h,2,2)}};
const LUZ=new T.MeshBasicMaterial({color:0xfff6cf});
function cil(p,r,l,m,x,y,z,eje){const o=new T.Mesh(new T.CylinderGeometry(r,r,l,20),m);o.position.set(x,y,z);if(eje=='x')o.rotation.z=Math.PI/2;if(eje=='z')o.rotation.x=Math.PI/2;o.castShadow=r>.15;p.add(o);return o}

/* COCHE (frente = +z, conductor en +x) */
const coche=new T.Group();scene.add(coche);
/* reflejos: cielo y suelo pintados en canvas */
const cielo=tex(512,256,(g,w,h)=>{const d=g.createLinearGradient(0,0,0,h);[[0,'#4f86bd'],[.48,'#e8f2f8'],[.52,'#6d7358'],[1,'#2c2f26']].forEach(q=>d.addColorStop(...q));g.fillStyle=d;g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=Math.random()*w,y=h*(.12+Math.random()*.3),r=8+Math.random()*26,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffffff70');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}});
cielo.mapping=T.EquirectangularReflectionMapping;
scene.background=cielo;scene.fog.color.set(0xdde8ee);
const env=new T.PMREMGenerator(R).fromEquirectangular(cielo).texture;
const std=o=>new T.MeshStandardMaterial(Object.assign({envMap:env},o));
let interior=false,tAnt=0;
const susp={gt:{cab:[0,0],bal:[0,0],alt:[0,0]}};
function muelle(q,meta,rig,am,dt){q[1]+=((meta-q[0])*rig-q[1]*am)*dt;q[0]+=q[1]*dt;return q[0]}
/* MOTOR: 12 marchas automáticas; límite de cada marcha en m/s */
const CAMBIOS=[13,23,33,44,56,69,84];
/* LUCES */
let nivel=0,largas=false,rafaga=false,inter=0,noche=false,girado=false,frenoRed=0;
const FAROS={},haces=(()=>{const g=new T.Group();coche.add(g);return[-1,1].map(q=>{const l=new T.SpotLight(0xfff4e0,0,60,.55,.55,1);l.position.set(q*.65,.68,1.9);l.target.position.set(q*.8,0,18);g.add(l,l.target);return l})})();


for(const n of ['l','q','e','f','n'])document.getElementById('b'+n).onclick=e=>{e.target.blur();luzTecla(n)};
/* ÓPTICAS LED: color sin lavar, destello en la lente, luz sobre el entorno y relé */
/* haces hacia fuera y hacia el suelo: no tiñen la propia carrocería */
const luzCoche=(c,x,y,z)=>{const l=new T.SpotLight(c,0,7,.85,.8,2),s=Math.sign(z);l.position.set(x,y,z);l.target.position.set(x*1.4,0,z+s*1.8);coche.add(l,l.target);return l};
const luzStop=luzCoche(0xff0a00,0,.68,-2.35),luzInter=[1,-1].map(q=>[luzCoche(0xff5a00,q*.7,.68,-2.3),luzCoche(0xff5a00,q*.65,.45,2.35)]);
let optica=null,tInter=0,interAnt=0,faseAnt=false;
/* se enciende la propia pieza del modelo; el resplandor es una piel de 6 mm con su misma forma */


const CLIC=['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8Pma+Wj5jfqx+jL7qvqG+g77cvud+4/7QPsH+4j7VvvV+qz7yPvj+oH7yPsk+4j7z/vs+8j7cvtr+x78kfzs+zT8HvxQ/BH9Nf1L/Yz+cP5w/s3+qf6O/3H/8v85AHIAZACHAEkBggHfAR8C0gIYAiYCCwNTA2ACfAIhAyoE4gN1Ai8DEgOwAyIE1AMqBIcEYwTHBKwF1wV6BbMFjwUlBnQG0QYQBo8FJQY7BrUGigb7BaUFrQbuBvwGbQbBBewFUAafBiUGOwbQBboF7AWsBfsF3gV6BboFegWPBd4FVgVzBdcFHQVzBQIG+wW6BfIEjwUtBpYFTwWzBRcGrAVIBcEFLQZdBQcFBwVdBWsFagTkBDkFXAR3A/8DAAVjBKIDbwNoA0YE8AOMA8UDLwOFAyEDUwPUAy8DxALoAgQDNgOwA8sCUQIRAkMCQwLLAgoCpgEfArsByQE6AcIBSQEBAV4ByAAPAQEBcgAqAJ0AOQBO/2r/1P4q/8b+Pv7L/a/9oP38/JL9xP0g/Vn9YP3m/HX99fxn/bT8yvwD/ZH8MP24/Mj8mfxG/Mf8e/zZ/HH8gvwd/XH82/zd/DL8Sfz5+5n8Lvxt/Jj8Nfwc/Cz8qPw3/JH8ePzh+zP8k/wk/Cb8HPzp+9n8kvyb/GP8bvs6/Cn8GPyO/Er85vuI/KT8Uv1z/SP9RP3u/A/9Pf1e/Xn9xf3y/cj9Df4n/sb9VP10/Zr9Cf68/bH93f0n/p79cP3F/bv9wv1x/SH9x/2a/Sf9af2C/TP9V/2w/fD9hf1l/bb91P1H/sz9kP17/Y796f05/g3+BP4s/gz+sf0a/n7+f/6h/lv+LP6U/uX+8f6n/pj+qf6A/ij+//3x/fj9Ov1B/b/9nf0+/en8j/3f/KX8vPzs/PP85/wv/Yv9kv3i/PT8AP0b/Q/9nfy4/K386fzn/F/81fwL/Tr8R/zp/Aj9m/1T/Sf9Lv01/Tz9Ef1B/YP9K/03/YH9PP1i/QT++f29/QX+rP1o/Z/9tv3f/QT+4/2//fn98v3K/cT9Hv53/oX+af57/r7+zP4y/yf/NP8h/2X/sf+5/4f/YP/W/yYAIgAAAC4AXwBbAHEAgABwAKgAyQC1AI8AzQAOASMBxwDcABEBzwAAARsB2gDyADcBaQEYATIBOwFpAc4BzwHDAawBkwG/AeUBvgHjATICJgITAjACigKmAnYCqAJ8AsQCwwJdAqYCuAKoApsCWQLeAtIChwLPAtEC3ALJAvMCAAO6Ao8CsgLeAq0CoQJWAnUC6wKeAl0CiQJ6AmECjwJfAl4CfgJvAnECTgJyAoACWwIOAj4CRgIlAgwC+AH5ASIC4AG8AdABpAGjAZ4BqAFsAWABZgFQATIBGwEnAQYB5wArAQQBswDbAPUA8wCtAL0ABgHLANcA0QDLAOEAtgCKAKgArwDCAIAAVgB6AIUAggBqAGAAXgBdAE8APQAzABcADwAVAN7/yP/K/7v/1v/V/7X/s/+l/83/w/+5/8H/sv+8/6//oP+O/6v/nP+E/6P/kP+c/6n/mv+C/4n/kf+M/3//dP+A/3b/Y/94/3b/gv+B/3z/gv+B/4r/jP+i/5r/fv+H/4//nv+a/5b/lP+T/5f/kf+a/5b/oP+v/7P/vP/C/7//vv/L/8//1f/i/97/3v/f/+j/6f/u/+3/6f/x//f/+P/3//r/9v/4/////v/+//7/AAD/////AAAAAA=='],clics=[];


/* F40 y M4: cada lámpara del modelo según su función real.
   F40: bombillas (el filamento tarda en encender y apagar). M4: LED (instantáneo). */
const REAL={p1:{led:true,haz:[.7,.55,1.9],stop:[0,.65,-2.12],tras:[.68,.65,-2.05],del:[.72,.55,1.95]},
 f40:{led:false,haz:[.64,.48,2],stop:[.54,.63,-2.1],tras:[.72,.63,-2.1],del:[.8,.48,2.05]},
 m4:{led:true,haz:[.66,.65,2],stop:[.55,.85,-2.42],tras:[.7,.8,-2.4],del:[.66,.63,2.05]}};
let lamp=null,tLuz=0,urgente=false;const nivelL={};

/* objetivo 0..1; en bombilla sigue la inercia térmica del filamento */


/* CANDADO: solo las puertas son practicables, desbloqueado y con el coche parado.
   puerta: contorno lateral [z,y] y manilla [z,y] */
const PANELES={
f40:{tipo:'bisagra',puerta:[[-.38,.18],[.75,.18],[.82,.8],[.3,1.1],[-.2,1.1],[-.45,.8]],manilla:[-.22,.7]},
m4:{tipo:'bisagra',puerta:[[-.6,.24],[.73,.24],[.76,.96],[.25,1.32],[-.35,1.34],[-.64,1]],manilla:[-.42,.9]},
p1:{tipo:'diedro',puerta:[[-.45,.22],[.85,.22],[1,.65],[.75,.86],[.15,1.14],[-.55,1.06],[-.72,.85]],manilla:[-.3,.62]},
gt3rs:{tipo:'bisagra',puerta:[[-.56,.2],[.74,.2],[.76,.95],[.2,1.24],[-.4,1.22],[-.62,.85]],manilla:[-.36,.8]},
aventador:{tipo:'tijera',puerta:[[-.52,.2],[.92,.2],[1,.7],[.6,.92],[-.3,.98],[-.66,.86]],manilla:[-.4,.72]}};
let libre_=false,piezasAb=null,tAb=0;const espejos=[];
const enContorno=(pol,z,y)=>{let s=false;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const[a,b]=pol[i],[c,e]=pol[j];if(b>y!=e>y&&z<(c-a)*(y-b)/(e-b)+a)s=!s}return s};

/* cinemática por tipo: eje real de la bisagra, apertura máxima (rad) y tiempo (s) */
/* ONLINE: luces y puertas de los demás jugadores */
window.luzRed=()=>{const pu=s=>Math.round((piezasAb?.find(q=>q.s===s)?.val||0)*100)/100;return[nivel,largas||rafaga?1:0,inter,frenoRed,rev?1:0,pu(1),pu(-1)]};
let brilloRed=null;


(function redVisual(now){requestAnimationFrame(redVisual);for(const p of window.peers?.values()||[]){const a=p.mesh,z=p.lz;if(!a||!z)continue;
 const u=a.userData;if(!u.luces){u.idRed=p.coche;u.luces=lucesRival(a);u.lentes=lentesRival(a,p.coche);u.puertas={}}
 const[niv,alta,inter,freno,atras]=z,on=Math.floor((now||0)/340)%2==0,pon=(n,i,si)=>u.luces[n][i].visible=!!si;
 for(const i of[0,1]){const lado=i?-1:1,pisca=on&&(inter==lado||inter==2);pon('faro',i,niv==2||alta);u.luces.faro[i].scale.setScalar(alta?1.1:.55);
  pon('piloto',i,niv||freno);u.luces.piloto[i].material.opacity=freno?1:.45;pon('intD',i,pisca);pon('intT',i,pisca);pon('atras',i,atras)}
 if(u.lentes.length){enciendeRival(u.lentes,niv,alta,inter,freno,on,atras);for(const n of['faro','piloto','intD','intT'])u.luces[n].forEach(o=>o.visible=false)}
 [1,-1].forEach((s,i)=>{const val=z[5+i];if(val>.01&&!u.puertas[s])u.puertas[s]=puertaRival(a,u.idRed,s);const q=u.puertas[s];if(q)q.g.quaternion.setFromAxisAngle(q.eje,q.max*Math.max(0,Math.min(1,val)))})}})();
const MEC={f40:{max:1.08,t:1.15},m4:{max:1.16,t:1.05},gt3rs:{max:1.14,t:.95},p1:{max:1.12,t:1.6},aventador:{max:1.15,t:1.7}};


let sonP=null;


requestAnimationFrame(animaPaneles);
{const b=document.createElement('button');b.id='lk';
 const pinta=()=>{b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="'+(libre_?'M8 11V7a4 4 0 0 1 7.7-1.5':'M8 11V7a4 4 0 0 1 8 0v4')+'"/></svg>';
  b.title=libre_?'Puertas desbloqueadas':'Puertas bloqueadas';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',libre_);b.classList.toggle('on',libre_)};
 b.onclick=()=>{b.blur();if(!window.carroc)return;libre_=!libre_;if(libre_&&!piezasAb)piezasAb=cortaPaneles();pinta();
  aviso(!libre_?'Coche bloqueado':Math.abs(v)<.6?'Desbloqueado: toca una manilla o un cierre':'Desbloqueado: detén el coche para abrir')};
 pinta();document.getElementById('top').appendChild(b);
 const e=document.createElement('style');e.textContent='.abre{position:fixed;z-index:4;transform:translate(-9px,-50%);display:flex;align-items:center;gap:6px;padding:4px 10px 4px 3px;border:0;border-radius:20px;background:#111418d9;color:#fff;font:600 12px system-ui,sans-serif;white-space:nowrap;cursor:pointer}.abre::before{content:"";width:12px;height:12px;border-radius:50%;background:#ffb000;box-shadow:0 0 0 3px #ffb00055}.abre[hidden]{display:none}';document.head.appendChild(e)}
/* RETROVISORES: una sola imagen trasera a baja resolución, repartida entre los tres cristales.
   h: contorno [x,y] medido en cada modelo; z: plano [a,b,c] del cristal (z = a·x + b·y + c). El derecho es simétrico. */
const RETRO={"gt3rs":{"L":{"h":[[0.839,0.871],[0.842,0.851],[0.846,0.837],[0.854,0.828],[0.866,0.824],[0.88,0.824],[0.897,0.825],[0.916,0.827],[0.938,0.829],[0.958,0.832],[0.97,0.837],[0.981,0.845],[0.988,0.857],[0.992,0.868],[0.993,0.887],[0.986,0.9],[0.977,0.909],[0.963,0.917],[0.946,0.924],[0.934,0.927],[0.919,0.931],[0.902,0.934],[0.886,0.935],[0.872,0.936],[0.854,0.936],[0.842,0.928],[0.839,0.91],[0.839,0.885]],"z":[-0.401,-0.001,0.667]},"C":{"h":[[-0.105,1.096],[-0.103,1.081],[-0.098,1.065],[-0.081,1.056],[-0.063,1.054],[-0.041,1.053],[-0.02,1.052],[0.0,1.052],[0.02,1.052],[0.041,1.053],[0.063,1.054],[0.081,1.056],[0.095,1.061],[0.103,1.081],[0.105,1.096],[0.09,1.102],[0.068,1.103],[0.043,1.104],[0.02,1.105],[0.0,1.105],[-0.02,1.105],[-0.043,1.104],[-0.068,1.103],[-0.09,1.102],[-0.103,1.099]],"z":[-0.0,-0.033,0.296]}},"f40":{"L":{"h":[[0.642,0.846],[0.65,0.822],[0.683,0.777],[0.77,0.795],[0.791,0.801],[0.818,0.82],[0.827,0.831],[0.83,0.844],[0.828,0.857],[0.822,0.867],[0.809,0.875],[0.796,0.877],[0.784,0.876],[0.767,0.874],[0.644,0.848]],"z":[-0.097,-0.088,0.5]},"C":{"h":[[0.091,0.947],[0.084,0.983],[0.021,1.044],[-0.007,1.044],[-0.053,0.973],[-0.062,0.938],[-0.055,0.928],[0.004,0.925],[0.087,0.939]],"z":[0.478,0.17,0.118]}},"aventador":{"L":{"h":[[0.966,0.777],[0.984,0.778],[0.998,0.779],[1.014,0.782],[1.032,0.785],[1.044,0.788],[1.076,0.796],[1.094,0.801],[1.105,0.806],[1.118,0.826],[1.126,0.844],[1.117,0.859],[1.106,0.875],[1.085,0.883],[1.06,0.887],[1.045,0.889],[1.029,0.89],[1.014,0.891],[0.999,0.891],[0.984,0.891],[0.962,0.89],[0.95,0.889],[0.931,0.873],[0.919,0.859],[0.911,0.846],[0.905,0.834],[0.906,0.821],[0.917,0.809],[0.94,0.789],[0.954,0.78]],"z":[-0.362,0.023,1.088]},"C":{"h":[[-0.094,0.976],[-0.09,0.964],[-0.077,0.955],[-0.056,0.95],[-0.028,0.948],[0.004,0.948],[0.037,0.948],[0.064,0.95],[0.086,0.955],[0.099,0.964],[0.103,0.975],[0.099,0.987],[0.086,0.996],[0.065,1.001],[0.038,1.002],[0.005,1.003],[-0.028,1.002],[-0.055,1.001],[-0.077,0.996],[-0.09,0.987]],"z":[0.273,-0.032,0.628]}},"p1":{"L":{"h":[[0.938,0.76],[0.983,0.758],[1.025,0.759],[1.045,0.762],[1.057,0.777],[1.058,0.789],[1.055,0.805],[1.047,0.822],[1.039,0.834],[1.021,0.849],[0.994,0.859],[0.965,0.864],[0.934,0.868],[0.914,0.87],[0.902,0.869],[0.894,0.859],[0.898,0.821],[0.903,0.796],[0.908,0.782],[0.914,0.77]],"z":[-0.56,-0.218,1.376]},"C":{"h":[[0.093,0.976],[0.101,0.997],[0.096,1.009],[0.083,1.012],[0.054,1.015],[0.028,1.016],[-0.001,1.017],[-0.03,1.016],[-0.055,1.015],[-0.073,1.014],[-0.093,1.011],[-0.103,1.005],[-0.099,0.987],[-0.089,0.97],[-0.071,0.963],[-0.054,0.962],[-0.03,0.96],[-0.001,0.959],[0.028,0.96],[0.053,0.962],[0.069,0.963],[0.087,0.97]],"z":[0.0,-0.082,0.651]}},"m4":{"L":{"h":[[0.76,1.004],[0.79,0.923],[0.913,0.927],[1.004,0.942],[1.016,0.947],[1.026,0.956],[1.042,1.019],[1.042,1.035],[1.036,1.047],[0.992,1.059],[0.964,1.064],[0.936,1.068],[0.908,1.07],[0.896,1.07],[0.883,1.07],[0.87,1.07],[0.857,1.068],[0.844,1.064],[0.786,1.036]],"z":[-0.636,0.032,0.842]},"C":{"h":[[0.107,1.212],[0.0,1.225],[-0.101,1.213],[-0.115,1.204],[-0.12,1.189],[-0.123,1.172],[-0.117,1.161],[0.011,1.149],[0.117,1.161],[0.123,1.172],[0.12,1.189],[0.115,1.204]],"z":[-0.0,0.023,0.219]}}};
let retro=null;


/* MAPA: cambia este objeto para construir el mundo más adelante */
const MAPA={tam:1200,
 zonas:[{x:0,z:0,w:50,d:70,c:0x6f7377}],
 conos:[[-9,25],[9,25],[-9,40],[9,40],[-9,55],[9,55]]};
function plano(w,d,c,x,y,z){const m=new T.Mesh(new T.PlaneGeometry(w,d),c.isMaterial?c:mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)}
function suelo(base,tonos,n,largo,rx,ry,extra){const t=tex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){const x=80+Math.random()*(w-160),y=80+Math.random()*(h-160),r=30+Math.random()*50,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,i%2?'#00000018':'#ffffff10');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<n;i++){g.fillStyle=tonos[i%tonos.length];const r=1+Math.random()*2;g.fillRect(Math.random()*w,Math.random()*h,r,r*(1+Math.random()*largo))}
 if(extra)extra(g,w,h)},rx,ry);
 return std({map:t,bumpMap:t,bumpScale:.05,roughness:.92,envMapIntensity:.3})}
const grietas=(g,w)=>{g.strokeStyle='#1c1e2088';g.lineWidth=1.5;for(let i=0;i<14;i++){let x=Math.random()*w,y=Math.random()*w;g.beginPath();g.moveTo(x,y);for(let j=0;j<9;j++)g.lineTo(x+=Math.random()*36-18,y+=Math.random()*30-8);g.stroke()}};
/* MUNDO: centro de Palma (© colaboradores de OpenStreetMap, ODbL) */
const P=JSON.parse(JSON.stringify(DATOS.palma),(k,v)=>{if(typeof v!='string'||v[0]!='~')return v;
 const n=v.slice(1).split(' '),o=[];let x=0,y=0;for(let i=0;i<n.length;i+=2){x+=parseInt(n[i],36);y+=parseInt(n[i+1],36);o.push([x/10,y/10])}return o}),INICIO=P.ini;
const rej=new Map(),CEL=20;
function pared(a,b,c,d,alt){const s=[a,b,c,d,alt];for(let i=Math.floor(Math.min(a,c)/CEL);i<=Math.floor(Math.max(a,c)/CEL);i++)for(let j=Math.floor(Math.min(b,d)/CEL);j<=Math.floor(Math.max(b,d)/CEL);j++){const k=i+','+j;(rej.get(k)||rej.set(k,[]).get(k)).push(s)}}
/* fracción del tramo p-q en la que cruza la primera pared (1 = libre) */
function cruce(px,pz,qx,qz,y){let m=1;const rx=qx-px,rz=qz-pz;
 for(let i=Math.floor(Math.min(px,qx)/CEL);i<=Math.floor(Math.max(px,qx)/CEL);i++)for(let j=Math.floor(Math.min(pz,qz)/CEL);j<=Math.floor(Math.max(pz,qz)/CEL);j++)for(const[a,b,c,d,al]of rej.get(i+','+j)||[]){
  if(y>al)continue;const sx=c-a,sz=d-b,den=rx*sz-rz*sx;if(!den)continue;const t=((a-px)*sz-(b-pz)*sx)/den,u=((a-px)*rz-(b-pz)*rx)/den;if(t>=0&&t<m&&u>=0&&u<=1)m=t}
 return m}
const chocaMapa=c=>{const co=Math.cos(c[2]),se=Math.sin(c[2]),p=[[-1,c[3]],[1,c[3]],[1,c[4]],[-1,c[4]]].map(([s,w])=>[c[0]+s*c[5]*co+w*se,c[1]-s*c[5]*se+w*co]);
 return p.some((a,i)=>cruce(...a,...p[(i+1)%4],0)<1)};
const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=2048;
let fachada;
{const lotes=new Map();
 const lote=(m,x,z)=>{const k=m.uuid+Math.floor(x/160)+','+Math.floor(z/160);return lotes.get(k)||lotes.set(k,{m,p:[],n:[],u:[],c:[]}).get(k)};
 const BL=new T.Color(1,1,1);
 function v(l,x,y,z,nx,ny,nz,u,w,c){l.p.push(x,y,z);l.n.push(nx,ny,nz);l.u.push(u,w);l.c.push(c.r,c.g,c.b)}
 function llano(m,a,b,c,y,S,col){if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)[b,c]=[c,b];const l=lote(m,a[0],a[1]);for(const q of[a,b,c])v(l,q[0],y,q[1],0,1,0,q[0]/S,q[1]/S,col||BL)}
 const v2=r=>r.map(q=>new T.Vector2(q[0],q[1]));
 function poli(m,an,y,S,col){const todos=an.flat();for(const t of T.ShapeUtils.triangulateShape(v2(an[0]),an.slice(1).map(v2)))llano(m,todos[t[0]],todos[t[1]],todos[t[2]],y,S,col)}
 function cinta(m,pts,an,y,S){const r=an/2;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[i+1];
   for(let j=0;j<8;j++){const g=j*Math.PI/4,g2=g+Math.PI/4;llano(m,a,[a[0]+Math.cos(g)*r,a[1]+Math.sin(g)*r],[a[0]+Math.cos(g2)*r,a[1]+Math.sin(g2)*r],y,S)}
   if(!b)break;const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*r,nz=(b[0]-a[0])/L*r,A=[a[0]+nx,a[1]+nz],B=[a[0]-nx,a[1]-nz],C=[b[0]+nx,b[1]+nz],D=[b[0]-nx,b[1]-nz];llano(m,A,B,C,y,S);llano(m,B,D,C,y,S)}}
 const mt=(t,capa,extra)=>std(Object.assign({map:t,bumpMap:window.MOVIL?null:t,bumpScale:.025,roughness:.95,envMapIntensity:.25,vertexColors:true,polygonOffset:capa>0,polygonOffsetFactor:-capa,polygonOffsetUnits:-capa*2},extra));
 const grano=(base,n,extra)=>tex(512,512,(g,w,h)=>{ruido(base,n)(g,w,h);if(extra)extra(g,w,h)});
 const losas=(base,paso,junta)=>grano(base,5000,(g,w,h)=>{for(let y=0;y<h;y+=paso)for(let x=0;x<w;x+=paso/2){g.fillStyle=['#ffffff20','#0000001c','#8a5a2a1c','#0000','#ffffff0c','#00000010'][Math.random()*6|0];g.fillRect(x,y,paso/2,paso)}g.fillStyle=junta;for(let y=0,f=0;y<h;y+=paso,f++){g.fillRect(0,y,w,2);for(let x=(f%2)*paso/2;x<w;x+=paso)g.fillRect(x,y,2,paso)}});
 const M={suelo:mt(losas('#b9ad9a',64,'#0002'),0),acera:mt(losas('#c9c2b4',32,'#0003'),3),peaton:mt(losas('#d3c3a2',64,'#6b5a3c55'),2),
  asfalto:mt(grano('#4a4c50',22000,(g,w,h)=>{for(let i=0;i<7;i++){g.fillStyle=i%2?'#22242833':'#8a8d9018';g.fillRect((i*173)%440,(i*97)%430,40+i*9,28+(i*31)%60)}grietas(g,w);for(let i=0;i<14000;i++){g.fillStyle=['#b9bcc055','#1b1d2066','#8d7b6650'][i%3];const r=Math.random()*1.8+.4;g.fillRect(Math.random()*w,Math.random()*h,r,r)}}),5),parking:mt(grano('#66676a',14000),2),verde:mt(grano('#5f7d3a',26000),1),arena:mt(grano('#c8b183',16000),1),
  agua:mt(grano('#3f7f8c',1500,(g,w,h)=>{g.strokeStyle='#ffffff30';for(let i=0;i<160;i++){const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y-5,x+26,y);g.stroke()}}),2,{roughness:.3}),
  linea:mt(grano('#e8e6da',800),7),
  bordillo:mt(losas('#dedbd3',128,'#0005'),4),
  teja:mt(grano('#b5653f',3000,(g,w,h)=>{g.fillStyle='#5a2a1655';for(let x=0;x<w;x+=20){g.fillRect(x,0,5,h);g.fillStyle='#f0b08a44';g.fillRect(x+9,0,5,h);for(let y=0;y<h;y+=34){g.fillStyle=['#8c3f2440','#e0a07030','#0000'][(x/20+y/34*2)%3];g.fillRect(x+5,y,15,34)}g.fillStyle='#5a2a1655'}for(let y=0;y<h;y+=34)g.fillRect(0,y,w,3)}),0,{side:T.DoubleSide}),
  terraza:mt(losas('#bfa793',48,'#0003'),0,{side:T.DoubleSide})};
 /* fachada mallorquina: 4 vanos x 4 plantas, persianas verdes y balcones; segunda textura para las ventanas de noche */
 const vanos=(g,f)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++)f(i*128+40,j*128+28,i,j)};
 const casa=(base,marco,pers,seed)=>{const E=window.MOVIL?1:2;return tex(512*E,512*E,g=>{g.scale(E,E);const w=512,h=512;ruido(base,26000)(g,w,h);
 const R2=k=>{const q=Math.sin(k*91.7+seed)*4375.5;return q-Math.floor(q)},F=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 /* revoco envejecido y, en algunas casas, sillería de marés vista */
 for(let i=0;i<90;i++){const x=R2(i)*w,y=R2(i+80)*h,r=8+R2(i+40)*46,d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,i%3?'#5a442214':'#fff6e018');d.addColorStop(1,'#0000');F(d,x-r,y-r,r*2,r*2)}
 if(seed%2)for(let y=0,f=0;y<h;y+=16,f++){F('#6b502c26',0,y,w,1);for(let x=(f%2)*18;x<w;x+=36){F('#6b502c22',x,y,1,16);F(R2(x+y)<.5?'#fff2d012':'#7a5a2a12',x+1,y+1,35,15)}}
 vanos(g,(x,y,i,j)=>{const r=R2(i*7+j*3);
  F('#0005',x-5,y-7,62,87);F(marco,x-8,y-10,64,89);F('#fff5',x-8,y-10,64,2);F(marco,x-12,y-16,72,8);F('#0005',x-12,y-8,72,4);
  const d=g.createLinearGradient(x,y,x+48,y+76);d.addColorStop(0,'#9fbccb');d.addColorStop(.35,'#34495a');d.addColorStop(1,'#10181e');F(d,x,y,48,76);
  F('#fff2',x+4,y+4,9,44);if(r>.5)F('#e9e2d0bb',x+2,y+2,44,14+r*24);F('#0008',x,y,48,4);F(marco,x+22,y,4,76);F(marco,x,y+24,48,3);
  /* persiana mallorquina de lamas */
  const hoja=(px,an)=>{F('#0006',px+3,y+3,an,76);F(pers,px,y,an,76);for(let k=4;k<73;k+=4){F('#0007',px+3,y+k,an-6,1.5);F('#fff4',px+3,y+k+1.5,an-6,.8)}F('#0004',px,y+37,an,3);F('#fff3',px,y,1,76)};
  if(r<.22){hoja(x,23.5);hoja(x+24.5,23.5)}else if(r<.8){hoja(x-22,19);hoja(x+51,19)}else hoja(x,23.5);
  F(marco,x-11,y+76,70,6);F('#fff6',x-11,y+76,70,1.5);F('#0006',x-11,y+82,70,4);
  if(j%2){F('#0005',x-18,y+90,88,9);F(marco,x-20,y+82,88,7);F('#1d1f22',x-19,y+50,86,2.5);F('#1d1f22',x-19,y+79,86,2);for(let k=-18;k<68;k+=6)F('#1d1f22',x+k,y+51,1.4,29)}
  if(r>.66)for(let k=0;k<30;k++)F(k%3?'#3f6b2f':k%2?'#c8323c':'#d8569a',x+2+R2(k+i)*42,y+66+R2(k*3+j)*13,4,4)});
 for(let y=122;y<h;y+=128){F(marco,0,y,w,5);F('#fff5',0,y,w,1);F('#0004',0,y+5,w,4)}
})};
 const dia=casa('#e8dcc0','#cdb892','#2f5e45',1);
 const noc=tex(512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);vanos(g,(x,y,i,j)=>{if((i*7+j*5)%9<3){g.fillStyle='#ffce7a';g.fillRect(x,y,48,76)}})});
 fachada=mt(dia,0,{emissive:0xffffff,emissiveMap:noc,emissiveIntensity:0});
 const luzN={emissive:0xffffff,emissiveMap:noc,emissiveIntensity:0};
 const fachada2=mt(casa('#b96f4e','#ead9bf','#35523f',2),0,luzN);
 window.extras=[['#d9a650','#f0e2c2','#3d6a52',3],['#efe9dc','#c4ad84','#7a5232',4],['#d8bd8c','#b09266','#4f6f7c',5]].map(([a,b,c,d])=>mt(casa(a,b,c,d),0,luzN));window.fachada2=fachada2;
 /* suelo y zonas */
 const R_=P.r;poli(M.suelo,[P.z],-.02,8);
 for(const[t,an]of P.a)poli(M[t],an,{verde:.01,arena:.012,parking:.014,peaton:.018,agua:.022}[t],8);
 for(const[p,an]of P.w)cinta(M.agua,p,an,.024,8);
 /* calles */
 for(const[p,an,t]of P.c){
  if(t==2)cinta(M.peaton,p,an,.03,6);
  else{cinta(M.acera,p,an+3.6,.034,4);cinta(M.asfalto,p,an,.045,7);
   for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;for(const s of[-1,1]){const q=(c,o)=>[c[0]+nx*s*o,c[1]+nz*s*o];llano(M.bordillo,q(a,an/2),q(a,an/2+.3),q(b,an/2),.043,2);llano(M.bordillo,q(a,an/2+.3),q(b,an/2+.3),q(b,an/2),.043,2)}}
   if(an>=7)ejes(p)}}
 /* eje discontinuo urbano (norma 8.2-IC): trazo 2 m, vano 5,5 m, 10 cm; seguido entre vértices y sin invadir cruces ni pasos */
 function ejes(p){if(!ejes.n){const m=new Map();for(const[q,an,t]of P.c)if(t!=2)q.forEach((v,i)=>{const k=Math.round(v[0])+','+Math.round(v[1]),n=m.get(k)||m.set(k,{v,b:0,an:0}).get(k);n.b+=(i>0)+(i<q.length-1);n.an=Math.max(n.an,an)});ejes.n=[...m.values()].filter(n=>n.b>2)}
  let resto=1;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,q=(d,o)=>[a[0]+ux*d-uz*o,a[1]+uz*d+ux*o];let d=resto;
   for(;d<L;d+=7.5){const fin=Math.min(L,d+2),c=q((d+fin)/2,0);if(fin-d<.5||Math.hypot(c[0]+240.5,c[1]+250)<43||ejes.n.some(n=>Math.hypot(n.v[0]-c[0],n.v[1]-c[1])<n.an/2+8))continue;
    llano(M.linea,q(d,.05),q(d,-.05),q(fin,.05),.055,2);llano(M.linea,q(d,-.05),q(fin,-.05),q(fin,.05),.055,2)}
   resto=d-L}}
 /* edificios */
 for(const[i,h]of[[227,30],[226,29],[228,19],[231,19],[230,16],[913,33],[912,33],[911,17],[909,35],[908,30],[907,26]])P.e[i][0]=h;
 const iglesia=mt(tex(512,512,(g,w,h)=>{ruido('#d2b17c',9000)(g,w,h);g.fillStyle='#6b532f44';for(let y=0,f=0;y<h;y+=32,f++){g.fillRect(0,y,w,2);for(let x=(f%2)*32;x<w;x+=64)g.fillRect(x,y,2,32)}for(const x of[128,384]){g.fillStyle='#8d6f45';g.beginPath();g.arc(x,190,46,Math.PI,0);g.lineTo(x+46,400);g.lineTo(x-46,400);g.fill();g.fillStyle='#26323f';g.beginPath();g.arc(x,190,32,Math.PI,0);g.lineTo(x+32,390);g.lineTo(x-32,390);g.fill()}}),0);
 const TONOS=[0xffffff,0xfff1d8,0xf7dfc2,0xefe0c4,0xfff7e8,0xf0ece2,0xf2d2bc,0xe4dccb].map(c=>new T.Color(c));
 const moderna=mt(tex(512,512,(g,w,h)=>{ruido('#d9d4ca',7000)(g,w,h);for(let j=0;j<4;j++){const y=j*128;g.fillStyle='#34434f';g.fillRect(0,y+26,w,70);g.fillStyle='#8fa9b8';for(let x=8;x<w;x+=64)g.fillRect(x,y+30,26,62);g.fillStyle=['#c9692f','#2f6b4a','#d8c48a','#c9692f'][j];for(let x=(j%2)*128+40;x<w;x+=256)g.fillRect(x,y+22,70,34);g.fillStyle='#efebe3';g.fillRect(0,y+96,w,20);g.fillStyle='#3a3f44';for(let x=0;x<w;x+=12)g.fillRect(x,y+80,2,18);g.fillRect(0,y+78,w,3)}}),0,{emissive:0xffffff,emissiveMap:noc,emissiveIntensity:0});
 /* estación: marés ocre, ventanales en arco con marco blanco */
 const estacion=mt(tex(512,512,(g,w,h)=>{ruido('#eeeae0',8000)(g,w,h);g.fillStyle='#d29a4c';g.fillRect(0,0,22,h);g.fillRect(w-22,0,22,h);g.fillRect(0,h-40,w,40);for(let j=0;j<2;j++){const y=j*256;g.fillStyle='#f1e6cf';g.fillRect(0,y,w,14);for(let x=64;x<w;x+=128){g.fillStyle='#f1e6cf';g.beginPath();g.arc(x,y+100,46,Math.PI,0);g.lineTo(x+46,y+232);g.lineTo(x-46,y+232);g.fill();g.fillStyle='#24343f';g.beginPath();g.arc(x,y+100,34,Math.PI,0);g.lineTo(x+34,y+224);g.lineTo(x-34,y+224);g.fill();g.fillStyle='#4a6b4f';g.fillRect(x-2,y+68,4,156);g.fillRect(x-34,y+120,68,4);g.fillRect(x-34,y+170,68,4)}g.fillStyle='#b8863f';for(let x=0;x<w;x+=128)g.fillRect(x-9,y+14,18,242)}}),0);
 window.moderna=moderna;
for(const i of[972,1694,1900])P.e[i][0]=15.5; /* PB+4 según Street View */
for(const[i,h]of[[1829,18.6],[1830,21.7],[1831,21.7],[1832,18.6],[1876,31]])P.e[i][0]=h; /* Plaça d’Espanya */
for(const[i,h]of[[21,31],[394,28],[45,27],[40,24.8]])P.e[i][0]=h; /* Avingudes x Aragó */
 P.e.forEach(([alt,an],n)=>{const col=TONOS[(n*5+(n>>3))%8];
  an.forEach((r,h)=>{let s=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]});if((s<0)!=(h>0))r.reverse();
   let u=(n%4)/4;r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return;
    const l=lote([[fachada,fachada2,...window.extras][(n*7+(n>>2))%5],iglesia,moderna,estacion][P.e[n][2]||0],a[0],a[1]),nx=dz/L,nz=-dx/L,u2=u+L/12,va=alt/12.4;
    for(const[q,y,uu,w]of[[a,0,u,0],[b,alt,u2,va],[b,0,u2,0],[a,0,u,0],[a,alt,u,va],[b,alt,u2,va]])v(l,q[0],y,q[1],nx,0,nz,uu,w,col);u=u2;
    if(!P.pasos.some(([c,d,e,f])=>{const den=dx*(f-d)-dz*(e-c);if(!den)return false;const t=((c-a[0])*(f-d)-(d-a[1])*(e-c))/den,k=((c-a[0])*dz-(d-a[1])*dx)/den;return t>=0&&t<=1&&k>=0&&k<=1}))pared(a[0],a[1],b[0],b[1],alt)})});
  poli(n%3?M.teja:M.terraza,an,alt,6)});
 for(const l of lotes.values()){const g=new T.BufferGeometry();for(const[k,a,s]of[['position',l.p,3],['normal',l.n,3],['uv',l.u,2],['color',l.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));
  const o=new T.Mesh(g,l.m);o.receiveShadow=true;o.castShadow=true;scene.add(o)}
 /* arquitectura: zócalos con portales, cornisas, campanarios, comercios reales y rótulos */
 {const malla=(d,mat,sombra)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.u,2));g.computeVertexNormals();const o=new T.Mesh(g,mat);o.receiveShadow=true;o.castShadow=!!sombra;scene.add(o)};
  const nuevo=()=>({p:[],u:[]}),cuad=(d,A,B,C,D,uv)=>{const[u0,v0,u1,v1]=uv||[0,0,1,1];for(const[q,a,b]of[[A,u0,v0],[B,u1,v0],[C,u1,v1],[A,u0,v0],[C,u1,v1],[D,u0,v1]]){d.p.push(...q);d.u.push(a,b)}};
  const ale=nuevo(),zoc=nuevo(),cor=nuevo(),paredes=[];
  P.e.forEach(([alt,an,ig])=>an.forEach((r,h)=>r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1)return;const nx=dz/L,nz=-dx/L,q=(p,o,y)=>[p[0]+nx*o,y,p[1]+nz*o];
   if(ig!=1&&ig!=3){cuad(zoc,q(b,.05,0),q(a,.05,0),q(a,.05,3.1),q(b,.05,3.1),[0,0,L/12,1]);if(!h)paredes.push([a,dx/L,dz/L,L,nx,nz])}
   cuad(cor,q(b,.4,alt-.45),q(a,.4,alt-.45),q(a,.4,alt+.2),q(b,.4,alt+.2));cuad(cor,q(b,.4,alt+.2),q(a,.4,alt+.2),q(a,0,alt+.2),q(b,0,alt+.2));if(!ig&&alt<22)cuad(ale,q(b,.8,alt+.22),q(a,.8,alt+.22),q(a,0,alt+.75),q(b,0,alt+.75),[0,0,L/5,.25])})));
  const portal=tex(1024,256,(g,w,h)=>{ruido('#b9a586',5000)(g,w,h);g.fillStyle='#5d4c3455';for(let y=40;y<h;y+=36)g.fillRect(0,y,w,2);g.fillStyle='#8d785a';g.fillRect(0,0,w,18);
   for(let i=0;i<4;i++){const x=i*256+128;g.fillStyle='#6f5c41';g.beginPath();g.arc(x,120,74,Math.PI,0);g.lineTo(x+74,h);g.lineTo(x-74,h);g.fill();
    g.fillStyle=['#3b2a1d','#2d3f49','#28483a','#55585c'][i];g.beginPath();g.arc(x,120,60,Math.PI,0);g.lineTo(x+60,h);g.lineTo(x-60,h);g.fill();g.fillStyle='#0005';for(let k=-48;k<60;k+=24)g.fillRect(x+k,110,3,h)}},1,1);
  malla(zoc,std({map:portal,roughness:.9,side:T.DoubleSide}));
  malla(ale,std({map:M.teja.map,bumpMap:M.teja.map,bumpScale:.12,roughness:.85,side:T.DoubleSide}),true);
  malla(cor,std({color:0xcdb892,roughness:.9,side:T.DoubleSide}),true);
   {const L_=P.e.filter(([alt,an,ig],n)=>ig!=1&&ig!=3&&alt>=15&&an[0].length>3&&n%2),im=new T.InstancedMesh(new T.BoxGeometry(3.2,2.6,3.2),std({color:0xd8cbb0,roughness:1}),L_.length),o=new T.Object3D();
   L_.forEach(([alt,an],n)=>{const r=an[0],cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length;o.position.set((cx+r[0][0])/2,alt+1.3,(cz+r[0][1])/2);o.updateMatrix();im.setMatrixAt(n,o.matrix)});im.frustumCulled=false;scene.add(im)}
  /* comercios: cada uno en la fachada más cercana a su punto en OpenStreetMap */
  const COL=['#7a1f1f','#0f6b3c','#123a6b','#a65a00','#2b2b30'];
  const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;const g=atlas.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  const escaparate=tex(256,160,(g,w,h)=>{g.fillStyle='#2a2420';g.fillRect(0,0,w,h);const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#9fc6d6');d.addColorStop(.5,'#35505c');d.addColorStop(1,'#1b262c');g.fillStyle=d;g.fillRect(10,10,150,140);g.fillRect(174,10,72,150);g.fillStyle='#ffd99a66';g.fillRect(24,80,40,60);g.fillRect(88,96,56,44)});
  const rot=nuevo(),esc_=nuevo(),toldos=COL.map(nuevo),puestos=[];
  P.s.forEach(([sx,sz,nom,c],n)=>{if(n>=368||/^(Plaça|Carrer|Avinguda|Passeig|Parc) /.test(nom))return;let m=16,w=null;for(const[a,ux,uz,L,nx,nz]of paredes){if(L<3.5)continue;const t=Math.max(1.8,Math.min(L-1.8,(sx-a[0])*ux+(sz-a[1])*uz)),e=Math.hypot(sx-a[0]-ux*t,sz-a[1]-uz*t);if(e<m){m=e;w=[a,ux,uz,L,nx,nz,t]}}
   if(!w)return;const[a,ux,uz,L,nx,nz,t0]=w,an=Math.min(4.4,L-.2);
   const t=[0,4.6,-4.6,9.2,-9.2].map(d=>t0+d).find(t=>t>=an/2&&t<=L-an/2&&!puestos.some(q=>Math.hypot(q[0]-a[0]-ux*t,q[1]-a[1]-uz*t)<4.3));if(t==null)return;
   const cx=a[0]+ux*t,cz=a[1]+uz*t;puestos.push([cx,cz]);const q=(s,o,y)=>[cx+ux*s+nx*o,y,cz+uz*s+nz*o],h=an/2;
   const px=(n%8)*256,py=Math.floor(n/8)*44;g.fillStyle=COL[c];g.fillRect(px,py,256,44);g.fillStyle='#fff';g.font='700 26px system-ui,sans-serif';g.fillText(nom,px+128,py+23,244);
   cuad(rot,q(h,.16,2.75),q(-h,.16,2.75),q(-h,.16,3.5),q(h,.16,3.5),[px/2048,1-(py+43)/2048,(px+256)/2048,1-(py+1)/2048]);
   cuad(esc_,q(h,.1,0),q(-h,.1,0),q(-h,.1,2.7),q(h,.1,2.7));
   if(c==0||c==3||c==4&&n%2)cuad(toldos[c],q(h,1.1,2.35),q(-h,1.1,2.35),q(-h,.12,2.75),q(h,.12,2.75))});
  const ta=new T.CanvasTexture(atlas);ta.anisotropy=R.capabilities.getMaxAnisotropy();
  malla(rot,new T.MeshBasicMaterial({map:ta,side:T.DoubleSide}));
  malla(esc_,std({map:escaparate,roughness:.3,side:T.DoubleSide,emissive:0x332a1c}));
  toldos.forEach((d,i)=>{if(d.p.length)malla(d,std({color:new T.Color(COL[i]),roughness:1,side:T.DoubleSide}),true)});
  /* campanarios y nombres de los edificios singulares */
  const piedra=std({color:0xc7a873,roughness:.95}),hueco=mat(0x2a241d);
  for(const[hx,hz,nom,y,ig,i]of P.h){
   if(ig){const r=P.e[i][1][0],cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length,bx=r[0][0]+(cx-r[0][0])*.22,bz=r[0][1]+(cz-r[0][1])*.22,h=y-4;
    box(scene,4.4,h,4.4,piedra,bx,h/2,bz);box(scene,4.5,2.4,1.4,hueco,bx,h-2,bz);box(scene,1.4,2.4,4.5,hueco,bx,h-2,bz);const c=new T.Mesh(new T.ConeGeometry(3.3,4,4),piedra);c.position.set(bx,h+2,bz);c.rotation.y=Math.PI/4;scene.add(c)}}
 }
 /* estaciones de Plaza de España: tejados, frontones con reloj, rótulos, vías, tren de madera y acceso Intermodal */
 {const piedra=std({color:0xf1e6cf,roughness:.9}),ocre=std({color:0xd8a75a,roughness:.9}),teja=std({color:0xc4875a,roughness:1,side:T.DoubleSide,flatShading:true}),
   metal=std({color:0x3b444c,metalness:.6,roughness:.4}),cristal=std({color:0x8fc3d6,transparent:true,opacity:.5,roughness:.1,metalness:.3}),madera=std({color:0x6e3b1f,roughness:.55}),latón=std({color:0xc9a24a,metalness:.7,roughness:.35});
  const letrero=(txt,an,al,fondo,color)=>new T.Mesh(new T.PlaneGeometry(an,al),new T.MeshBasicMaterial({map:tex(1024,Math.round(1024*al/an),(g,w,h)=>{g.fillStyle=fondo;g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=6;g.strokeRect(8,8,w-16,h-16);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='700 '+Math.round(h*.52)+'px Georgia,serif';g.fillText(txt,w/2,h/2,w-50)})}));
  const reloj=tex(256,256,(g)=>{g.fillStyle='#fbf7ec';g.fillRect(0,0,256,256);g.strokeStyle='#222';g.lineWidth=8;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(128+Math.cos(a)*94,128+Math.sin(a)*94);g.lineTo(128+Math.cos(a)*114,128+Math.sin(a)*114);g.stroke()}g.lineWidth=12;g.beginPath();g.moveTo(128,50);g.lineTo(128,128);g.lineTo(78,100);g.stroke()});
  [[4,'ESTACIÓ DE MALLORCA'],[6,'FERROCARRIL DE SÓLLER'],[58,'']].forEach(([i,nom])=>{const[alt,an]=P.e[i],r=an[0],cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length;
   /* tejado inclinado */
   const pos=[],ar=q=>[cx+(q[0]-cx)*.55,alt+2.4,cz+(q[1]-cz)*.55];r.forEach((a,j)=>{const b=r[(j+1)%r.length],A=[a[0],alt+.2,a[1]],B=[b[0],alt+.2,b[1]];pos.push(...A,...B,...ar(b),...A,...ar(b),...ar(a))});
   const gt=new T.BufferGeometry();gt.setAttribute('position',new T.Float32BufferAttribute(pos,3));gt.computeVertexNormals();const tj=new T.Mesh(gt,teja);tj.castShadow=true;scene.add(tj);
   if(!nom)return;
   let mejor=null,nota=0;r.forEach((a,j)=>{const b=r[(j+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,px=340-mx,pz=40-mz,v_=L*(.3+Math.max(0,(nx*px+nz*pz)/Math.hypot(px,pz)));if(v_>nota){nota=v_;mejor={a,b,L,nx,nz,mx,mz}}});
   const{a,L,nx,nz,mx,mz}=mejor,F=new T.Group();F.position.set(mx,0,mz);F.rotation.y=Math.atan2(nx,nz);scene.add(F);
   const an_=Math.min(10,L*.7);
   /* cuerpo central con frontón, reloj y pilastras */
   box(F,an_,alt+1,.5,piedra,0,(alt+1)/2,.25);box(F,an_+.6,.45,.9,piedra,0,alt+1.2,.35);
   const fr=new T.Shape();fr.moveTo(-an_/2,0);fr.lineTo(an_/2,0);fr.lineTo(0,2.6);const fm=new T.Mesh(new T.ExtrudeGeometry(fr,{depth:.45,bevelEnabled:false}),piedra);fm.position.set(0,alt+1.4,.15);fm.castShadow=true;F.add(fm);
   const rj=new T.Mesh(new T.CircleGeometry(.8,32),new T.MeshBasicMaterial({map:reloj}));rj.position.set(0,alt+2.4,.62);F.add(rj);
   for(const q of[-.5,-.18,.18,.5]){box(F,.5,alt,.4,ocre,q*an_,alt/2,.6);box(F,.8,.3,.55,piedra,q*an_,alt-.2,.62)}
   for(const q of[-.34,0,.34]){box(F,an_*.2,3.2,.1,madera,q*an_,1.6,.52);const ar_=new T.Mesh(new T.CircleGeometry(an_*.1,20,0,Math.PI),cristal);ar_.position.set(q*an_,3.2,.6);F.add(ar_)}
   const lt=letrero(nom,an_*.92,1.1,'#f6efdc','#5a2a16');lt.position.set(0,alt-1.3,.86);F.add(lt);
   /* marquesina de hierro y farolas */
   box(F,Math.min(L,22),.14,2.4,metal,0,4.5,1.7);for(const q of[-1,1]){const x_=q*(an_/2+.6);cil(F,.07,3.6,metal,x_,1.8,2.2);box(F,.4,.5,.4,LUZ,x_,3.75,2.2)}});
  /* vías del tren de Sóller */
  const tramos=[];for(const v_ of P.via)for(let i=1;i<v_.length;i++){const a=v_[i-1],b=v_[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>.5&&Math.abs(a[0])<P.r&&Math.abs(a[1])<P.r)tramos.push([a,b,L,Math.atan2(b[0]-a[0],b[1]-a[1])])}
  const inst=(geo,m_,lista)=>{const im=new T.InstancedMesh(geo,m_,lista.length),o=new T.Object3D();lista.forEach(([x_,z_,g_,sz],i)=>{o.position.set(x_,.07,z_);o.rotation.y=g_;o.scale.z=sz;o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;scene.add(im)};
  const rieles=[],trav=[];for(const[a,b,L,g_]of tramos){for(const q of[-.46,.46])rieles.push([(a[0]+b[0])/2+Math.cos(g_)*q,(a[1]+b[1])/2-Math.sin(g_)*q,g_,L]);for(let d_=0;d_<L;d_+=.8)trav.push([a[0]+(b[0]-a[0])*d_/L,a[1]+(b[1]-a[1])*d_/L,g_,1])}
  /* raíles y traviesas: ahora en vias.js */
  /* tren histórico parado junto al andén (sobre el tramo largo más cercano) */
  const cerca=tramos.filter(t=>t[2]>9).sort((p_,q)=>Math.hypot(p_[0][0]-345,p_[0][1]-160)-Math.hypot(q[0][0]-345,q[0][1]-160))[0];
  if(0){const[a,b,L,g_]=cerca,n=Math.max(1,Math.min(3,Math.floor(L/9.5)));for(let i=0;i<n;i++){const t=(i*9.5+4.8)/L,V=new T.Group();V.position.set(a[0]+(b[0]-a[0])*t,0,a[1]+(b[1]-a[1])*t);V.rotation.y=g_;scene.add(V);
     box(V,2.3,.35,8.8,metal,0,.75,0);box(V,2.4,1.2,8.4,madera,0,1.5,0);box(V,2.2,1,8,cristal,0,2.6,0);for(let z_=-4;z_<=4;z_+=1.14)box(V,2.42,1,.16,madera,0,2.6,z_);box(V,2.5,.28,8.7,piedra,0,3.24,0);box(V,2.44,.08,8.45,latón,0,2.12,0);
     for(const x_ of[-.8,.8])for(const z_ of[-3.2,-2.2,2.2,3.2])cil(V,.4,.18,metal,x_,.45,z_,'x');
     const c_=Math.cos(g_),s_=Math.sin(g_),E_=(u,w)=>[V.position.x+u*c_+w*s_,V.position.z-u*s_+w*c_],q=[E_(-1.2,-4.4),E_(1.2,-4.4),E_(1.2,4.4),E_(-1.2,4.4)];q.forEach((e,j)=>pared(...e,...q[(j+1)%4],3.3))}}
  /* acceso acristalado a la Estación Intermodal */
  const I_=new T.Group();I_.position.set(336,0,95);scene.add(I_);box(I_,9,3.2,4.5,cristal,0,1.6,0);for(let x_=-4.5;x_<=4.5;x_+=1.5)for(const z_ of[-2.25,2.25])box(I_,.1,3.2,.1,metal,x_,1.6,z_);box(I_,10.5,.3,6,metal,0,3.4,0);
  for(const[z_,g_]of[[3.05,0],[-3.05,Math.PI]]){const l=letrero('ESTACIÓ INTERMODAL',7,.8,'#0b4f8a','#ffffff');l.position.set(0,3.95,z_);l.rotation.y=g_;I_.add(l)}
  [[-4.5,-2.25],[4.5,-2.25],[4.5,2.25],[-4.5,2.25]].forEach((e,j,q)=>pared(336+e[0],95+e[1],336+q[(j+1)%4][0],95+q[(j+1)%4][1],3.4))
 }
 
 /* límites del mapa */
 P.z.forEach((a,i)=>pared(...a,...P.z[(i+1)%P.z.length],1e3));
 /* árboles (sin los que caían en la calzada) */
 P.t=P.t.filter(([x,z])=>!(d=>o=>d>2&&d<108&&o>.2&&o<6.3)((x-302)*.671+(z+16)*.741)(-(x-302)*.741+(z+16)*.671)&&!P.c.some(([p,an,t])=>t!=2&&p.some((b,i)=>{if(!i)return false;const a=p[i-1],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)<an/2+.3})));
/* MOBILIARIO DE PALMA: banco de listones y papelera negra con cenicero. Todo apoyado en y=0 */
{const mad=std({color:0x7b4a27,roughness:.75}),hie=std({color:0x222528,metalness:.6,roughness:.45}),negro=std({color:0x121314,metalness:.55,roughness:.4}),gris=std({color:0x9a9da0,metalness:.8,roughness:.35});
 const B=(w,h,d)=>new T.BoxGeometry(w,h,d),C=(a,b,h)=>new T.CylinderGeometry(a,b,h,18),banco=[],pap=[];
 for(const z of[-.16,-.03,.1,.23])banco.push([B(1.9,.045,.11),mad,0,.47,z]);
 for(const y of[.63,.77,.91])banco.push([B(1.9,.11,.04),mad,0,y,-.23]);
 for(const x of[-.82,.82])banco.push([B(.07,.45,.07),hie,x,.225,.24],[B(.07,.97,.07),hie,x,.485,-.27],[B(.07,.06,.56),hie,x,.42,-.01],[B(.07,.05,.58),hie,x,.69,0],[B(.06,.24,.06),hie,x,.56,.24],[B(.13,.025,.13),hie,x,.012,.24],[B(.13,.025,.13),hie,x,.012,-.27]);
 pap.push([C(.19,.21,.04),negro,0,.02,0],[C(.055,.055,.22),negro,0,.14,0],[C(.24,.21,.66),negro,0,.57,0],[C(.25,.25,.04),gris,0,.82,0],[C(.255,.255,.05),negro,0,.9,0],
  [C(.025,.025,.14),negro,-.19,.98,0],[C(.025,.025,.14),negro,.19,.98,0],[C(.27,.27,.05),negro,0,1.06,0],[C(.15,.15,.04),gris,0,1.1,0],[C(.035,.035,.02),negro,0,1.125,0]);
 window.poner2=(piezas,sitios,y0=0)=>{if(!sitios.length)return;const o=new T.Object3D();for(const[geo,m,x,y,z]of piezas){const im=new T.InstancedMesh(geo,m,sitios.length);
   sitios.forEach(([a,b,g],i)=>{const c=Math.cos(g||0),n=Math.sin(g||0);o.position.set(a+x*c+z*n,y0+y,b-x*n+z*c);o.rotation.y=g||0;o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.castShadow=im.receiveShadow=true;scene.add(im)}};
 window.BANCO=banco;window.PAPELERA=pap;}
 /* AMBIENTE: monumento a Jaume I, palmeras, farolas, terrazas, bancos, contenedores y bicis */
{const std_=(c,o)=>std(Object.assign({color:c,roughness:.85},o));
 const pied=std_(0xbfa47a),bronce=std_(0x3f4f43,{metalness:.7,roughness:.45}),hierro=std_(0x25292d,{metalness:.6,roughness:.5}),
  agua=std_(0x4f97a8,{roughness:.15,metalness:.3}),hoja=std_(0x4f7a2c,{flatShading:true}),tronco=std_(0x8a6a48),
  luz=new T.MeshBasicMaterial({color:0xffe2a6}),madera=std_(0x7a4a26),lona=std_(0xefe6d2),verde=std_(0x2f6b3f),azul=std_(0x1f5f9e),amarillo=std_(0xe0b31c);
 const dentroPoli=(x,z,r)=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
 const edificios=P.e.map(e=>e[1][0]),usados=[];
 /* libre = fuera de calzada, de edificios y de otros objetos */
 const libre=(x,z,m)=>!(d=>o=>d>2&&d<108&&o>.2&&o<6.3)((x-302)*.671+(z+16)*.741)(-(x-302)*.741+(z+16)*.671)&&Math.abs(x)<P.r-5&&Math.abs(z)<P.r-5
  &&!P.c.some(([p,an,t])=>t!=2&&p.some((b,i)=>{if(!i)return false;const a=p[i-1],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)<an/2+m}))
  &&Math.hypot(x+240.5,z+250)>33&&!edificios.some(r=>dentroPoli(x,z,r))&&!usados.some(q=>Math.hypot(q[0]-x,q[1]-z)<m+q[2]);
 const solido_=(x,z,r,alt)=>{const q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[x+a,z+b]);q.forEach((a,i)=>pared(...a,...q[(i+1)%4],alt))};
 /* objetos repetidos: cada pieza es [geometría, material, x, y, z] y se dibuja instanciada */
 const poner=(piezas,sitios)=>{if(!sitios.length)return;const o=new T.Object3D(),h=new T.Object3D();o.add(h);
  for(const[geo,m,x=0,y=0,z=0,rx=0,ry=0]of piezas){const im=new T.InstancedMesh(geo,m,sitios.length);h.position.set(x,y,z);h.rotation.set(rx,ry,0,'YXZ');
   sitios.forEach(([a,b,g],i)=>{o.position.set(a,0,b);o.rotation.y=g||0;o.updateMatrixWorld(true);im.setMatrixAt(i,h.matrixWorld)});im.frustumCulled=false;im.castShadow=true;scene.add(im)}};
 const C=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||10),B=(w,h,d)=>new T.BoxGeometry(w,h,d);
 /* Jaume I (E. Clarassó, 1927), en 39°34'32"N 2°39'13"E; pedestal de sillares de la muralla */
 {const X=378,Z=17,M=new T.Group();M.position.set(X,0,Z);M.rotation.y=Math.PI;scene.add(M);
  cil(M,4.6,.6,pied,0,.3,0);cil(M,4.2,.1,agua,0,.62,0);
  for(let i=0;i<6;i++)box(M,2.8-i*.08,.68,4-i*.08,pied,0,.95+i*.7,0);box(M,2.9,.25,4.1,pied,0,5.15,0);
  const p=(geo,x,y,z,rx)=>{const o=new T.Mesh(geo,bronce);o.position.set(x,y,z);o.rotation.x=rx||0;o.castShadow=true;M.add(o)};
  p(new T.SphereGeometry(1,16,12).scale(.62,.7,1.35),0,6.85,0);
  p(C(.25,.42,1.5),0,7.6,1.15,.65);p(B(.4,.45,.95),0,8.15,1.75,.45);
  for(const x of[-.33,.33]){p(C(.14,.11,1.55),x,5.95,-.85);p(C(.14,.11,1.55),x,x<0?5.95:6.3,.95,x<0?0:-.8)}
  p(C(.3,.08,1.3),0,6.6,-1.5,.6);
  p(C(.27,.36,1.2),0,8.1,-.1);p(new T.SphereGeometry(.27,12,10),0,8.95,-.1);p(C(.2,.28,.22,8),0,9.22,-.1);
  p(C(.04,.04,3),.6,8.8,.2);p(B(.04,.6,.9),.6,9.9,-.25);
  solido_(X,Z,4.6,6);usados.push([X,Z,6])}
 /* palmeras datileras en la Plaça d'Espanya */
 const palmas=[];for(let r=9;r<=42&&palmas.length<28;r+=8)for(let i=0;i<14&&palmas.length<28;i++){const x=378+Math.cos(i*.449+r)*r,z=17+Math.sin(i*.449+r)*r;if(libre(x,z,2.5)){palmas.push([x,z,i]);usados.push([x,z,2.5]);solido_(x,z,.35,6)}}
 const fronda=new T.ConeGeometry(.55,3.4,4).scale(1,1,.15).rotateX(Math.PI/2).translate(0,0,1.7);
 window.palmas=palmas;
 /* mobiliario a lo largo de las calles */
 const farolas=[],cont=[];let n=0;
 for(const[p,an,t]of P.c)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(t==2)continue;
  for(let d=8;d<L;d+=28){const s=n++%2?1:-1,o=s*(an/2+1),x=a[0]+dx*d/L-dz/L*o,z=a[1]+dz*d/L+dx/L*o,g=Math.atan2(dx,dz);
   {const a=x-298.55,b=z+10.08,qd=-.865*a-.502*b,qo=.502*a-.865*b;if(qd>-30&&qd<102&&Math.abs(qo)<3)continue}if(!libre(x,z,.6))continue;usados.push([x,z,1]);(n%11?farolas:cont).push([x,z,g])}}
 poner([[C(.07,.11,4.6,8),hierro,0,2.3],[C(.28,.16,.45,6),luz,0,4.75],[C(.02,.36,.22,6),hierro,0,5.08]],farolas);
 window.cont=cont;
 /* terrazas junto a locales de comida y bancos en plazas y parques */
 const mesas=[];for(const[sx,sz,,c]of P.s){if(c!=0&&c!=4||mesas.length>=90)continue;for(let i=0;i<8;i++){const x=sx+Math.cos(i*.785)*3,z=sz+Math.sin(i*.785)*3;if(libre(x,z,1.3)){mesas.push([x,z]);usados.push([x,z,1.4]);break}}}
 poner([[C(.04,.04,2.3,6),hierro,0,1.15],[new T.ConeGeometry(1.35,.5,8),lona,0,2.45],[C(.45,.45,.06),hierro,0,.75],...[-.85,.85].flatMap(x=>[[B(.45,.08,.45),madera,x,.48],[B(.08,.5,.45),madera,x*1.22,.75]])],mesas);
 const bancos=[];for(const[t,an]of P.a){if(t!='peaton'&&t!='verde')continue;const r=an[0],cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length;
  r.forEach((a,i)=>{const x=a[0]+(cx-a[0])*.12,z=a[1]+(cz-a[1])*.12;if(i%2==0&&bancos.length<80&&libre(x,z,1.2)){bancos.push([x,z,Math.atan2(cx-x,cz-z)]);usados.push([x,z,1.3])}})}
 window.poner2(window.BANCO,bancos);
 /* estación de bicis junto a la plaza */
 const bicis=[];for(let r=10;r<60&&bicis.length<8;r+=5)for(let i=0;i<20;i++){const x=355+Math.cos(i*.314)*r,z=60+Math.sin(i*.314)*r;if(bicis.length<8&&libre(x,z,1)){bicis.push([x,z,0]);usados.push([x,z,.5])}}
 const aro=new T.TorusGeometry(.33,.04,6,16).rotateY(Math.PI/2);
 poner([[aro,hierro,0,.37,-.55],[aro,hierro,0,.37,.55],[B(.07,.07,1),azul,0,.65],[B(.07,.5,.07),azul,0,.65,-.25],[B(.45,.05,.07),hierro,0,1,.45],[B(.12,1,.12),hierro,0,.5,.95]],bicis);
 window.libre=libre;window.usados=usados;window.farolas=farolas;window.ambiente={palmas:palmas.length,farolas:farolas.length,contenedores:cont.length,terrazas:mesas.length,bancos:bancos.length,bicis:bicis.length};
}
 /* ZONA KML (lat 39.57138-39.58022, lon 2.652057-2.664381): pasos de cebra, semáforos y arbolado de avenida */
{const enZona=(x,z)=>x>-544&&x<514&&z>-452&&z<530,libre=window.libre,usados=window.usados,calles=P.c.filter(c=>c[2]!=2);
 const dentro_=(x,z,r)=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
 const lote=(geo,m,l,color)=>{if(!l.length)return;const im=new T.InstancedMesh(geo,m,l.length),o=new T.Object3D(),c=new T.Color();l.forEach((q,i)=>{o.position.set(q[0],q[3]||0,q[1]);o.rotation.y=q[2]||0;o.updateMatrix();im.setMatrixAt(i,o.matrix);if(color)im.setColorAt(i,c.setHex(color(i)))});im.frustumCulled=false;im.castShadow=true;scene.add(im)};
 /* cruces: nodos donde confluyen tres o más tramos */
 const nodos=new Map();
 for(const[p,an,t]of calles)p.forEach((q,i)=>{const k_=Math.round(q[0])+','+Math.round(q[1]),n=nodos.get(k_)||nodos.set(k_,{x:q[0],z:q[1],brazos:[]}).get(k_);for(const s of[-1,1])if(p[i+s])n.brazos.push({p,i,s,an,t})});
 const cruces=[...nodos.values()].filter(n=>n.brazos.length>2&&enZona(n.x,n.z));
 const cebra=[],hechos=[],semaforos=[],detencion=[];
 for(const n of cruces)for(const b of n.brazos){let d=Math.max(...n.brazos.map(q=>q.an))/2+2.8,i=b.i,a=b.p[i],c=b.p[i+b.s],L;
  while(c&&(L=Math.hypot(c[0]-a[0],c[1]-a[1]))<d){d-=L;i+=b.s;a=c;c=b.p[i+b.s]}
  if(!c)continue;const ux=(c[0]-a[0])/L,uz=(c[1]-a[1])/L,x=a[0]+ux*d,z=a[1]+uz*d,g=Math.atan2(ux,uz);
  if(hechos.some(q=>Math.hypot(q[0]-x,q[1]-z)<9))continue;hechos.push([x,z]);
  {const nb=Math.max(2,Math.floor((b.an-.3)/1));for(let k=0;k<nb;k++){const o=k-(nb-1)/2;cebra.push([x+uz*o,z-ux*o,g,.085])}
   /* solo el carril que llega al cruce (circulación por la derecha) */
   const sx_=x+ux*3,sz_=z+uz*3,o=b.t?0:b.an/4;
   if(!b.t||b.s<0)detencion.push([sx_+uz*o,sz_-ux*o,g,.085,(b.t?b.an:b.an/2)-.3])}
  if(b.an>=9){const o=b.an/2+.7,sx=x+uz*o,sz=z-ux*o;if(libre(sx,sz,.4)){semaforos.push([sx,sz,g]);usados.push([sx,sz,.8])}}}
 const pintura=std({color:0xe9e7de,roughness:.9,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16});
 lote(new T.BoxGeometry(.5,.012,4),pintura,cebra);
 for(const q of detencion){const m=new T.Mesh(new T.BoxGeometry(q[4],.012,.4),pintura);m.position.set(q[0],q[3],q[1]);m.rotation.y=q[2];scene.add(m)}
 const negro=std({color:0x1c1f22,roughness:.6});
 lote(new T.CylinderGeometry(.08,.1,3.4,8).translate(0,1.7,0),negro,semaforos);lote(new T.BoxGeometry(.34,.95,.3).translate(0,3.7,0),negro,semaforos);
 [[0x4a0d0a,4],[0x4a3506,3.7],[0x2bff7a,3.4]].forEach(([c,y])=>lote(new T.SphereGeometry(.11,10,8).translate(0,y,.14),new T.MeshBasicMaterial({color:c}),semaforos));
 /* plátanos de sombra en las aceras de las avenidas */
 const platanos=[];
 for(const[p,an]of calles){if(an<9)continue;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  for(let d=10;d<L;d+=13)for(const s of[-1,1]){const o=s*(an/2+2),x=a[0]+ux*d-uz*o,z=a[1]+uz*d+ux*o;if(platanos.length<320&&enZona(x,z)&&libre(x,z,1.2)){platanos.push([x,z,d]);usados.push([x,z,2.5])}}}}
 window.platanos=platanos;
 window.zonaKML={cebras:hechos.length,semaforos:semaforos.length,platanos:platanos.length};
}
/* PARC DE LES ESTACIONS (según foto): vela blanca, pilares, paseo arbolado, pabellones turquesa y juegos */
{const S=[266,117],ux=-.73,uz=.683,giro=Math.atan2(ux,uz),W=(o,d)=>[S[0]+ux*d-uz*o,S[1]+uz*d+ux*o];
 const zonas=P.a.filter(([t])=>t=='verde').map(q=>q[1][0]);
 const en=([x,z])=>zonas.some(r=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s});
 const vale=(o,d,m)=>{const q=W(o,d);return en(q)&&window.libre(q[0],q[1],m||1)};
 const mat=(color,x)=>std(Object.assign({color,roughness:.9},x)),blanco=mat(0xf1f0ea),turq=mat(0x5fb3b0,{roughness:.2,metalness:.35}),rojo=mat(0xa4503c),tronco=mat(0x6d5a45),verdes=[mat(0x5c9a34,{flatShading:true}),mat(0x3f7a2c,{flatShading:true})];
 const lote=(geo,m,l)=>{if(!l.length)return;const im=new T.InstancedMesh(geo,m,l.length),o=new T.Object3D();l.forEach(([p,e=1],i)=>{o.position.set(p[0],0,p[1]);o.rotation.y=giro;o.scale.setScalar(e);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.castShadow=true;scene.add(im)};
 const solido=([x,z],a,b,h)=>{const q=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,w])=>[x+u*Math.cos(giro)+w*Math.sin(giro),z-u*Math.sin(giro)+w*Math.cos(giro)]);q.forEach((e,i)=>pared(...e,...q[(i+1)%4],h))};
 /* paseos claros, por tramos para no salirse del parque */
 const camino=[],paso_=mat(0xd9d4c6,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});
 for(let d=14;d<230;d+=4){if(vale(0,d))camino.push([W(0,d)]);for(const o of[-24,24])if(vale(o,d))camino.push([W(o,d),.5])}
 lote(new T.BoxGeometry(9,.02,4.2).translate(0,.08,0),paso_,camino);
 /* alineaciones de árboles, bosquete del fondo y arbustos */
 const copas=[[],[]],pies=[],mata=[];
 const arbol=(o,d,e,k)=>{if(!vale(o,d,.5))return;const p=W(o,d);(window.delParque||(window.delParque=[])).push(p);solido(p,.3,.3,2)};
 for(let d=28;d<140;d+=5.5)for(const o of[-8.5,8.5])arbol(o,d,1,0);
 for(let d=160;d<215;d+=6)for(let o=8;o<40;o+=6)for(const s of[-1,1])arbol(o*s,d,1.15,0);
 for(let i=0;i<260;i++){const d=22+(i*47.7)%190,o=(i%2?1:-1)*(11+(i*17.3)%30);if(Math.abs(Math.abs(o)-24)>4&&vale(o,d))mata.push([W(o,d),.5+(i%5)*.22])}
 lote(new T.IcosahedronGeometry(1,1).scale(1,.7,1).translate(0,.6,0),verdes[1],mata);
 /* cerramiento de pilares blancos */
 const pil=[];for(let d=14;d<200;d+=5)for(const o of[-46,46])if(vale(o,d,.5)){const p=W(o,d);pil.push([p]);solido(p,.4,.4,3)}
 lote(new T.BoxGeometry(.7,3,.7).translate(0,1.5,0),blanco,pil);
 /* pabellones de vidrio turquesa */
 const pab=[[30,17],[58,32],[75,-18],[95,15],[112,-34],[130,30],[142,-14],[52,-33]].map(([d,o])=>vale(o,d,2)?[W(o,d)]:null).filter(Boolean);
 lote(new T.BoxGeometry(3.6,3,5).translate(0,1.5,0),turq,pab);lote(new T.BoxGeometry(4,.2,5.4).translate(0,3.1,0),blanco,pab);pab.forEach(([p])=>solido(p,1.8,2.5,3.2));
 /* zona de juegos */
 if(vale(31,40,2)){const j=[[W(31,40)]];lote(new T.CylinderGeometry(9,9,.05,28).translate(0,.1,0),rojo,j);lote(new T.BoxGeometry(2.4,2.4,2.4).translate(0,1.9,0),tronco,j);lote(new T.ConeGeometry(2.2,1.6,4).rotateY(Math.PI/4).translate(0,3.9,0),rojo,j);solido(j[0][0],1.3,1.3,3)}
}
/* PARADAS EMT según el plano facilitado; colocadas en la acera más cercana */
{const metal=std({color:0x737a80,metalness:.7,roughness:.35}),vidrio=std({color:0xa9d3e0,transparent:true,opacity:.35,roughness:.05,metalness:.2,side:T.DoubleSide}),madera=std({color:0x8a5a32,roughness:.7});
 const cartel=(an,al,w,h,pinta)=>new T.Mesh(new T.PlaneGeometry(an,al),new T.MeshBasicMaterial({map:tex(w,h,pinta),side:T.DoubleSide}));
 const txt=(g,t,x,y,px,c)=>{g.fillStyle=c;g.font='800 '+px+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,g.canvas.width-16)};
 /* [número, líneas, x, y en el plano facilitado]; el juego está girado 180°, ~0,37 m por píxel */
 [[110,'',95,111],[390,'',118,165],[1320,'',170,138],[559,'L11 · L23',325,99],[1078,'',300,297],[295,'',316,320],[219,'',343,350],[598,'A1',232,367],[455,'L23 · L25 · L35',272,406],[2,'',373,393],[1994,'',418,419],[404,'',520,497],[1139,'L1 · L6 · L8',461,530]]
 .forEach(([num,lineas,px_,py_])=>{const tx=460-.37*px_,tz=171-.37*py_,nombre="Plaça d'Espanya";
  const op=[];for(const[p,an,t]of P.c){if(t==2)continue;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;
    for(let d=0;d<=L;d+=1)for(const s of[1,-1]){const nx=-dz/L*s,nz=dx/L*s,o=an/2+1.7,x=a[0]+dx/L*d+nx*o,z=a[1]+dz/L*d+nz*o,r=Math.hypot(x-tx,z-tz);if(r<30)op.push([r,x,z,Math.atan2(-nx,-nz)])}}}
  op.sort((a,b)=>a[0]-b[0]);const q=op.find(c=>window.libre(c[1],c[2],1.3))||op.find(c=>window.libre(c[1],c[2],.2));if(!q)return;const[,x,z,g_]=q;
  const G=new T.Group();G.position.set(x,0,z);G.rotation.y=g_;scene.add(G);window.usados.push([x,z,3]);
  const caja=(w,h,d,m,px,py,pz)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);o.castShadow=m!==vidrio;G.add(o);return o};
  caja(4.6,.14,1.7,metal,0,2.65,0);
  for(const px of[-2.1,0,2.1])caja(.09,2.6,.09,metal,px,1.3,-.7);
  for(const px of[-1.05,1.05])caja(2,1.9,.04,vidrio,px,1.35,-.7);
  caja(2.6,.08,.42,madera,-.5,.55,-.42);for(const px of[-1.6,.6])caja(.08,.55,.3,metal,px,.27,-.42);
  const rot=cartel(4.4,.34,1024,80,(c,w,h)=>{c.fillStyle='#0a4f9e';c.fillRect(0,0,w,h);txt(c,'EMT PALMA  ·  '+nombre,w/2,h/2,48,'#fff')});rot.position.set(0,2.45,.86);G.add(rot);
  const mupi=cartel(1.2,1.75,256,384,(c,w,h)=>{c.fillStyle='#f4f6f7';c.fillRect(0,0,w,h);c.fillStyle='#0a4f9e';c.fillRect(0,0,w,70);txt(c,'Parada '+num,w/2,35,40,'#fff');txt(c,lineas,w/2,120,40,'#0a4f9e');c.strokeStyle='#c9302c';c.lineWidth=8;c.beginPath();c.moveTo(40,180);c.lineTo(216,330);c.stroke();c.fillStyle='#222';for(let i=0;i<6;i++){c.beginPath();c.arc(40+i*35,180+i*30,8,0,7);c.fill()}});
  mupi.position.set(2.1,1.35,0);mupi.rotation.y=Math.PI/2;G.add(mupi);
  /* poste con banderola */
  caja(.1,3,.1,metal,-2.8,1.5,.6);
  const ban=cartel(.75,.95,192,244,(c,w,h)=>{c.fillStyle='#0a4f9e';c.fillRect(0,0,w,h);txt(c,'EMT',w/2,45,58,'#fff');c.fillStyle='#fff';c.fillRect(12,85,w-24,70);txt(c,String(num),w/2,121,54,'#0a4f9e');txt(c,lineas,w/2,200,32,'#fff')});ban.position.set(-2.8,3.1,.6);ban.rotation.y=Math.PI/2;G.add(ban);
  const c_=Math.cos(g_),s_=Math.sin(g_),E=(u,w)=>[x+u*c_+w*s_,z-u*s_+w*c_],v_=[E(-2.3,-.85),E(2.3,-.85),E(2.3,-.5),E(-2.3,-.5)];v_.forEach((a,i)=>pared(...a,...v_[(i+1)%4],2.7));
 });
}
/* PLAÇA DE FRANCESC GARCIA I ORELL (según fotos a pie de calle y vista aérea) */
{const CX=-240.5,CZ=-250,G=new T.Group();G.position.set(CX,0,CZ);scene.add(G);
P.t=P.t.filter(([x,z])=>Math.hypot(x-CX,z-CZ)>34);
const M=(c,o)=>std(Object.assign({color:c,roughness:.9,envMapIntensity:.25},o));
const add=(g,m,x,y,z,ry)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;G.add(o);return o};
const pol=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
/* losas y adoquines: UV en metros */
const piezas=(base,tonos,fw,fh,rep)=>{const t=tex(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);for(let y=0,f=0;y<512;y+=fh,f++)for(let x=-(f%2)*fw/2,i=0;x<512;x+=fw,i++){g.fillStyle=tonos[(i*7+f*13)%tonos.length];g.fillRect(x+1,y+1,fw-2,fh-2)}},rep,rep);return t};
const corona=(a,b,y,t,capa,ini=0,largo=6.2832)=>{const g=new T.RingGeometry(a,b,128,1,ini,largo),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/4,p.getY(i)/4);
 const o=add(g,std({map:t,bumpMap:t,bumpScale:.03,roughness:.93,envMapIntensity:.2,polygonOffset:true,polygonOffsetFactor:-capa,polygonOffsetUnits:-capa*2}),0,y,0);o.rotation.x=-Math.PI/2;o.castShadow=false};
corona(33,41,.062,piezas('#55575a',['#83868a','#77797d','#8d8f91','#7d7f84'],32,16,1),9,1.78,3.578);
corona(30,33,.16,piezas('#8b857a',['#c3bcae','#b5ae9f','#cbc5b8'],64,64,1),8);
/* mitad peatonal: losas rojizas con franjas grises, sin asfalto */
const rojo=piezas('#8d5e4c',['#b97f66','#ad745c','#c18a70','#a96f59'],64,32,1);corona(33,41,.064,rojo,9,5.358,2.705);
/* tramos de arco [ini,largo] entre r0 y r1 que no pisan ninguna bocacalle */
const libres=(ini,largo,r0,r1)=>{const res=[],paso=.004;let de=null;for(let a=ini;;a+=paso){const fin=a>ini+largo,ok=!fin&&![r0,(r0+r1)/2,r1].some(r=>enCalle(CX+Math.cos(a)*r,CZ-Math.sin(a)*r));if(ok&&de===null)de=a;if(!ok&&de!==null){if(a-paso-de>.02)res.push([de,a-paso-de]);de=null}if(fin)return res}};
function enCalle(x,z){return P.c.some(c=>c[2]!=2&&!/Garcia Orell/.test(c[3])&&c[0].some((b,i)=>{if(!i)return false;const a=c[0][i-1],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)<c[1]/2+.3}))}
for(const[i,l]of libres(5.358,2.705,41,44.5))corona(41,44.5,.064,rojo,9,i,l);
for(let k=0;k<9;k++)corona(33.3,40.9,.072,piezas('#8c8c88',['#b4b3ae','#a9a8a3','#bbbab5'],48,48,1),10,5.48+k*.3,.04);
corona(26.5,30,.08,piezas('#4d6a2c',['#5c7f32','#668a39','#517228','#6f8f40'],8,8,1),9);
corona(0,26.5,.09,piezas('#96805f',['#bda784','#b09a78','#c6b291'],64,32,1),10);
/* acera exterior elevada en el tramo con tráfico, abierta en las bocacalles */
const tAc=piezas('#8b857a',['#c3bcae','#b5ae9f','#cbc5b8'],128,128,1),bord=M(0xd4d0c6),lado=M(0xc3bcae,{side:T.DoubleSide});
 for(const[i,l]of libres(1.78,3.56,41.05,44.4)){corona(41.2,44.4,.16,tAc,8,i,l);corona(41,41.25,.185,piezas('#d4d0c6',['#d4d0c6'],512,512,1),9,i,l);
  for(const[r,h]of[[41,.185],[44.4,.16]])add(new T.CylinderGeometry(r,r,h,Math.ceil(l*40),1,true,i+Math.PI/2,l),lado,0,h/2,0);
  for(const e of[i,i+l])add(new T.BoxGeometry(3.4,.16,.04),lado,Math.cos(e)*42.7,.08,-Math.sin(e)*42.7,e)}
 const canto=add(new T.TorusGeometry(33,.09,6,160),bord,0,.13,0);canto.rotation.x=Math.PI/2;
/* pilones que separan la calzada de la zona peatonal */
for(const g of[47,-92])for(let r=34;r<=41;r+=1.4){const a=g*Math.PI/180,[x,z]=pol(r,a);add(new T.CylinderGeometry(.09,.11,.9,10),M(0x222528,{metalness:.6}),x,.45,z);add(new T.SphereGeometry(.11,10,8),M(0x222528,{metalness:.6}),x,.92,z);pared(CX+x-.15,CZ+z,CX+x+.15,CZ+z,1)}
/* bordillos y murete de piedra */
const piedra=M(0xffffff,{map:piezas('#8d8068',['#c9b995','#b7a680','#d3c6a6','#a99a7a'],96,48,1)});piedra.map.repeat.set(60,1);piedra.side=T.DoubleSide;
const claro=M(0xbdb8ad);
for(const[r,h,m]of[[33,.16,claro],[30,.2,claro],[26.5,.75,piedra]])add(new T.CylinderGeometry(r,r,h,128,1,true),m===claro?M(0xbdb8ad,{side:T.DoubleSide}):m,0,h/2,0);
const borde=add(new T.TorusGeometry(26.5,.16,6,128),claro,0,.76,0);borde.rotation.x=Math.PI/2;
for(let i=0;i<64;i++){const a=i/64*6.2832,b=(i+1)/64*6.2832,p=pol(31.5,a),q=pol(31.5,b);pared(CX+p[0],CZ+p[1],CX+q[0],CZ+q[1],3)}
/* pérgola: columnas dobles, anillos y vigas radiales */
const blanco=M(0xe6e0d0,{roughness:.7}),fuste=new T.CylinderGeometry(.2,.24,3.9,14),base=new T.BoxGeometry(.6,.28,.6);
for(let i=0;i<32;i++){const a=i/32*6.2832;for(const r of[20,25]){const[x,z]=pol(r,a);add(fuste,blanco,x,2.72,z);add(base,blanco,x,.82,z,-a);add(base,blanco,x,4.74,z,-a)}}
for(const r of[20,25])for(let i=0;i<64;i++){const a=(i+.5)/64*6.2832,[x,z]=pol(r,a);add(new T.BoxGeometry(.3,.34,r*.0985),blanco,x,5.05,z,-a)}
const viga=new T.BoxGeometry(8.6,.22,.2);
for(let i=0;i<96;i++){const a=i/96*6.2832,[x,z]=pol(22.6,a);add(viga,blanco,x,5.32,z,-a)}
/* vegetación: hojas sueltas instanciadas */
const hoja=tex(128,128,g=>{for(let i=0;i<70;i++){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*52;g.fillStyle=['#fff','#ddd','#bbb','#eee'][i%4];g.beginPath();g.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d,11,6,Math.random()*3,0,7);g.fill()}});
const mHoja=new T.MeshLambertMaterial({map:hoja,alphaTest:.5,side:T.DoubleSide}),plano_=new T.PlaneGeometry(1,1),dm=new T.Object3D(),col=new T.Color();
const mata=(x,y,z,rx,ry,rz,n,tam,tonos)=>{const m=new T.InstancedMesh(plano_,mHoja,n);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*6.2832,k=.55+.5*Math.sqrt(Math.random()),s=Math.sqrt(1-u*u);
 dm.position.set(x+Math.cos(a)*s*rx*k,y+u*ry*k,z+Math.sin(a)*s*rz*k);dm.rotation.set(Math.random()*3-1.5,Math.random()*6.28,Math.random()*3);dm.scale.setScalar(tam*(.7+Math.random()*.7));dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,col.set(tonos[i%tonos.length]))}
 m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:hoja,alphaTest:.5});G.add(m)};
const FUCSIA=['#b8308f','#c9459f','#9c2780','#d661b0','#4f7a2c'],VERDE=['#3f6b28','#54802f','#6b9138'],OSCURO=['#2f4a26','#3d5a2d','#4c6a34'];
for(let i=0;i<10;i++){const a=i/10*6.2832+.25,[x,z]=pol(25.6,a);mata(x,5.3,z,2.7,1.9,2.7,800,.55,i%4==3?VERDE:FUCSIA);mata(x,2.8,z,1.1,2.4,1.1,350,.45,i%2?VERDE:FUCSIA.slice(2))}
const tronco=M(0x6e5a44);
/* cipreses altos, palmeras y arbolado interior */
for(const[x,z,h]of[[-4,-9,19],[6,-10,18],[11,4,14]]){add(new T.CylinderGeometry(.25,.45,h*.6,8),tronco,x,h*.3,z);for(let k=0;k<7;k++){const r=3.4*(1-k/8.5);mata(x,4+k*(h-4)/6.5,z,r,1.8,r,420,.8,OSCURO)}}
for(const[x,z]of[[-13,-3],[-12,6],[-7,12],[2,-15]]){add(new T.CylinderGeometry(.2,.3,7,8),tronco,x,3.5,z);for(let k=0;k<9;k++){const a=k/9*6.28;mata(x+Math.cos(a)*1.6,7.2,z+Math.sin(a)*1.6,1.8,.35,1.8,90,.6,VERDE)}}
for(const[x,z]of[[13,-5],[9,11],[0,14],[-13,-11]]){add(new T.CylinderGeometry(.2,.3,4,8),tronco,x,2,z);mata(x,5.6,z,3.3,2.2,3.3,800,.8,VERDE)}
/* parterre central rojizo */
add(new T.CylinderGeometry(7,7,.6,48),piedra,0,.3,0);mata(0,.7,0,6.6,.6,6.6,1100,.55,['#5a1f2e','#6e2b35','#4a1a2a']);
for(let i=0;i<28;i++){const a=i/28*6.2832,[x,z]=pol(28.3,a);mata(x,.35,z,1.1,.4,1.1,90,.35,VERDE)}
/* bancos y papeleras, apoyados en el pavimento */
const hierro=M(0x1f2225,{metalness:.6,roughness:.5});
const sit=(n,r,f)=>[...Array(n)].map((_,i)=>{const a=(i+f)/n*6.2832,[x,z]=pol(r,a);return[CX+x,CZ+z,Math.atan2(x,z)]});
window.poner2(window.BANCO,sit(16,22.6,.5),.09);window.poner2(window.PAPELERA,sit(8,23,.2),.09);window.poner2(window.PAPELERA,sit(6,31,.7),.16);
/* farolas de plato, como en la plaza */
const disco=new T.CylinderGeometry(.62,.12,.42,20);
for(let i=0;i<12;i++){const a=(i+.3)/12*6.2832,[x,z]=pol(31.3,a);add(new T.CylinderGeometry(.08,.11,5.4,8),hierro,x,2.7,z);add(disco,hierro,x,5.55,z);add(new T.CylinderGeometry(.58,.58,.05,20),new T.MeshBasicMaterial({color:0xfff0c8}),x,5.79,z);pared(CX+x-.12,CZ+z,CX+x+.12,CZ+z,3)}
/* placas de calle */
const placa=(txt,x,z,ry)=>{const t=tex(1024,128,g=>{g.fillStyle='#f2ead8';g.fillRect(0,0,1024,128);g.strokeStyle='#173f73';g.lineWidth=10;g.strokeRect(5,5,1014,118);g.fillStyle='#173f73';g.font='700 56px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,512,66,980)});
 add(new T.CylinderGeometry(.05,.05,2.6,8),hierro,x-CX,1.3,z-CZ);add(new T.PlaneGeometry(3.6,.45),new T.MeshBasicMaterial({map:t,side:T.FrontSide}),x-CX,2.8,z-CZ,ry)};
placa('Carrer de Francesc Barceló i Combis',-259.3,-301,3.37);placa('Plaça de Francesc Garcia i Orell',-254.5,-292,3.37);
/* arbolado del perímetro */
const dp=window.delParque||(window.delParque=[]);for(let i=0;i<34;i++){const[x,z]=pol(45,i/34*6.2832);if(window.libre(CX+x,CZ+z,1))dp.push([CX+x,CZ+z])}}
/* ÁRBOLES: mismas texturas en 3D y 2D; todo se crea al inicio y el relevo se funde en el sombreador */
{const azar=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)},todos=P.t.concat(window.platanos||[],window.delParque||[]).filter(([x,z],i,l)=>!(window.usados||[]).some(q=>q[2]==3&&Math.hypot(q[0]-x,q[1]-z)<3.2)&&!l.slice(0,i).some(q=>Math.hypot(q[0]-x,q[1]-z)<1.8)&&!P.e.some(e=>{const r=e[1][0];let s=false;for(let k=0,j=r.length-1;k<r.length;j=k++){const a=r[k],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s})).map(([x,z],i)=>({x,z,e:.85+azar(i)*.4,g:azar(i+9)*6.28}));
 /* ramillete de hojas con nervio sobre ramitas */
 const tHoja=tex(256,256,g=>{const V=['#3f6b26','#4a7a2c','#568832','#64953a'];
  g.strokeStyle='#4d4228';g.lineWidth=2;for(let i=0;i<14;i++){g.beginPath();g.moveTo(128,128);g.quadraticCurveTo(128+Math.random()*80-40,128+Math.random()*80-40,128+Math.cos(i*.45)*96,128+Math.sin(i*.45)*96);g.stroke()}
  for(let i=0;i<430;i++){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*108,l=9+Math.random()*6;g.save();g.translate(128+Math.cos(a)*d,128+Math.sin(a)*d);g.rotate(a+Math.random()*1.6-.8);
   g.fillStyle=V[i*4/430|0];g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l*.75,l,0);g.quadraticCurveTo(0,l*.75,-l,0);g.fill();g.strokeStyle='#8fb55a66';g.lineWidth=1;g.beginPath();g.moveTo(-l,0);g.lineTo(l*.8,0);g.stroke();g.restore()}});
 /* corteza de plátano de sombra: placas crema, verdosas y grises */
 const tTronco=tex(256,512,(g,w,h)=>{g.fillStyle='#8c8672';g.fillRect(0,0,w,h);const C=['#b7ae8e','#a29c7c','#777562','#c4bb9d','#8f8a6c'];
  for(let i=0;i<150;i++){const x=Math.random()*w,y=Math.random()*h,rx=6+Math.random()*22,ry=10+Math.random()*34;g.fillStyle=C[i%5];g.beginPath();for(let k=0;k<11;k++){const a=k*.571,r=.6+Math.random()*.6;g.lineTo(x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r)}g.fill()}
  for(let i=0;i<2600;i++){g.fillStyle=i%2?'#0000001c':'#ffffff18';g.fillRect(Math.random()*w,Math.random()*h,1.5,2+Math.random()*5)}});
 /* copa: la misma disposición de ramilletes para el 3D y para la silueta 2D */
 const ramos=Array.from({length:26},(_,i)=>{const a=i*2.4,r=i<6?.35:i<18?1.25:.8;return{x:Math.cos(a)*r,y:i<18?3.4+(i%5)*.4:5.1+(i%3)*.25,z:Math.sin(a)*r,a}});
 const tLejos=tex(256,356,g=>{const E=256/4.6,Y=y=>356-y*E;g.drawImage(tTronco.image,128-.3*E,Y(3.8),.6*E,3.8*E+8);
  for(const q of ramos)g.drawImage(tHoja.image,128+(q.x-1.1)*E,Y(q.y+1.1),2.2*E,2.2*E)});
 const geo=quads=>{const p=[],u=[],n=[];for(const q of quads)for(const k of[0,1,2,0,2,3]){p.push(...q[k]);u.push(k==1||k==2?1:0,k>1?1:0);n.push(0,1,0)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));return G};
 const plano=(x,y,z,a,w,h,inc)=>{const c=Math.cos(a)*w,s=Math.sin(a)*w,ix=-Math.sin(a)*inc,iz=Math.cos(a)*inc;return[[x-c-ix,y-h,z-s-iz],[x+c-ix,y-h,z+s-iz],[x+c+ix,y+h,z+s+iz],[x-c+ix,y+h,z-s+iz]]};
 const copa=geo(ramos.map((q,i)=>plano(q.x,q.y,q.z,q.a+1.3,1.1,1.1,(i%3-1)*.55)));
 const lejos=geo([0,1.57].map(a=>plano(0,3.2,0,a,2.3,3.2,0)));
 /* tronco con base ensanchada y tres ramas */
 const palos=[new T.CylinderGeometry(.15,.22,3.9,12,1,true).translate(0,1.75,0),new T.CylinderGeometry(.21,.34,.35,12,1,true).translate(0,.17,0)];
 for(let i=0;i<3;i++)palos.push(new T.CylinderGeometry(.05,.11,1.9,7,1,true).translate(0,.95,0).rotateZ(.6).rotateY(i*2.1).translate(0,3.3,0));
 const tronco=new T.BufferGeometry();{const d={position:[],normal:[],uv:[]};for(const c of palos){const G=c.toNonIndexed();for(const k in d)d[k].push(...G.attributes[k].array)}for(const k in d)tronco.setAttribute(k,new T.Float32BufferAttribute(d[k],k=='uv'?2:3))}
 /* relevo 3D ↔ 2D entre 70 y 95 m, píxel a píxel: sin saltos */
 const funde=(m,es2d)=>{m.onBeforeCompile=sh=>{sh.vertexShader='varying float vF;varying float vAlt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlt=position.y;\nvF=smoothstep(70.,95.,distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz));');
   sh.fragmentShader='varying float vF;varying float vAlt;\n'+sh.fragmentShader.replace('void main() {','void main() {\nif(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))'+(es2d?'>=':'<')+'vF)discard;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.55,1.12,smoothstep(1.,5.8,vAlt));').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
  m.customProgramCacheKey=()=>'arbol'+es2d;return m};
 const hoja=o=>std(Object.assign({alphaTest:.38,side:T.DoubleSide,roughness:1,envMapIntensity:.3},o));
 const N=900,cerca=[new T.InstancedMesh(tronco,funde(std({map:tTronco,roughness:1,envMapIntensity:.3}),false),N),new T.InstancedMesh(copa,funde(hoja({map:tHoja}),false),N)];
 cerca.forEach(m=>{m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m)});
 cerca[1].customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tHoja,alphaTest:.38});
 const o=new T.Object3D(),pon=(m,i,a)=>{o.position.set(a.x,0,a.z);o.rotation.y=a.g;o.scale.setScalar(a.e);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
 const plana=funde(hoja({map:tLejos}),true),celdas=new Map();
 for(const a of todos){const k=Math.floor(a.x/160)+','+Math.floor(a.z/160);(celdas.get(k)||celdas.set(k,[]).get(k)).push(a)}
 for(const l of celdas.values()){const m=new T.InstancedMesh(lejos,plana,l.length);l.forEach((a,i)=>pon(m,i,a));m.frustumCulled=false;scene.add(m)}
 const actualiza=()=>{const{x,z}=camera.position,l=todos.map(a=>(a.d=Math.hypot(a.x-x,a.z-z),a)).filter(a=>a.d<(MOVIL?140:215)).sort((a,b)=>a.d-b.d).slice(0,N);
  cerca.forEach(m=>{l.forEach((a,i)=>pon(m,i,a));m.count=l.length;m.instanceMatrix.needsUpdate=true})};
 actualiza();setInterval(actualiza,MOVIL?400:200);
}
/* CARTELERAS en las aceras con comercios reales de la zona (datos de OpenStreetMap) */
{let n=0;const puestas=[],marco=std({color:0x33383d,metalness:.6,roughness:.4});
 for(const[sx,sz,nom,c]of P.s){if(n>=28||Math.min(Math.hypot(sx-340,sz-40),Math.hypot(sx-150,sz+220))>220||puestas.some(q=>Math.hypot(q[0]-sx,q[1]-sz)<22))continue;
  let p=null;for(let r=2;r<8&&!p;r++)for(let a=0;a<6.28&&!p;a+=.5){const x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(window.libre(x,z,.8))p=[x,z]}if(!p)continue;n++;puestas.push(p);
  const t=tex(256,384,(g,w,h)=>{g.fillStyle=['#7a1f1f','#0f6b3c','#123a6b','#a65a00','#2b2b30'][c]||'#2b2b30';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.font='800 34px system-ui,sans-serif';const l=String(nom).split(' ');l.forEach((s,i)=>g.fillText(s,w/2,h/2+(i-(l.length-1)/2)*44,w-24));g.fillRect(40,44,w-80,5);g.fillRect(40,h-48,w-80,5)});
  const G=new T.Group();G.position.set(p[0],0,p[1]);G.rotation.y=Math.atan2(sx-p[0],sz-p[1])+1.57;scene.add(G);
  const m=new T.Mesh(new T.BoxGeometry(1.3,1.95,.12),marco);m.position.y=1.45;G.add(m);
  const cara=new T.MeshBasicMaterial({map:t});for(const s of[-1,1]){const f=new T.Mesh(new T.PlaneGeometry(1.18,1.77),cara);f.position.set(0,1.45,s*.07);f.rotation.y=s<0?Math.PI:0;G.add(f)}
  window.usados.push([p[0],p[1],1]);pared(p[0]-.1,p[1],p[0]+.1,p[1],2.4)}
}
/* BALCONES, AZOTEAS Y MOBILIARIO URBANO (a partir de edificios y calles de OSM) */
{const azar=k=>{const q=Math.sin(k*12.9898)*43758.5453;return q-Math.floor(q)},o=new T.Object3D();
 const inst=(geo,m,l,sombra)=>{const zonas=new Map();for(const q of l){const k=Math.floor(q[0]/120)+','+Math.floor(q[2]/120);(zonas.get(k)||zonas.set(k,[]).get(k)).push(q)}
  for(const z of zonas.values()){const g=geo.clone(),cx=z.reduce((s,q)=>s+q[0],0)/z.length,cz=z.reduce((s,q)=>s+q[2],0)/z.length,im=new T.InstancedMesh(g,m,z.length);im.position.set(cx,0,cz);g.boundingSphere=new T.Sphere(new T.Vector3(),130);
   z.forEach(([x,y,w,a],i)=>{o.position.set(x-cx,y,w-cz);o.rotation.y=a;o.updateMatrix();im.setMatrixAt(i,o.matrix)});g.computeBoundingSphere=()=>{};im.castShadow=!!sombra;scene.add(im);(window.zonasDet=window.zonasDet||[]).push(im)}};
 const singular=new Set([226,227,228,230,231,907,908,909,911,912,913]),losa=[],reja=[],aire=[],solar=[],antena=[];
 P.e.forEach(([alt,an,ig],n)=>{if(ig||singular.has(n))return;let u=(n%4)/4,k=0;const r=an[0];
  r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return;const u0=u;u+=L/12;const nx=dz/L,nz=-dx/L,g=Math.atan2(nx,nz);
   for(let v=Math.ceil(u0*4-.5);(v+.5)/4<u;v++){const d=((v+.5)/4-u0)*12;if(d<.9||d>L-.9)continue;const x=a[0]+dx/L*d,z=a[1]+dz/L*d;
    for(let y=6.78;y<alt-1.8;y+=6.2){if(azar(n+v*3)<.75){losa.push([x+nx*.28,y,z+nz*.28,g]);reja.push([x+nx*.3,y+.55,z+nz*.3,g])}else if(azar(n+v+y)<.5)aire.push([x+nx*.16,y+.3,z+nz*.16,g])}k++}});
  if(n%3==0&&r.length>3){const cx=r.reduce((s,q)=>s+q[0],0)/r.length,cz=r.reduce((s,q)=>s+q[1],0)/r.length;r.slice(0,4).forEach((q,i)=>{const p=[(cx+q[0])/2,alt,(cz+q[1])/2,azar(n)*6];(i==0?solar:i==1?antena:aire).push([p[0],alt+(i==1?1.1:.3),p[2],p[3]])})}});
 const rej_=tex(128,64,g=>{g.clearRect(0,0,128,64);g.fillStyle='#232527';g.fillRect(0,0,128,6);g.fillRect(0,58,128,6);for(let x=2;x<128;x+=12)g.fillRect(x,0,3,64)});
 inst(new T.BoxGeometry(1.6,.14,.6),mat(0xcbbd9f),losa,true);
 inst(new T.BoxGeometry(1.56,.95,.52),std({map:rej_,alphaTest:.5,side:T.DoubleSide,roughness:.6}),reja);
 inst(new T.BoxGeometry(.8,.55,.3),mat(0xd9dad6),aire);
 inst(new T.BoxGeometry(2,.12,1.3).rotateX(-.55),std({color:0x1c2c4a,roughness:.25,metalness:.5}),solar);
 inst(new T.CylinderGeometry(.03,.03,2.2,5),mat(0x6d7175),antena);
 const bolardo=[],banco=[],respaldo=[],papelera=[];
 const libre=(x,z,yo)=>!P.c.some(c=>c!==yo&&c[2]!=2&&c[0].some((b,i)=>{if(!i)return false;const a=c[0][i-1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<c[1]/2+.4}));
 P.c.forEach((c,n)=>{const[p,an,t]=c;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),g=Math.atan2(dx,dz);
   for(let d=3,k=0;d<L-2;d+=t==2?14:3.2,k++){const s=(k+n)%2?1:-1,q=off=>[a[0]+dx/L*d-dz/L*off*s,a[1]+dz/L*d+dx/L*off*s];
    if(t==2){const[x,z]=q(an/2-.5);if(!libre(x,z,c))continue;if(k%2){papelera.push([x,z,g])}else{const[x2,z2]=q(an/2-.25);banco.push([x,z,Math.atan2(x-x2,z-z2)])}}
    else if(an<7){for(const l of[-1,1]){const[x,z]=q((an/2+.55)*l);if(libre(x,z,c))bolardo.push([x,.45,z,0])}}}}});
 inst(new T.CylinderGeometry(.07,.09,.9,8),std({color:0x2a2d30,metalness:.6,roughness:.45}),bolardo);
 window.poner2(window.BANCO,banco);window.poner2(window.PAPELERA,papelera);}
/* MANZANA DE CAIXABANK: fachadas según la foto aérea (alturas referidas a la estación) */
{const dentro=(x,z,r)=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
 const vent=(base,marco,vidrio,balcon)=>(g,w,h)=>{ruido(base,900)(g,w,h);g.fillStyle=marco;g.fillRect(30,24,68,82);g.fillStyle=vidrio;g.fillRect(36,30,56,70);g.fillStyle=marco;g.fillRect(62,30,4,70);if(balcon){g.fillStyle='#33302d';g.fillRect(18,82,92,4);for(let x=18;x<112;x+=8)g.fillRect(x,82,2,28);g.fillStyle='#d8d0bf';g.fillRect(12,110,104,8)}};
 const tipos={crema:vent('#e4dccb','#c9bfaa','#2e3b45'),negro:(g,w,h)=>{g.fillStyle='#14191d';g.fillRect(0,0,w,h);g.fillStyle='#2b3943';g.fillRect(4,8,56,100);g.fillRect(68,8,56,100);g.fillStyle='#4a4236';g.fillRect(0,112,w,6)},beige:vent('#cdb995','#efe6d3','#35434c',true),rojo:vent('#a94b3c','#f0e8dc','#2f4a40',true),torre:vent('#cbbca3','#5a5048','#26323a',true),ladrillo:vent('#7d4f3e','#e9e2d3','#28353d',true),gris:vent('#bdb6aa','#e6e1d6','#2b3a44',true),ocre:vent('#c99f66','#f1e8d5','#3a4a42',true)};
 for(const[i,t]of[[227,'crema'],[226,'negro'],[228,'beige'],[231,'beige'],[230,'rojo'],[913,'torre'],[912,'torre'],[911,'ocre'],[909,'ladrillo'],[908,'gris'],[907,'ocre']]){const[alt,an]=P.e[i],r=an[0];let mejor=null;
  r.forEach((a,k)=>{const b=r[(k+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1.5)return;const nx=dz/L,nz=-dx/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   if(P.e.some(e=>dentro(mx+nx*2,mz+nz*2,e[1][0])))return;
   const m=new T.Mesh(new T.PlaneGeometry(L,alt),std({map:tex(128,128,tipos[t],Math.max(1,Math.round(L/(t=='negro'?3.4:2.8))),Math.round(alt/3.2)),roughness:t=='negro'?.2:.85,metalness:t=='negro'?.35:0,side:T.DoubleSide}));
   m.position.set(mx+nx*.55,alt/2,mz+nz*.55);m.rotation.y=Math.atan2(nx,nz);m.receiveShadow=true;scene.add(m);
   if(i>=907&&nx>.6&&L>3)for(let y=4.4;y<alt-2;y+=3.2){const v=new T.Mesh(new T.BoxGeometry(L*.94,.16,.9),std({color:i==909?0xe6dfd0:0x8f867a,roughness:.8}));v.position.set(mx+nx*.95,y,mz+nz*.95);v.rotation.y=Math.atan2(nx,nz);v.castShadow=true;scene.add(v)}
   if(nz<0&&(!mejor||L>mejor.L))mejor={L,mx,mz,nx,nz}});
  if(i==226&&mejor){const{L,mx,mz,nx,nz}=mejor,m=new T.Mesh(new T.PlaneGeometry(L*.96,3.2),new T.MeshBasicMaterial({map:tex(1024,128,(g,w,h)=>{g.fillStyle='#23282d';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='700 92px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('CaixaBank',w/2,h/2)})}));
   m.position.set(mx+nx*.7,alt-1.8,mz+nz*.7);m.rotation.y=Math.atan2(nx,nz);scene.add(m)}}}
/* AVENIDA FRENTE A LA ESTACIÓN: mediana, rampa de aparcamiento, paso ciclista y paradas */
{const S=[302,-16],ux=.671,uz=.741,giro=Math.atan2(ux,uz),CO=3.25,W=(o,d)=>[S[0]+ux*d-uz*o,S[1]+uz*d+ux*o];
 /* hueco real en el suelo bajo la rampa */
 scene.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||!q.material.isMeshStandardMaterial)return;const m=q.material;if(m.hueco)return;m.hueco=1;
  m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vH;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=(modelMatrix*vec4(position,1.)).xyz;');
   sh.fragmentShader='varying vec3 vH;\n'+sh.fragmentShader.replace('void main() {','void main() {\nvec2 r=vH.xz-vec2(302.,-16.);float hd=dot(r,vec2(.671,.741)),ho=dot(r,vec2(-.741,.671));vec2 q=vH.xz-vec2(298.55,-10.08);float qd=dot(q,vec2(-.865,-.502)),qo=dot(q,vec2(.502,-.865));if(vH.y<.3&&vH.y>-.1&&(hd>46.&&hd<80.&&abs(ho-3.25)<2.4||abs(qo)<2.4&&qd>8.&&qd<42.))discard;')};
  m.customProgramCacheKey=()=>'hueco';m.needsUpdate=true});
 const G=new T.Group();G.position.set(S[0],0,S[1]);G.rotation.y=giro;scene.add(G);
 const mat=(c,x)=>std(Object.assign({color:c,roughness:.9,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16},x));
 const hormigon=mat(0x9b9a94,{side:T.DoubleSide}),bordillo=mat(0xd9d6cd),cesped=mat(0x4f7a2f),losa=mat(0xb9b4a8),rojo=mat(0xa8362c),blanco=mat(0xf1efe6),amarillo=mat(0xf2c218),oscuro=mat(0x1d2023,{side:T.DoubleSide});
 /* caja en coordenadas (o,d) */
 const caja=(m,o,d,an,la,y,al)=>{const q=new T.Mesh(new T.BoxGeometry(an,al,la),m);q.position.set(-o,y,d);q.receiveShadow=true;G.add(q);return q};
 const muro=(o1,d1,o2,d2)=>pared(...W(o1,d1),...W(o2,d2),1.2);
 const cerrar=(a,b)=>{muro(CO-2.5,a,CO+2.5,a);muro(CO+2.5,a,CO+2.5,b);muro(CO+2.5,b,CO-2.5,b);muro(CO-2.5,b,CO-2.5,a)};
 for(const[a,b,m]of[[6,18,cesped],[29,45,cesped],]){caja(bordillo,CO,(a+b)/2,5,b-a,.09,.14);caja(m,CO,(a+b)/2,4.5,b-a-.5,.12,.14);cerrar(a,b);
  if(m===cesped)for(let d=a+3;d<b-1;d+=3.5){const s=new T.Mesh(new T.IcosahedronGeometry(.55,1),cesped);s.position.set(-CO,.55,d);G.add(s)}}
 /* jardines: césped con parterres de flores */
 {const fl=[mat(0xc9483f),mat(0xe8dfc4),mat(0xd9a32c)];for(const[a,b]of[[7,17],[30,44]])for(let d=a,i=0;d<b;d+=.55,i++){const q=new T.Mesh(new T.IcosahedronGeometry(.17,0),fl[(i/4|0)%3]);q.position.set(-CO+Math.sin(i*2.3)*1.4,.3,d);G.add(q)}}
 /* carril bici rojo y paso de peatones */
 caja(rojo,2,21.5,27,3,.07,.02);for(let o=-11.2;o<15.3;o+=1.2)for(const d of[20,23])caja(blanco,o,d,.6,.18,.085,.02);
 for(let o=-11.1;o<15.3;o+=1.1)caja(blanco,o,25.7,.55,3.8,.075,.02);
 /* zigzag amarillo pegado al bordillo, siguiendo cada calzada */
 const centro=(ancho,d,def)=>{for(const[p,an,t]of P.c){if(t==2||Math.round(an)!=ancho)continue;for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]].map(q=>[(q[0]-S[0])*ux+(q[1]-S[1])*uz,-(q[0]-S[0])*uz+(q[1]-S[1])*ux]);
   if((a[0]-d)*(b[0]-d)<=0&&a[0]!=b[0]){const o=a[1]+(b[1]-a[1])*(d-a[0])/(b[0]-a[0]);if(Math.abs(o-def)<5)return o}}}return def};
 const linea=(o1,d1,o2,d2)=>{const l=caja(amarillo,(o1+o2)/2,(d1+d2)/2,.16,Math.hypot(o2-o1,d2-d1),.08,.02);l.rotation.y=Math.atan2(-(o2-o1),d2-d1)};
 for(const[ancho,def,lado,a,b]of[[12,-5.5,-1,34,94],[9,10.8,1,34,94]]){const borde=d=>centro(ancho,d,def)+lado*(ancho/2-.25);
  for(let d=a,i=0;d<b;d+=2.5,i++){linea(borde(d)-(i%2?lado*2:0),d,borde(d+2.5)-(i%2?0:lado*2),d+2.5);linea(borde(d),d,borde(d+2.5),d+2.5)}}
}
/* APARCAMIENTO DE PLAZA DE ESPAÑA: rampas y subterráneo */
{const H=3.5,F=(S,ux,uz)=>({S,ux,uz,W:(o,d)=>[S[0]+ux*d-uz*o,S[1]+uz*d+ux*o],L:(x,z)=>[-(x-S[0])*uz+(z-S[1])*ux,(x-S[0])*ux+(z-S[1])*uz]});
const est=F([302,-16],.671,.741),ros=F([298.55,-10.08],-.865,-.502);
const RAMPAS=[{f:est,o:3.25,w:2.4,a:46,b:80},{f:ros,o:0,w:2.4,a:8,b:42}];
const ZONAS=[{f:ros,o0:-12,o1:12,a:-14,b:62},{f:est,o0:-5.75,o1:12.25,a:0,b:46}];
const enZona=(z,x,y,m=0)=>{const[o,d]=z.f.L(x,y);return o>z.o0+m&&o<z.o1-m&&d>z.a+m&&d<z.b-m};
const union=(x,z,m)=>ZONAS.some(q=>enZona(q,x,z,m));
const enHueco=(x,z,m,antes=0,despues=0)=>RAMPAS.some(r=>{const[o,d]=r.f.L(x,z);return Math.abs(o-r.o)<r.w+m&&d>r.a-antes&&d<r.b+despues});
const grupo=f=>{const g=new T.Group();g.position.set(f.S[0],0,f.S[1]);g.rotation.y=Math.atan2(f.ux,f.uz);scene.add(g);return g};
const bas=(c,x)=>new T.MeshBasicMaterial(Object.assign({color:c,side:T.DoubleSide},x));
const caja=(G,m,o,y,d,an,al,la)=>{const q=new T.Mesh(new T.BoxGeometry(an,al,la),m);q.position.set(-o,y,d);G.add(q);return q};
const letrero=(G,an,al,o,y,d,pinta,w=512,h=96)=>{const q=new T.Mesh(new T.PlaneGeometry(an,al),bas(0xffffff,{map:tex(w,h,pinta),transparent:true}));q.position.set(-o,y,d);G.add(q);return q};
const texto=(t,fondo,color='#fff',px=56)=>(g,w,h)=>{if(fondo){g.fillStyle=fondo;g.fillRect(0,0,w,h)}g.fillStyle=color;g.font='800 '+px+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2,w-16)};
/* rampas */
const hormigon=std({color:0xd6d3ca,roughness:.95}),asfalto=std({color:0x45474b,roughness:.95}),acero=std({color:0x8b9196,metalness:.7,roughness:.35}),rojo=std({color:0xb0332a}),blanco=std({color:0xf1efe6});
RAMPAS.forEach((r,i)=>{const G=grupo(r.f),L=r.b-r.a,c=(r.a+r.b)/2,p=Math.atan(H/L);
 caja(G,asfalto,r.o,-H/2-.05,c,r.w*2,.1,Math.hypot(L,H)).rotation.x=-p;
 for(const s of[-1,1]){const o=r.o+s*(r.w+.15);caja(G,hormigon,o,(.55-H)/2,c,.3,H+.55,L);caja(G,hormigon,o,.58,c,.4,.08,L);
  caja(G,acero,o,1.25,c,.06,.06,L);caja(G,acero,o,.95,c,.04,.04,L);for(let d=r.a;d<=r.b;d+=2)caja(G,acero,o,.95,d,.06,.65,.06);
  for(let d=r.b-4;d<r.b;d++)caja(G,d%2?blanco:rojo,o,.66,d+.5,.44,.1,1);
  muroR(r,r.o+s*(r.w+.3),r.a,r.o+s*(r.w+.3),r.b)}
 muroR(r,r.o-r.w-.3,r.a,r.o+r.w+.3,r.a);
 /* boca: dintel y césped sobre el fondo */
 caja(G,hormigon,r.o,.2,r.a-.2,r.w*2+.6,.9,.4);caja(G,std({color:0x4f7a2f}),r.o,.69,r.a-.2,r.w*2+.4,.1,.36);
 for(const[t,o]of[['20',-.5],['2m',.5]])letrero(G,.55,.55,r.o+o,.2,r.a+.02,(g)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle='#c9262b';g.lineWidth=12;g.stroke();g.fillStyle='#111';g.font='800 56px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,66)},128,128);
 for(let d=r.a+3;d<r.b-2;d+=4)caja(G,blanco,r.o,-H+(d-r.a)*H/L+.02,d,.12,.02,2).rotation.x=-p;
 for(const[s,dir]of[[-1,-1],[1,1]])for(const d of[r.a+12,r.b-8]){const q=new T.Group();q.position.set(-(r.o+s*r.w/2),-H+(d-r.a)*H/L+.04,d);q.rotation.x=-p;G.add(q);caja(q,blanco,0,0,-dir*.5,.18,.02,1.4);const t=new T.Mesh(new T.ConeGeometry(.42,.9,3),blanco);t.scale.z=.05;t.rotation.x=dir*Math.PI/2;t.position.z=dir*.6;q.add(t)}
 if(i){for(const s of[-1,1])caja(G,acero,r.o+s*(r.w+.15),2.1,r.b,.12,4.2,.12);
  const q=letrero(G,r.w*2+.3,.65,r.o,4,r.b+.05,texto('P  ENTRADA  ·  SORTIDA','#14317c'),768,96);
  caja(G,acero,r.o,4,r.b-.02,r.w*2+.4,.72,.08)}
});
function muroR(r,o1,d1,o2,d2){pared(...r.f.W(o1,d1),...r.f.W(o2,d2),1.2)}
/* mediana pavimentada entre las rampas de Rosselló */
{const G=grupo(ros),losa=std({color:0xbdb9ae,roughness:.95,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});for(const[a,b]of[[-1,8]])caja(G,losa,0,.04,(a+b)/2,4.2,.06,b-a)}
/* suelo, techo y muros del subterráneo */
const solidos=[],obst=(x,z,ux,uz,l,a)=>solidos.push([x,z,ux,uz,l,a]);
const suelo=bas(0xc4c4c4,{map:tex(512,512,(g,w,h)=>{g.fillStyle='#7d4034';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=i%2?'#ffffff0c':'#00000012';g.fillRect(Math.random()*w,Math.random()*h,3,3)}for(let i=0;i<14;i++){const x=Math.random()*w,y=Math.random()*h,q=g.createRadialGradient(x,y,0,x,y,90);q.addColorStop(0,'#ffffff22');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,w,h)}})});
const techo=bas(0xffffff,{map:tex(128,128,(g,w,h)=>{g.fillStyle='#8f8a80';g.fillRect(0,0,w,h);g.fillStyle='#77736b';g.fillRect(14,30,100,30);g.fillRect(30,82,80,26);for(let i=0;i<700;i++){g.fillStyle='#00000018';g.fillRect(Math.random()*w,Math.random()*h,2,2)}})});
const lotes=new Map(),O=new T.Object3D(),pon=(geo,m,x,y,z,g)=>{const k=geo.uuid+m.uuid;if(!lotes.has(k))lotes.set(k,[geo,m,[]]);O.position.set(x,y,z);O.rotation.set(0,g,0);O.updateMatrix();lotes.get(k)[2].push(O.matrix.clone())};
const B=(a,b,c)=>new T.BoxGeometry(a,b,c),celda=B(1.01,.04,1.01),mbase=B(.2,.7,1),malto=B(.2,2.55,1),gris=bas(0x5d595a),pared_=bas(0xe4e2da);
ZONAS.forEach((z,i)=>{const G=grupo(z.f),g=Math.atan2(z.f.ux,z.f.uz);
 const s=caja(G,suelo,(z.o0+z.o1)/2,-H-.1-i*.008,(z.a+z.b)/2,z.o1-z.o0,.1,z.b-z.a);
 for(let o=z.o0+.5;o<z.o1;o++)for(let d=z.a+.5;d<z.b;d++){const[x,y]=z.f.W(o,d);if(enHueco(x,y,.5)||i&&enZona(ZONAS[0],x,y))continue;pon(celda,techo,x,-.28,y,g)}
 for(const[o1,d1,o2,d2,no,nd]of[[z.o0,z.a,z.o0,z.b,-1,0],[z.o1,z.a,z.o1,z.b,1,0],[z.o0,z.a,z.o1,z.a,0,-1],[z.o0,z.b,z.o1,z.b,0,1]]){const n=Math.ceil(Math.hypot(o2-o1,d2-d1));
  for(let k=0;k<n;k++){const o=o1+(o2-o1)*(k+.5)/n,d=d1+(d2-d1)*(k+.5)/n,[ox,oz]=z.f.W(o+no*.3,d+nd*.3);if(union(ox,oz,0)||enHueco(ox,oz,0))continue;
   const[x,y]=z.f.W(o,d),gg=g+(no?0:Math.PI/2);pon(mbase,gris,x,-H+.35,y,gg);pon(malto,pared_,x,-H+1.97,y,gg)}}});
/* aparcamiento vacío: pilares, plazas numeradas, topes, vigas, tubos y luminarias */
const sm=(c,x)=>bas(c,Object.assign({toneMapped:false},x)),caras=(a,b)=>[sm(a),sm(a),sm(b),sm(b),sm(b),sm(b)];
const am=caras(0xc9c43f,0xe2dd58),zoc=caras(0x57545a,0x6b686e),rj=sm(0xc0281e),pint=sm(0xe8e4d8),luz=sm(0xffffff),lr=sm(0xff3524),lv=sm(0x35ff6a),tubo=sm(0x3d5c46),metal=sm(0x50545a),viga=sm(0x8a857c),tope=sm(0xd8b01c),negro=sm(0x17181a);
const halo=sm(0xfff3d0,{map:tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#000000');g.fillStyle=q;g.fillRect(0,0,64,64)}),transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false});
const pA=B(.6,2.3,.6),pB=B(.62,.9,.62),ext=B(.66,.55,.3),linea=B(4.6,.02,.09),stop=B(.18,.12,1.7),lamp=B(.16,.09,1.3),percha=B(.03,.3,.03),piloto=B(.14,.1,.14),vg=B(1,.22,.35),tb=B(.1,.1,1.02),mancha=new T.PlaneGeometry(3.6,4.5).rotateX(-Math.PI/2);
const num=new Map(),pintaNum=t=>{if(!num.has(t))num.set(t,[new T.PlaneGeometry(1,.5).rotateX(-Math.PI/2),sm(0xffffff,{map:tex(128,64,texto(t,null,'#e8e4d8',44)),transparent:true})]);return num.get(t)};
let e=1,pl=1;
ZONAS.forEach((z,i)=>{const G=grupo(z.f),g=Math.atan2(z.f.ux,z.f.uz),c=i?3.25:0,pil=i?4.6:7.4,park=i?6.6:9.5;
 const fuera=(x,y,o)=>i&&enZona(ZONAS[0],x,y)||!i&&Math.abs(est.L(x,y)[0]-3.25)<5.5&&enZona(ZONAS[1],x,y);
 const en=(geo,m,o,y,d,giro=0)=>{const[x,v_]=z.f.W(o,d);if(!fuera(x,v_)&&!enHueco(x,v_,1,2,2))pon(geo,m,x,y,v_,g+giro)};
 for(const s of[-1,1]){
  for(let d=z.a+2;d<z.b-2;d+=2.7){const o=c+s*park;en(linea,pint,o,-H-.035,d);en(linea,pint,o,-H-.035,d+2.7);en(stop,tope,o+s*1.6,-H+.03,d+1.35);
   en(...pintaNum(String(pl++)),o-s*1.6,-H-.02,d+1.35,s*Math.PI/2);en(piloto,pl*7%4?lv:lr,o-s*2.5,-.72,d+1.35);en(percha,metal,o-s*2.5,-.5,d+1.35)}
  for(let d=z.a+1;d<z.b;d+=2.6){const o=c+s*(pil-2.6);en(lamp,luz,o,-.72,d);en(percha,metal,o,-.52,d);en(mancha,halo,o,-H-.01,d)}
  for(let d=z.a+.5;d<z.b;d++)en(B(.03,.02,1.02),pint,c+s*(pil-.6),-H-.03,d);
  for(let d=z.a+5;d<z.b-2;d+=8.1){const o=c+s*pil,[x,y]=z.f.W(o,d);if(fuera(x,y)||enHueco(x,y,1,2,2))continue;
   pon(pA,am,x,-1.45,y,g);pon(pB,zoc,x,-H+.45,y,g);pon(ext,rj,x,-1.9,y,g);obst(x,y,z.f.ux,z.f.uz,.32,.32);
   const q=letrero(G,.55,.3,o-s*.32,-1.2,d,texto('E'+(e++),null,'#1d4a6e',80),160,96);q.rotation.y=s*Math.PI/2}
  for(let d=z.a+.5;d<z.b;d++){en(tb,tubo,c+s*3.1,-.45,d);en(tb,rj,c+s*3.4,-.38,d)}
 }
 for(let d=z.a+5;d<z.b;d+=8.1)for(let o=z.o0+.5;o<z.o1;o++)en(vg,viga,o,-.4,d);
 for(let d=z.a+10;d<z.b-6;d+=16){const[x,y]=z.f.W(c,d);if(fuera(x,y)||enHueco(x,y,2,4,4))continue;
  const q=caja(G,pint,c-1.6,-H-.03,d,.22,.02,1.6),t=new T.Mesh(new T.CircleGeometry(.45,3),sm(0xe8e4d8));t.rotation.x=-Math.PI/2;t.rotation.z=Math.PI/2;t.position.set(-(c-1.6),-H-.02,d+1.1);G.add(t)}
});
for(const[geo,m,l]of lotes.values()){const im=new T.InstancedMesh(geo,m,l.length);l.forEach((q,k)=>im.setMatrixAt(k,q));im.frustumCulled=false;scene.add(im)}
{const G=grupo(ros);for(const o of[-7,4]){caja(G,bas(0x1b1d20,{toneMapped:false}),o,-2.35,-13.86,1.6,2.3,.06);for(let k=-.7;k<=.7;k+=.14)caja(G,bas(0x55595e),o+k,-2.35,-13.8,.02,2.2,.02)}
 caja(G,bas(0xc9c43f,{toneMapped:false}),0,-2.95,-13.88,23.6,.35,.02);letrero(G,4,.8,-7,-1.3,-13.85,texto('SORTIDA PEATONAL','#d9d455','#23301f'),512,100);letrero(G,5,.6,6,-1.1,-13.85,texto('ESTACIONS RECÀRREGA',null,'#1d4a6e',44))}
/* conducción: altura y choques bajo tierra */
window.prof=0;window.inclina=0;
window.altura=(x,z,th)=>{let h=null,q=null;for(const r of RAMPAS){const[o,d]=r.f.L(x,z);if(Math.abs(o-r.o)<r.w&&d>=r.a&&d<=r.b){const a=-H*(r.b-d)/(r.b-r.a);if(Math.abs(a-window.prof)<.7){h=a;q=r}}}
 window.prof=h!==null?h:window.prof<-.5?-H:0;window.inclina=q&&h<-.01?-Math.atan(H/34*(Math.sin(th)*q.f.ux+Math.cos(th)*q.f.uz)):0};
const mal=([x,z])=>{if(!union(x,z,.1)&&!enHueco(x,z,0,1,4))return true;
 for(const r of RAMPAS){const[o,d]=r.f.L(x,z),l=Math.abs(o-r.o);if(d>r.a&&d<r.b&&l>r.w&&l<r.w+.3)return true;if(window.prof<-H+.5&&l<r.w+.3&&d>r.b-.4&&d<r.b+.2)return true}
 return solidos.some(([px,pz,ux,uz,l,a])=>{const dx=x-px,dz=z-pz;return Math.abs(dx*ux+dz*uz)<l&&Math.abs(dz*ux-dx*uz)<a})};
window.chocaP=c=>window.prof<-.05?borde(c).some(mal):chocaMapa(c);
window.camaraP=w=>{if(window.prof>-1)return;for(let k=0;k<20&&!union(w.x,w.z,.4)&&!enHueco(w.x,w.z,-.4,0,0);k++){w.x+=(x-w.x)*.15;w.z+=(z-w.z)*.15}if(union(w.x,w.z,0))w.y=Math.min(w.y,-.65)};
}
{const S=[298.55,-10.08],ux=-.865,uz=-.502,CO=0,W=(o,d)=>[S[0]+ux*d-uz*o,S[1]+uz*d+ux*o];
 const G=new T.Group();G.position.set(S[0],0,S[1]);G.rotation.y=Math.atan2(ux,uz);scene.add(G);
 const mat=(c,x)=>std(Object.assign({color:c,roughness:.9,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16},x));
 const hormigon=mat(0x9b9a94,{side:T.DoubleSide}),bordillo=mat(0xd9d6cd),cesped=mat(0x4f7a2f),losa=mat(0xb9b4a8),rojo=mat(0xa8362c),blanco=mat(0xf1efe6),amarillo=mat(0xf2c218),oscuro=mat(0x1d2023,{side:T.DoubleSide});
 /* caja en coordenadas (o,d) */
 const caja=(m,o,d,an,la,y,al)=>{const q=new T.Mesh(new T.BoxGeometry(an,al,la),m);q.position.set(-o,y,d);q.receiveShadow=true;G.add(q);return q};
 const muro=(o1,d1,o2,d2)=>pared(...W(o1,d1),...W(o2,d2),1.2);
 const cerrar=(a,b)=>{muro(CO-2.5,a,CO+2.5,a);muro(CO+2.5,a,CO+2.5,b);muro(CO+2.5,b,CO-2.5,b);muro(CO-2.5,b,CO-2.5,a)};
 /* césped y macetas según la foto: coordenadas [o,d] */
 const isla=pts=>{const sh=new T.Shape(pts.map(([o,d])=>new T.Vector2(-o,-d)));
  for(const[m,h]of[[bordillo,.1],[cesped,.15]]){const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const q=new T.Mesh(g,m);q.receiveShadow=true;if(m===cesped){const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);q.position.set(-c[0]*.1,0,c[1]*.1);q.scale.set(.9,1,.9)}G.add(q)}
  pts.forEach((p,i)=>{const r=pts[(i+1)%pts.length];muro(p[0],p[1],r[0],r[1])})};
 isla([[-7.4,-24],[-4.5,-27],[-2.2,-23],[-2.6,-19],[-6,-19.5]]);   /* isla grande */
 isla([[-.8,0],[.8,-.8],[1.9,1],[1,2.8],[-.4,2.2]]);                /* isleta pequeña */
 isla([[-5.2,-36.5],[-11,-33.6],[-11,-32.2],[-5.2,-35]]);           /* franja junto a la mediana */
 const barro=mat(0xb0603a),hoja=mat(0x3f6b2a);
 for(let i=0;i<6;i++){const o=-2+i*.4,d=-16+i*2.6;
  const t=new T.Mesh(new T.CylinderGeometry(.42,.3,.55,10),barro);t.position.set(-o,.28,d);const a=new T.Mesh(new T.IcosahedronGeometry(.5,1),hoja);a.position.set(-o,.85,d);t.castShadow=a.castShadow=true;G.add(t,a);
  muro(o-.35,d,o+.35,d);muro(o,d-.35,o,d+.35)}
}
/* PARKING según foto a pie de calle, y contenedores sin solapes */
{const dentro=(x,z,r)=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
 const S=[302,-16],ux=.671,uz=.741,CO=3.25,G=new T.Group();G.position.set(S[0],0,S[1]);G.rotation.y=Math.atan2(ux,uz);scene.add(G);
 const pon=(geo,m,o,y,d)=>{const q=new T.Mesh(geo,m);q.position.set(-o,y,d);q.castShadow=true;G.add(q);return q};
 const acero=std({color:0x80868b,metalness:.7,roughness:.35}),muro=std({color:0xd6d4cc,roughness:.9});
 const panel=(an,al,w,h,pinta)=>new T.Mesh(new T.PlaneGeometry(an,al),new T.MeshBasicMaterial({map:tex(w,h,pinta),side:T.DoubleSide,transparent:true}));
 const txt=(g,t,x,y,px,max,c)=>{g.fillStyle=c||'#fff';g.font='800 '+px+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,max)};
 const senal=(g,x,y,r,t)=>{g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#c9262b';g.lineWidth=r*.22;g.stroke();txt(g,t,x,y,r*.95,r*1.5,'#111')};
 const cartel=(o,y,d,an,al,w,h,pinta)=>{const q=panel(an,al,w,h,pinta);q.position.set(-o,y,d);G.add(q)};
 /* pórtico azul */
 for(const o of[CO-2.7,CO+2.7])pon(new T.CylinderGeometry(.06,.06,4,8),acero,o,2,80.2);
 const azul=(g,w,h)=>{g.fillStyle='#14317c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8)};
 cartel(CO+1.28,4.35,80.2,2.45,.6,512,128,(g,w,h)=>{azul(g,w,h);txt(g,'APARCAMENT',w/2,h/2,74,w-30)});
 cartel(CO-1.28,4.35,80.2,2.45,.6,512,128,(g,w,h)=>{azul(g,w,h);g.fillStyle='#fff';g.fillRect(16,28,70,72);txt(g,'P',51,66,64,60,'#14317c');txt(g,'ENTRADA',218,h/2,60,240);senal(g,385,64,40,'🚶');senal(g,465,64,40,'2m')});
 /* P pintada en el carril de entrada */
 const p=panel(1.5,2.6,128,224,(g,w,h)=>{g.fillStyle='#4a86c8';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);txt(g,'P',64,114,150,110)});p.rotation.x=-Math.PI/2;p.position.set(-(CO-.95),.11,83);G.add(p);
 /* boca: dintel claro con señales bajo el jardín */
 pon(new T.BoxGeometry(4.2,1.25,.4),muro,CO,.3,45.95);
 cartel(CO-.5,.35,46.2,.55,.55,128,128,g=>senal(g,64,64,56,'20'));cartel(CO-1.2,.35,46.2,.55,.55,128,128,g=>senal(g,64,64,56,'2m'));
 /* contenedores: solo donde caben enteros */
 const libres=(window.cont||[]).filter(([x,z,g])=>[-1.7,0,1.7].every(k=>{const px=x+Math.sin(g)*k,pz=z+Math.cos(g)*k;
   return!window.usados.some(q=>(q[0]!=x||q[1]!=z)&&Math.hypot(q[0]-px,q[1]-pz)<q[2]+.7)&&!P.e.some(e=>dentro(px,pz,e[1][0]))&&!(window.platanos||[]).some(q=>Math.hypot(q[0]-px,q[1]-pz)<1.3)
   &&!P.c.some(([l,an,t])=>t!=2&&l.some((b,i)=>{if(!i)return false;const a=l[i-1],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(px-a[0]-dx*u,pz-a[1]-dz*u)<an/2+.6}))}));
 window.poner2(window.PAPELERA,libres);
}
/* ESTRUCTURAS DE LA VISTA AÉREA (coordenadas a lo largo del eje del parque) */
{const S=[266,117],ux=-.73,uz=.683,A=new T.Group();A.position.set(S[0],0,S[1]);A.rotation.y=Math.atan2(ux,uz);scene.add(A);
 /* en el grupo: z = d (hacia el fondo), x = -o (o positivo = derecha) */
 const W=(o,d)=>[S[0]+ux*d-uz*o,S[1]+uz*d+ux*o];
 const mat=(c,x)=>std(Object.assign({color:c,roughness:.8},x));
 const blanco=mat(0xf2f1ec),gris=mat(0xb9bcbc,{metalness:.35,roughness:.5,side:T.DoubleSide}),acero=mat(0x8d949a,{metalness:.7,roughness:.35}),vidrio=mat(0x9cc3d6,{transparent:true,opacity:.55,metalness:.4,roughness:.1}),verde=mat(0x4f9a84,{metalness:.4}),rojo=mat(0xb3362c),rosa=mat(0xc65a74),amarillo=mat(0xd9a93c),crema=mat(0xeee3c8);
 const pon=(geo,m,o,y,d,g)=>{const q=new T.Mesh(geo,m);q.position.set(-o,y,d);if(g)q.rotation.y=g;q.castShadow=q.receiveShadow=true;(g===null?A:(g||A)).add(q);return q};
 const nodo=(o,d)=>{const q=new T.Group();q.position.set(-o,0,d);A.add(q);return q};
 const en=(G,geo,m,x,y,z)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;G.add(q);return q};
 const solido=(o,d,a,b,h)=>{const q=[[o-a,d-b],[o+a,d-b],[o+a,d+b],[o-a,d+b]].map(p=>W(...p));q.forEach((p,i)=>pared(...p,...q[(i+1)%4],h))};
 const barra=(G,a,b,r,m)=>{const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),q=en(G,new T.CylinderGeometry(r,r,v.length(),5),m,0,0,0);q.position.copy(p).addScaledVector(v,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
 /* marquesina en forma de hoja, con nervios y pilares finos */
 {const G=nodo(0,12),N=24,L=29,F=11,alto=x=>7.4+1.4*(x/L)**2,ancho=x=>F*Math.pow(Math.max(0,1-(x/L)**2),.7),P_=[];
  for(let i=0;i<N;i++){const a=-L+2*L*i/N,b=a+2*L/N;for(const s of[-1,1]){const p=[a,alto(a)+.7,0],q=[b,alto(b)+.7,0],r=[a,alto(a),s*ancho(a)],t=[b,alto(b),s*ancho(b)];P_.push(...p,...r,...q,...q,...r,...t);barra(G,p,t,.09,blanco);barra(G,r,t,.14,blanco)}barra(G,[a,alto(a)+.72,0],[b,alto(b)+.72,0],.18,blanco)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.computeVertexNormals();en(G,g,gris,0,0,0);
  for(const x of[-20,-10,0,10,20])for(const s of[-1,1]){const z=s*ancho(x)*.7;en(G,new T.CylinderGeometry(.14,.14,alto(x),8),acero,x,alto(x)/2,z);solido(-x,12+z,.2,.2,5)}}
 /* esfera geodésica */
 {const G=nodo(35,8),g=new T.IcosahedronGeometry(6,2);en(G,g,vidrio,0,5.2,0);en(G,new T.LineSegments(new T.WireframeGeometry(g),new T.LineBasicMaterial({color:0xf4f6f8})).geometry,blanco,0,5.2,0).visible=false;
  const l=new T.LineSegments(new T.WireframeGeometry(g),new T.LineBasicMaterial({color:0xf4f6f8}));l.position.y=5.2;G.add(l);en(G,new T.CylinderGeometry(3.6,3.9,.8,20),gris,0,.4,0);solido(35,8,4,4,6)}
 /* cúpula verde nervada sobre anillo acristalado */
 {const G=nodo(33,-14);en(G,new T.CylinderGeometry(8,8,1,28),crema,0,.5,0);en(G,new T.CylinderGeometry(5.4,5.4,1.8,24),vidrio,0,1.9,0);en(G,new T.SphereGeometry(5.6,24,8,0,6.29,0,1.57).scale(1,.55,1),verde,0,2.8,0);
  for(let i=0;i<12;i++){const a=i*.5236;barra(G,[Math.cos(a)*5.6,2.85,Math.sin(a)*5.6],[0,5.95,0],.09,blanco)}solido(33,-14,6,6,4)}
 /* tiovivo, casetas de feria, puesto amarillo y pabellón de cubierta plana */
 {const G=nodo(24,-34);en(G,new T.CylinderGeometry(4,4,.5,20),rojo,0,.25,0);for(let i=0;i<10;i++){const a=i*.628;en(G,new T.CylinderGeometry(.06,.06,3,6),amarillo,Math.cos(a)*3.5,2,Math.sin(a)*3.5)}en(G,new T.ConeGeometry(4.4,1.7,20),crema,0,4.3,0);en(G,new T.SphereGeometry(.35,8,6),amarillo,0,5.4,0);solido(24,-34,3.6,3.6,4)}
 for(const[o,d,a,h,b,m,techo]of[[36,-36,7,3,9,rosa,rojo],[18,-20,5,2.8,8,crema,amarillo],[-13,-46,13,4,15,crema,gris]]){const q=[[o,d],[o-a/2,d-b/2],[o+a/2,d+b/2]].every(p=>window.libre(...W(...p),.3));if(!q)continue;
  pon(new T.BoxGeometry(a,h,b),m,o,h/2,d);pon(new T.BoxGeometry(a+.8,.35,b+.8),techo,o,h+.18,d);if(techo!==gris)for(let k=-b/2+.5;k<b/2;k+=1.2)pon(new T.BoxGeometry(a+1,.12,.55),blanco,o,h+.42,d+k);solido(o,d,a/2,b/2,h)}
 /* parque infantil de colores */
 [0x2f8f5b,0x2a6fc0,0xf0b429,0xd9483b,0x2aa6b8].forEach((c,i)=>{const q=pon(new T.CylinderGeometry(3.4-i*.3,3.4-i*.3,.03,18),mat(c),40+Math.cos(i*1.26)*4.5,.14+i*.012,31+Math.sin(i*1.26)*4.5);q.castShadow=false});
 /* plaza transversal y árbol de Navidad cónico */
 {const losa=mat(0xd6d0c2,{polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-14});
  for(let o=-40;o<=40;o+=4)if(window.libre(...W(o,150),.3))pon(new T.BoxGeometry(4.05,.03,16),losa,o,.095,150).castShadow=false;
  const G=nodo(0,150);en(G,new T.CylinderGeometry(3.4,3.6,.6,24),blanco,0,.3,0);en(G,new T.ConeGeometry(3.1,16,24),mat(0xe9eef0,{emissive:0x555a60}),0,8.6,0);
  const p=[];for(let i=0;i<500;i++){const t=i/500,a=i*.55,r=3.2*(1-t)+.05;p.push(Math.cos(a)*r,.7+t*15.8,Math.sin(a)*r)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));en(G,new T.OctahedronGeometry(.55),mat(0xffd24a,{emissive:0xffb000}),0,17,0);G.add(new T.Points(g,new T.PointsMaterial({color:0xffd873,size:.28})));solido(0,150,3,3,8)}
 /* placas solares en la cubierta del instituto, junto al parque */
 {const c=W(92,62),area=r=>Math.abs(r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2),centro=r=>[0,1].map(k=>r.reduce((s,q)=>s+q[k],0)/r.length);
  const e=P.e.filter(e=>{const m=centro(e[1][0]);return Math.hypot(m[0]-c[0],m[1]-c[1])<50}).sort((a,b)=>area(b[1][0])-area(a[1][0]))[0];
  if(e){const[x,z]=centro(e[1][0]),panel=mat(0x1d3557,{metalness:.6,roughness:.25});for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const q=new T.Mesh(new T.BoxGeometry(1.8,.08,1.1),panel);q.position.set(x+i*2,e[0]+.7,z+j*1.9);q.rotation.x=-.45;scene.add(q)}}}
}
/* PALMERAS realistas y OCLUSIÓN AMBIENTAL horneada (sin coste de postprocesado) */
{const hoja=seco=>tex(128,512,g=>{const c=seco?['#8a7040','#a08650','#6f5a33']:['#3f6b26','#537f2e','#6c9438'];
  for(let y=30;y<500;y+=5){const l=60*Math.sin(Math.PI*(y-10)/520)+4;for(const s of[-1,1]){g.fillStyle=c[(y+s+3)%3];g.beginPath();g.moveTo(64,y+9);g.quadraticCurveTo(64+s*l*.6,y-4,64+s*l,y-26);g.quadraticCurveTo(64+s*l*.5,y-2,64,y-1);g.fill()}}
  g.strokeStyle=seco?'#6b5530':'#a8a24e';g.lineWidth=4;g.beginPath();g.moveTo(64,512);g.lineTo(64,20);g.stroke()});
 const corteza=tex(256,512,(g,w,h)=>{g.fillStyle='#8b7558';g.fillRect(0,0,w,h);for(let y=0,f=0;y<h;y+=18,f++)for(let x=(f%2)*21;x<w+42;x+=42){g.fillStyle=['#a18a68','#7a6449','#94805f'][(f+x)%3];g.beginPath();g.moveTo(x-22,y);g.lineTo(x,y+22);g.lineTo(x+22,y);g.lineTo(x,y+8);g.fill();g.strokeStyle='#4a3b2a99';g.lineWidth=2;g.stroke()}});
 /* copa: hojas curvas que suben y caen */
 const copa=(n,el0,el1,largo,cae,giro)=>{const P_=[],U=[];for(let i=0;i<n;i++){const a=i*2.39996+giro,el=el0+(el1-el0)*((i*7)%n)/n,c=Math.cos(a),s=Math.sin(a),L=largo*(.85+((i*13)%7)/30),
   punto=(t,lado)=>{const r=Math.cos(el)*L*t,y=Math.sin(el)*L*t-cae*L*t*t,an=.75*lado;return[c*r-s*an,y-Math.abs(lado)*.22*Math.sin(Math.PI*t),s*r+c*an]};
   for(let k=0;k<7;k++){const t=k/7,u=(k+1)/7;for(const[l,m]of[[-1,0],[0,1]]){const q=[[punto(t,l),(l+1)/2,t],[punto(t,m),(m+1)/2,t],[punto(u,m),(m+1)/2,u],[punto(u,l),(l+1)/2,u]];for(const j of[0,1,2,0,2,3]){P_.push(...q[j][0]);U.push(q[j][1],q[j][2])}}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P_,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.computeVertexNormals();return G};
 const S=[302,-16],W=(o,d)=>[S[0]+.671*d-.741*o,S[1]+.741*d+.671*o],palmas=(window.palmas||[]).concat([W(3.25,33),W(3.25,40),W(3.25,10)]);
 const pon=(geo,m,lista,y,esc)=>{const im=new T.InstancedMesh(geo,m,lista.length),o=new T.Object3D();lista.forEach((p,i)=>{const e=.85+(i*29%11)/36;o.position.set(p[0],y*e,p[1]);o.rotation.y=i*2.1;o.scale.setScalar(e*(esc||1));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.castShadow=true;scene.add(im);return im};
 const verde=hoja(false),seca=hoja(true),mh=map=>std({map,alphaTest:.3,side:T.DoubleSide,roughness:.8,envMapIntensity:.3});
 pon(new T.CylinderGeometry(.22,.32,7,14,6,true).translate(0,3.5,0),std({map:corteza,roughness:1}),palmas,0);
 pon(new T.SphereGeometry(.45,12,9).scale(1,1.5,1),std({map:corteza,roughness:1}),palmas,6.9);
 for(const[g,t]of[[copa(24,-.15,1.3,3.8,.55,0),verde],[copa(9,-1.2,-.5,2.6,.3,1),seca]]){const im=pon(g,mh(t),palmas,7.3);im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.3,side:T.DoubleSide})}
 const deg=(w,h,pinta)=>new T.MeshBasicMaterial({map:tex(w,h,pinta),transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-24});
 /* oclusión en el encuentro de fachadas y suelo */
 const franja=deg(4,64,g=>{const r=g.createLinearGradient(0,0,0,64);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=r;g.fillRect(0,0,4,64)});
 const p=[],u=[],cara=(A,B,C,D)=>{for(const[q,a,b]of[[A,0,0],[B,1,0],[C,1,1],[A,0,0],[C,1,1],[D,0,1]]){p.push(...q);u.push(a,b)}};
 /* v=0 (borde oscuro) va en la arista */
 for(const[,an]of P.e)an.forEach(r=>r.forEach((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1)return;const nx=dz/L,nz=-dx/L,q=(c,o,y)=>[c[0]+nx*o,y,c[1]+nz*o];
   cara(q(a,.05,.09),q(b,.05,.09),q(b,1.7,.09),q(a,1.7,.09));cara(q(a,.09,0),q(b,.09,0),q(b,.09,2.2),q(a,.09,2.2))}));
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));scene.add(new T.Mesh(G,franja));
}
/* CLIMA REAL DE PALMA: hora, posición del sol, nubes, lluvia y niebla (datos de Open-Meteo) */
{const LAT=39.575*Math.PI/180,LON=2.654,clima={code:0,nubes:20,viento:8,dir:0,lluvia:0,vis:30000,temp:null};
 const Q=new URLSearchParams(location.search).get('cielo'),DT=Q&&Date.parse(Q)?Date.parse(Q)-Date.now():0;
  const sol=()=>{const R_=Math.PI/180,d=(Date.now()+DT)/864e5-10957.5,g=(357.529+.98560028*d)*R_,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*R_,e=23.439*R_,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),de=Math.asin(Math.sin(e)*Math.sin(L)),H=((18.697374558+24.06570982441908*d)*15+LON)*R_-ra,
   al=Math.asin(Math.sin(LAT)*Math.sin(de)+Math.cos(LAT)*Math.cos(de)*Math.cos(H)),az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(LAT)-Math.tan(de)*Math.cos(LAT))+Math.PI;
   return[-Math.sin(az)*Math.cos(al),Math.sin(al),Math.cos(az)*Math.cos(al)]};
 const U={sol:{value:new T.Vector3(0,1,0)},cob:{value:.2},t:{value:0},vto:{value:new T.Vector2(1,0)},arriba:{value:new T.Color()},horizonte:{value:new T.Color()},luz:{value:new T.Color()},estrellas:{value:0}};
 const domo=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sol,arriba,horizonte,luz;uniform vec2 vto;uniform float cob,t,estrellas;varying vec3 v;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
  void main(){vec3 d=normalize(v);float y=max(d.y,0.),s=max(dot(d,sol),0.);
   vec3 c=mix(horizonte,arriba,pow(y,.55));
   c+=luz*(pow(s,900.)*3.+pow(s,40.)*.3+pow(s,5.)*.12)*(1.-cob*.85);
   
   vec2 p=d.xz/(y+.12)*1.5+vto*t;float f=fbm(p+fbm(p*.7)*.8);
   float m=smoothstep(.86-cob*.72,1.02-cob*.55,f)*smoothstep(0.,.12,d.y);
   float sombra=fbm(p+sol.xz*.18);
   vec3 nube=mix(horizonte*.8+luz*.45,horizonte*.55,clamp((sombra-.35)*2.2+cob*.35,0.,1.));
   gl_FragColor=vec4(mix(c,nube,m*.95),1.);}`}));
 domo.frustumCulled=false;domo.renderOrder=-10;domo.onBeforeRender=()=>{};scene.add(domo);
  /* CIELO REAL: AR(h) Dec(°) magnitud color (J2000) */
  try{const CAT=`6.752 -16.72 -1.46 b;14.261 19.18 -.05 o;18.616 38.78 .03 b;5.278 46 .08 y;5.242 -8.2 .13 b;7.655 5.22 .34 w;5.919 7.41 .5 r;19.846 8.87 .77 w;4.599 16.51 .85 o;16.49 -26.43 1 r;13.42 -11.16 .98 b;7.755 28.03 1.14 o;22.961 -29.62 1.16 w;20.69 45.28 1.25 w;10.139 11.97 1.35 b;6.977 -28.97 1.5 b;7.577 31.89 1.58 w;17.56 -37.1 1.62 b;5.418 6.35 1.64 b;5.438 28.61 1.65 b;5.604 -1.2 1.69 b;5.679 -1.94 1.77 b;12.9 55.96 1.77 w;3.405 49.86 1.8 y;11.062 61.75 1.8 o;7.14 -26.39 1.84 y;13.792 49.31 1.86 b;5.992 44.95 1.9 w;6.629 16.4 1.92 w;2.53 89.26 1.98 y;6.378 -17.96 1.98 b;9.46 -8.66 1.98 o;2.12 23.46 2 o;0.727 -17.99 2.04 o;18.921 -26.3 2.05 b;0.14 29.09 2.06 b;1.162 35.62 2.06 r;5.796 -9.67 2.07 b;14.845 74.16 2.08 o;17.582 12.56 2.08 w;3.136 40.96 2.12 b;2.065 42.33 2.1 o;11.818 14.57 2.14 w;20.37 40.26 2.23 y;15.578 26.71 2.23 w;17.943 51.49 2.23 o;0.675 56.54 2.24 o;5.533 -0.3 2.23 b;0.153 59.15 2.27 y;13.399 54.93 2.27 w;16.006 -22.62 2.3 b;11.031 56.38 2.37 w;14.75 27.07 2.37 o;21.736 9.88 2.39 o;0.945 60.72 2.47 b;17.173 -15.72 2.43 w;23.063 28.08 2.42 r;11.897 53.69 2.44 w;21.31 62.59 2.45 w;20.77 33.97 2.48 o;23.079 15.21 2.49 b;3.038 4.09 2.53 r;11.235 20.52 2.56 w;5.545 -17.82 2.58 y;12.263 -17.54 2.59 b;15.283 -9.38 2.61 b;15.738 6.43 2.63 o;1.911 20.81 2.65 w;1.43 60.24 2.68 w;19.771 10.61 2.72 o;16.503 21.49 2.77 y;3.791 24.11 2.87 b;3.82 24.05 3.6 b;3.763 24.37 3.7 b;3.747 24.11 3.7 b;3.772 23.95 4.1 b;19.512 27.96 3.1 y;19.749 45.13 2.87 b;21.526 -5.57 2.9 y;12.257 57.03 3.3 w;1.907 63.67 3.35 b;18.982 32.69 3.25 b;18.835 33.36 3.5 w;5.586 -5.91 2.8 b;5.59 -5.39 4 b`;
  const COL={b:[.7,.8,1],w:[1,1,1],y:[1,.95,.8],o:[1,.82,.6],r:[1,.68,.5]};
  const eq=(ra,de)=>{const a=ra*Math.PI/12,d=de*Math.PI/180;return new T.Vector3(Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d))};
  const M={value:new T.Matrix3()},tt={value:0};
  const capa=(lista,titila)=>{const p=[],c=[],m=[];for(const[v,col,mag]of lista){p.push(v.x,v.y,v.z);c.push(...col);m.push(mag)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('tono',new T.Float32BufferAttribute(c,3));g.setAttribute('mag',new T.Float32BufferAttribute(m,1));
   const o=new T.Points(g,new T.ShaderMaterial({uniforms:{M,tt,estrellas:U.estrellas,cob:U.cob,px:{value:Math.min(devicePixelRatio,2)},tit:{value:titila}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform mat3 M;uniform float tt,estrellas,cob,px,tit;attribute vec3 tono;attribute float mag;varying vec4 col;
   void main(){vec3 w=M*position;float f=fract(sin(dot(position.xy,vec2(91.7,47.3)))*4375.5);
   float aire=1.-smoothstep(0.,.7,w.y);float par=1.+tit*(.12+.4*aire)*sin(tt*(4.+f*7.)+f*60.)*sin(tt*(2.3+f*3.)+f*17.);
   float b=clamp(pow(2.512,-mag*.45),.07,1.6);
   col=vec4(tono,min(1.,b*par)*pow(estrellas,3.)*(1.-cob*.9)*smoothstep(0.,.2,w.y));
   gl_PointSize=px*(1.3+2.4*min(b,1.3));gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*w*600.,1.);}`,
   fragmentShader:'varying vec4 col;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col.rgb,col.a*(1.-smoothstep(.3,1.,r)));}'}));
   o.frustumCulled=false;o.renderOrder=-9;scene.add(o);return o};
  const fijas=capa(CAT.split(';').map(s=>{const[a,d,m,c]=s.split(' ');return[eq(+a,+d),COL[c],+m]}),1);
  /* estrellas débiles simuladas, concentradas en el plano real de la Vía Láctea */
  const polo=eq(12.857,27.13),centro=eq(17.761,-29.01),lado=polo.clone().cross(centro).normalize(),debiles=[];
  for(let i=0;i<3200;i++){let v;if(i<2000){const l=Math.random()*6.2832,b=(Math.random()+Math.random()+Math.random()-1.5)*.22;
    v=centro.clone().multiplyScalar(Math.cos(l)*Math.cos(b)).addScaledVector(lado,Math.sin(l)*Math.cos(b)).addScaledVector(polo,Math.sin(b))}
   else v=(()=>{const z=Math.random()*2-1,a=Math.random()*6.2832,r=Math.sqrt(1-z*z);return new T.Vector3(r*Math.cos(a),r*Math.sin(a),z)})();
   debiles.push([v,[.8,.85,1],4.2+Math.random()*2])}
  capa(debiles,.5);
  /* planetas: elementos orbitales aproximados (JPL): a e i L peri nodo dL/siglo */
  const EL=[[.723336,.006777,3.3947,181.979,131.602,76.68,58517.815,-4.2,COL.y],[1.52371,.093394,1.8497,-4.553,-23.944,49.56,19140.303,.5,COL.r],[5.202887,.048386,1.3044,34.396,14.728,100.474,3034.746,-2.3,COL.y],[9.536676,.053862,2.486,49.954,92.599,113.662,1222.494,.7,COL.o]],TIERRA=[1.000003,.016711,0,100.465,102.938,0,35999.372];
  const helio=([a,e,i,L,pe,no,dL],s)=>{const R=Math.PI/180,m=((L+dL*s-pe)%360)*R;let E=m;for(let k=0;k<6;k++)E=m+e*Math.sin(E);
   const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),w=(pe-no)*R,O=no*R,I=i*R,
   u=x*Math.cos(w)-y*Math.sin(w),q=x*Math.sin(w)+y*Math.cos(w);
   return new T.Vector3(u*Math.cos(O)-q*Math.sin(O)*Math.cos(I),u*Math.sin(O)+q*Math.cos(O)*Math.cos(I),q*Math.sin(I))};
  const dias=()=>(Date.now()+DT)/864e5-10957.5,eje=new T.Vector3(1,0,0);
  const planetas=()=>{const s=dias()/36525,t=helio(TIERRA,s);return EL.map(p=>[helio(p,s).sub(t).normalize().applyAxisAngle(eje,23.439*Math.PI/180),p[8],p[7]])};
  capa(planetas(),0);
  fijas.onBeforeRender=()=>{const S=((18.697374558+24.06570982441908*dias())*15+LON)*Math.PI/180,c=Math.cos(S),s=Math.sin(S),f=Math.cos(LAT),g=Math.sin(LAT);
   M.value.set(s,-c,0, f*c,f*s,g, -g*c,-g*s,f);tt.value=performance.now()/1000%1000};}catch(e){console.error('cielo',e);setTimeout(()=>alert('Error en el cielo: '+e.message),500)}

 /* lluvia */
 const N=2200,pos=new Float32Array(N*6),gotas=Array.from({length:N},()=>[Math.random()*60-30,Math.random()*25,Math.random()*60-30]),lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(pos,3));
 const lluvia=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xaebdcc,transparent:true,opacity:.45}));lluvia.frustumCulled=false;scene.add(lluvia);
 const rot=document.createElement('div');rot.id='meteo';document.body.appendChild(rot);
 const C=h=>new T.Color(h),mezcla=(a,b,k)=>C(a).lerp(C(b),Math.max(0,Math.min(1,k)));
 let nocheReal=null,conectado=false;
 const aplica=()=>{const s=sol(),alt=s[1],dia=Math.max(0,Math.min(1,(alt+.1)/.3)),ocaso=Math.max(0,1-Math.abs(alt-.02)/.22),k=clima.nubes/100,cubierto=Math.max(0,(k-.5)*2);
  const n=alt<-.03;if(n!==nocheReal){nocheReal=n;if(noche!==n)luzTecla('n')}
  window.solDir=alt>0?s:[.35,.8,.45];
  U.sol.value.set(...s);U.cob.value=k;U.estrellas.value=1-dia;U.vto.value.set(Math.sin(clima.dir*.01745),-Math.cos(clima.dir*.01745)).multiplyScalar(clima.viento*.0009);
  U.arriba.value.copy(mezcla(0x050a18,0x2f72b8,dia).lerp(mezcla(0x0b0f18,0x77848f,dia),cubierto));
  U.horizonte.value.copy(mezcla(0x10192a,0xc4dcec,dia).lerp(C(0xf0925a),ocaso*(1-cubierto)*.8).lerp(mezcla(0x141a24,0x93a2b2,dia),cubierto));
  U.luz.value.copy(mezcla(0xff8a3c,0xfff3d6,alt*3).multiplyScalar(alt>-.05?1:0));
  const vis=Math.max(160,Math.min(520,clima.vis/25));scene.fog.near=vis*.2;scene.fog.far=vis;scene.fog.color.copy(U.horizonte.value);
  sun.color.copy(mezcla(0xff9a50,0xfff4e0,alt*3));sun.intensity=n?.07:(.15+1.45*dia)*(1-k*.7);hemi.intensity=n?.16:.3+.2*dia+cubierto*.25;R.toneMappingExposure=1.25-cubierto*.15;
  const w=clima.code,txt=w>=95?'tormenta':w>=80?'chubascos':w>=71&&w<=77?'nieve':w>=61?'lluvia':w>=51?'llovizna':w>=45?'niebla':w>=3?'cubierto':w>=1?'algunas nubes':'despejado';
  rot.textContent='Palma · '+new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'})+(conectado?' · '+Math.round(clima.temp)+' °C · '+txt:' · sin datos del tiempo (cielo estimado)')};
 const pide=()=>fetch('https://api.open-meteo.com/v1/forecast?latitude=39.575&longitude=2.654&current=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m,wind_direction_10m,visibility').then(r=>r.json()).then(({current:c})=>{Object.assign(clima,{code:c.weather_code,nubes:c.cloud_cover,viento:c.wind_speed_10m,dir:c.wind_direction_10m,lluvia:c.precipitation,vis:c.visibility||30000,temp:c.temperature_2m});conectado=true;aplica()}).catch(()=>{});
 let antes=performance.now();
 const anima=t=>{const dt=Math.min(.05,(t-antes)/1000);antes=t;U.t.value+=dt;domo.position.copy(camera.position);scene.fog.color.copy(U.horizonte.value);
  const moja=clima.lluvia>0||(clima.code>=51&&clima.code<=67)||clima.code>=80;lluvia.visible=moja&&!interior;
  if(lluvia.visible){gotas.forEach((g,i)=>{g[1]-=18*dt;if(g[1]<0)g[1]+=25;const x=camera.position.x+g[0],y=g[1],z=camera.position.z+g[2];pos.set([x,y,z,x,y+.55,z],i*6)});lg.attributes.position.needsUpdate=true}
  requestAnimationFrame(anima)};
 setTimeout(()=>{aplica();pide();requestAnimationFrame(anima);setInterval(aplica,5000);setInterval(pide,600000)},0);
}
/* NOCHE Y NAVIDAD: halos de farolas, árboles con luces y fachada de El Corte Inglés */
{const noct=new T.Group();noct.visible=false;scene.add(noct);
 const brillo=tex(64,64,g=>{const d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.25,'rgba(255,255,255,.6)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64)});
 const ad=o=>Object.assign({map:brillo,transparent:true,depthWrite:false,blending:T.AdditiveBlending},o);
 const puntos=(p,color,size)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial(ad({color,size})));o.frustumCulled=false;noct.add(o)};
 /* farolas: halo en el globo y charco de luz en el suelo */
 const F=window.farolas||[];puntos(F.flatMap(([a,b])=>[a,4.75,b]),0xffc46a,2.6);
 {const im=new T.InstancedMesh(new T.CircleGeometry(5.5,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial(ad({color:0xffa640,opacity:.34,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18})),F.length),o=new T.Object3D();
  F.forEach(([a,b],i)=>{o.position.set(a,.075,b);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;noct.add(im)}
 /* árboles: luces enrolladas en tronco y ramas, y bolas colgantes */
 const luces_=[],bolas=[];
 const arboles=P.t.filter(([a,b],i)=>i%2==0&&Math.min(Math.hypot(a-340,b-20),Math.hypot(a-150,b+220))<260).slice(0,60);
 arboles.forEach(([a,b],n)=>{
  for(let i=0;i<110;i++){const g=i*.75,y=.3+i*.028;luces_.push(a+Math.cos(g)*.3,y,b+Math.sin(g)*.3)}
  for(let r=0;r<7;r++){const g=r*.9+n;for(let i=0;i<60;i++){const t=i/59,rad=.3+t*2.1,w=i*2.4;
    luces_.push(a+Math.cos(g)*rad+Math.cos(w)*.12,2.9+Math.sin(t*2)*2.6+Math.sin(w)*.12,b+Math.sin(g)*rad+Math.sin(w)*.12)}}
  if(n%2==0){const cx=a+Math.cos(n)*1.9,cz=b+Math.sin(n)*1.9;for(let i=0;i<120;i++){const y=1-2*(i+.5)/120,r=Math.sqrt(1-y*y),g=i*2.4;bolas.push(cx+Math.cos(g)*r*.5,3.1+y*.5,cz+Math.sin(g)*r*.5)}}});
 puntos(luces_,0xffd783,.17);puntos(bolas,0xfff0c0,.15);
 /* El Corte Inglés (Alexandre Rosselló): cortina de hilos LED, columnas y rótulo en la fachada a la avenida */
 const A=[101.9,-280.2],B=[171.9,-205.2],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=uz,nz=-ux;
 const hilos=(rx,ry)=>{const t=tex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let x=4;x<w;x+=11){g.fillStyle='rgba(190,205,225,.22)';g.fillRect(x,0,1,h);
   for(let y=Math.random()*9;y<h;y+=7+Math.random()*5){g.fillStyle=Math.random()<.2?'#ffffff':'#d9e6ff';g.fillRect(x-1.5,y,3.5,4)}}},rx,ry);return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide})};
 const sitio=(o,d,y,sep)=>{o.position.set(A[0]+ux*d+nx*sep,y,A[1]+uz*d+nz*sep);o.rotation.y=Math.atan2(nx,nz);return o};
 /* fachada real: paneles claros reflectantes, ranuras verticales, torre de vidrio y planta baja porticada */
 const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;let H=30,cer=12;
 for(const[alt,an]of P.e)for(const r of an)r.forEach((a,i)=>{const b=r[(i+1)%r.length],d=Math.hypot((a[0]+b[0])/2-mx,(a[1]+b[1])/2-mz);if(d<cer){cer=d;H=Math.max(30,alt+.3)}});
 const cara=tex(2048,1024,(g,w,h)=>{const vid=w*.91;g.fillStyle='#d3d0c9';g.fillRect(0,0,w,h);
  for(let x=0;x<vid;x+=62)for(let y=0;y<h;y+=73){const v=Math.random()*26-13;g.fillStyle='rgb('+(205+v|0)+','+(204+v|0)+','+(199+v|0)+')';g.fillRect(x+1,y+1,60,71)}
  const r=g.createLinearGradient(0,0,w,h);r.addColorStop(0,'rgba(120,160,200,.3)');r.addColorStop(.45,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(150,130,100,.28)');g.fillStyle=r;g.fillRect(0,0,vid,h);
  for(let x=170;x<vid-100;x+=300){g.fillStyle='#33504a';g.fillRect(x,0,20,h);g.fillStyle='#8d8b86';g.fillRect(x+34,0,8,h)}
  g.fillStyle='#35606a';g.fillRect(vid,0,w-vid,h);for(let y=0;y<h;y+=90){g.fillStyle='#8fbcc9';g.fillRect(vid+8,y+8,w-vid-16,74)}g.fillStyle='#1f3a3c';for(let x=vid;x<w;x+=46)g.fillRect(x,0,6,h)});
 const piedra=std({color:0xb9b3a7,roughness:.7}),metal_=std({color:0xbdb8ad,metalness:.65,roughness:.32});
 const pon=(geo,m,d,y,sep)=>{const o=sitio(new T.Mesh(geo,m),d,y,sep);o.receiveShadow=true;scene.add(o);return o};
 pon(new T.PlaneGeometry(L,H-5.6),std({map:cara,roughness:.3,metalness:.2}),L/2,(H+5.6)/2,.3);
 for(let k=0;k<7;k++)pon(new T.BoxGeometry(.55,H-7,.45),piedra,L*(.14+k*.128),(H+7)/2,.4);
 pon(new T.BoxGeometry(L,.5,.7),piedra,L/2,H,.3);
 const bajo=tex(1024,128,(g,w,h)=>{g.fillStyle='#1d2124';g.fillRect(0,0,w,h);for(let x=8;x<w;x+=74){g.fillStyle=Math.random()<.5?'#8a7448':'#3d4a52';g.fillRect(x,34,56,88)}});
 pon(new T.PlaneGeometry(L,5.3),new T.MeshBasicMaterial({map:bajo}),L/2,2.65,.2);
 for(let d=4;d<L;d+=9.5)pon(new T.BoxGeometry(.8,5.3,.8),piedra,d,2.65,1.7);
 pon(new T.CylinderGeometry(.55,.55,L,14).rotateZ(Math.PI/2),metal_,L/2,5.55,2.45);
 /* ático retranqueado y rótulos verdes luminosos en la cubierta */
 {const atico=std({color:0xc9c6bf,roughness:.7});const at=sitio(new T.Mesh(new T.BoxGeometry(L*.86,3.6,10),atico),L*.5,H+1.8,-8);scene.add(at);
  const letra=tex(1024,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#35f088';g.strokeStyle='#08532c';g.lineWidth=8;g.font='italic 800 118px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('El Corte Inglés',w/2,h/2,w-24);g.fillText('El Corte Inglés',w/2,h/2,w-24)});
  const rotulo_=an=>new T.Mesh(new T.PlaneGeometry(an,an*160/1024),new T.MeshBasicMaterial({map:letra,transparent:true,side:T.DoubleSide,fog:false,toneMapped:false}));
  const halo=an=>new T.Mesh(new T.PlaneGeometry(an*1.25,an*.32),new T.MeshBasicMaterial({color:0x1fd870,map:tex(128,64,g=>{const r=g.createRadialGradient(64,32,0,64,32,64);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#000000');g.fillStyle=r;g.fillRect(0,0,128,64)}),transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(sitio(rotulo_(22),L*.55,H+4.2,-2.6),sitio(halo(22),L*.55,H+4.2,-2.75));
  for(const[m,sep]of[[rotulo_(18),.3],[halo(18),.15]]){m.position.set(B[0]-nx*13+ux*sep,H+3.2,B[1]-nz*13+uz*sep);m.rotation.y=Math.atan2(ux,uz);scene.add(m)}}
 const cortina=sitio(new T.Mesh(new T.PlaneGeometry(L,18),hilos(L/9,2)),L/2,15.5,.75);scene.add(cortina);
 const col=hilos(.6,.6);for(let d=4;d<L;d+=9.5){const c=sitio(new T.Mesh(new T.CylinderGeometry(.6,.6,4.6,16,1,true),col),d,2.3,1.7);scene.add(c)}
 scene.add(sitio(new T.Mesh(new T.BoxGeometry(L,.7,2.4),std({color:0xaaa396,metalness:.6,roughness:.35})),L/2,5.6,1.2));
 const rot=tex(1024,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#2ee57a';g.shadowColor='#0b6b35';g.shadowBlur=10;g.font='800 82px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EL CORTE INGLES',w/2,h/2,w-20)});
 scene.add(sitio(new T.Mesh(new T.PlaneGeometry(22,2.05),new T.MeshBasicMaterial({map:rot,transparent:true,fog:false})),L*.62,7.1,2.6));
 noct.add(sitio(new T.Mesh(new T.PlaneGeometry(29,5.5),new T.MeshBasicMaterial(ad({color:0x21c063,opacity:.45}))),L*.62,7.1,2.5));
 /* resplandor de la cortina sobre la acera */
 const suelo_=sitio(new T.Mesh(new T.PlaneGeometry(L,12),new T.MeshBasicMaterial(ad({color:0xbfd4ff,opacity:.3}))),L/2,.08,5);suelo_.rotation.order='YXZ';suelo_.rotation.x=-Math.PI/2;noct.add(suelo_);
 /* seis luces reales que siguen a las farolas más cercanas al coche */
 const NL=matchMedia('(pointer:coarse)').matches?2:14,reales=Array.from({length:NL},()=>{const l=new T.PointLight(0xffb45a,0,18,1.6);scene.add(l);return l});let antes=0;
 window.navidad=(oscuro,px,pz)=>{noct.visible=oscuro;col.color.setScalar(oscuro?1:.75);cortina.material.color.setScalar(oscuro?1:.75);
  if(oscuro)hemi.intensity=.2;
  const t=performance.now();if(t-antes<60)return;antes=t;
  const cerca=F.map(q=>[Math.hypot(q[0]-px,q[1]-pz),q]).sort((a,b)=>a[0]-b[0]);
  reales.forEach((l,i)=>{const q=cerca[i]&&cerca[i][1];const lim=cerca[NL]?cerca[NL][0]:1e9,k=q?Math.max(0,Math.min(1,(lim-cerca[i][0])/(lim*.35||1))):0;l.intensity=oscuro?1.3*k:0;if(q)l.position.set(q[0],4.5,q[1])})};
}
 /* plano para el GPS */
 const g=lienzo.getContext('2d'),esc=1024/R_;g.fillStyle='#2b2f33';g.fillRect(0,0,2048,2048);g.setTransform(esc,0,0,esc,1024,1024);g.lineCap=g.lineJoin='round';
 const traza=r=>{r.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]))};
 for(const[t,an]of P.a){g.fillStyle={verde:'#3c5a35',agua:'#2f6f8f',arena:'#8a7a55',parking:'#474c52',peaton:'#4a463d'}[t];g.beginPath();an.forEach(traza);g.fill('evenodd')}
 g.fillStyle='#4b4540';for(const[,an]of P.e){g.beginPath();an.forEach(r=>{traza(r);g.closePath()});g.fill('evenodd')}
 for(const[p,an,t]of P.c){g.strokeStyle=t==2?'#8b8270':'#c3c9cf';g.lineWidth=an*.85;g.beginPath();traza(p);g.stroke()}
 for(const[x_,z_,,c]of P.s){g.fillStyle=['#ff6b5e','#4ade80','#60a5fa','#ffb000','#e9d5ff'][c];g.fillRect(x_-1.2,z_-1.2,2.4,2.4)}
}
{const c=document.createElement('div');c.style.cssText='order:99;max-width:230px;margin-top:4px;padding:8px 10px;border-top:1px solid #ffffff30;font-size:11px;line-height:1.5';
const a=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener" style="color:var(--luz)">'+t+'</a>';
c.innerHTML='<b>Créditos</b><br>Mapa: © colaboradores de '+a('https://www.openstreetmap.org/copyright','OpenStreetMap')+' (ODbL)<br>Personaje: «Male Body» de Alexander Antipov (Sketchfab, CC BY 4.0), simplificado y coloreado. McLaren P1: «McLaren P1» de vecarz (Sketchfab, CC BY 4.0), adaptado<br>BMW M4: «BMW M4 Modified Widebody @knitro_builds» de '+a('https://sketchfab.com/3d-models/bmw-m4-modified-widebody-knitro-builds-6e325ec23a0f41c08366472b34b8f8c8','knitro_builds')+' ('+a('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'), optimizado<br>Motor 3D: '+a('https://threejs.org','three.js')+' (MIT)';
c.innerHTML+='<div style=\"margin-top:8px;opacity:.7\">Versión beta '+VERSION+'</div>';
document.getElementById('menu').appendChild(c)}

const rotulo=document.createElement('div');rotulo.style.cssText='position:absolute;left:0;right:0;top:0;padding:3px 8px;background:#111418cc;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
const credito=document.createElement('div');credito.textContent='© OpenStreetMap';credito.style.cssText='position:absolute;right:3px;bottom:2px;font-size:9px;background:#111418aa;padding:0 3px';
rotulo.id='calle';rotulo.style.cssText='';document.body.append(rotulo);credito.id='cred';document.getElementById('mapa').append(credito);
/* mapa ampliado: ciudad entera con el norte arriba */
let grande=false;const vista_={z:1,x:0,y:0};

document.getElementById('mapa').onclick=()=>ampliar(!grande);
addEventListener('keydown',e=>{if(e.key=='Escape'&&grande)ampliar(false)});
addEventListener('resize',()=>{if(grande)ampliar(true)});

const $=i=>document.getElementById(i);
/* OBSTÁCULOS Y CHOQUES: rectángulos orientados [x,z,rumbo,z0,z1,semiancho] */
const conos=[];
const local=(r,px,pz)=>{const a=px-r[0],b=pz-r[1],c=Math.cos(r[2]),q=Math.sin(r[2]);return[a*c-b*q,a*q+b*c]};
const dentro=(r,px,pz)=>{const[u,w]=local(r,px,pz);return Math.abs(u)<r[5]&&w>r[3]&&w<r[4]};
function borde(r){const o=[],c=Math.cos(r[2]),q=Math.sin(r[2]),n=Math.ceil((r[4]-r[3])/1.2);
 for(let i=0;i<=n;i++){const w=r[3]+(r[4]-r[3])*i/n;for(const u of i==0||i==n?[-r[5],0,r[5]]:[-r[5],r[5]])o.push([r[0]+u*c+w*q,r[1]-u*q+w*c])}return o}
const cuerpos=()=>[[x,z,th,-2.3,2.3,1.0]];
function choca(){return cuerpos().some(window.chocaP||chocaMapa)}
let golpes=0;

/* SONIDO sintetizado (arranca con el primer toque o tecla) */
let au=null,mudo=false,pito=false,frenaba=false,parp=false;

addEventListener('pointerdown',audio);addEventListener('keydown',audio);


/* M4: golpe seco al soltar y ráfaga irregular que se apaga; cada explosión lanza su llama */


/* Motor y escape propios: directos fuera del coche; en el interior llegan desde detrás, filtrados por la cabina */

/* rpm de cada muestra según su frecuencia de encendido medida; el M4 solo llega a 2190 y toma las altas de un seis cilindros */


$('bs').onclick=e=>{e.target.blur();mudo=!mudo;$('bs').classList.toggle('mute',mudo)};
$('bh').onpointerdown=()=>pito=true;$('bh').onpointerup=$('bh').onpointerleave=$('bh').onpointercancel=()=>pito=false;
addEventListener('keydown',e=>{const n=e.key.toLowerCase();if(n=='h')pito=true;if(!e.repeat&&n=='j')$('bs').click()});
addEventListener('keyup',e=>{if(e.key.toLowerCase()=='h')pito=false});
addEventListener('blur',()=>pito=false);

/* CONDUCCIÓN */
/* FÍSICA: Porsche 911 GT3 RS (992). Masa, batalla, motor y cambio según ficha de Porsche; neumáticos, inercia y reparto, estimados */
const CAR={m:1525,L:2.457,a:1.50,b:.957,h:.45,Iz:1700,R:.367,cambios:[3.75,2.38,1.72,1.34,1.11,.96,.84],final:4.27,marchaAtras:3.42,
 par:[[950,260],[3000,370],[5000,430],[6300,465],[7500,450],[8500,434],[9000,395]],arrastre:.528,carga:1.3,muD:1.42,muT:1.46,dirMax:.49,relacion:14.1};
let vy=0,guin=0,rpm=950,mar=0,corte=0,freno=0,acel=0;
function par(n){const p=CAR.par;for(let i=1;i<p.length;i++)if(n<=p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*Math.max(0,n-p[i-1][0])/(p[i][0]-p[i-1][0]);return 0}
const vueltas=(u,i)=>Math.abs(u)/CAR.R*CAR.cambios[i]*CAR.final*9.5493;
function limiteDir(u){return Math.min(CAR.dirMax,Math.atan(CAR.L*11.5/Math.max(u*u,1))+.035*Math.min(1,u/15))}
/* entrada: volante de -1 (derecha) a 1 (izquierda) */
let tc=true,patina=0,derrape=0,alfaD=0,alfaT=0,ayS=0;
function conducir(dt,gas,brk,giro,analog){
 const C=CAR,g=9.81,obj=giro*limiteDir(Math.abs(v)),ritmo=dt*(analog?2.2:1.1)/(1+Math.abs(v)*.04)*(Math.abs(obj)<Math.abs(d)?2:1);
 d+=Math.max(-ritmo,Math.min(ritmo,obj-d));
 freno+=(brk-freno)*Math.min(1,dt*14);corte=Math.max(0,corte-dt);
 /* PDK de 7 marchas */
 const neutro=manual&&sel==0;
 if(manual){}else if(rev)mar=0;else if(!corte){if(mar<CAR.cambios.length-1&&vueltas(v,mar)>(4300+gas*4500)*Math.min(1,(CAR.corte||9000)/9000+(CAR.corte<8000?.02:0))){mar++;corte=.09}else if(mar>0&&vueltas(v,mar)<2100+gas*3300&&vueltas(v,mar-1)<8400){mar--;corte=.09}}
 const rel=(rev?C.marchaAtras:C.cambios[mar])*C.final,giroMotor=neutro?0:Math.abs(v)/C.R*rel*9.5493;
 const meta=neutro?(CAR.ralenti||950)+gas*((CAR.corte||9000)-(CAR.ralenti||950)):Math.min(CAR.corte||9000,Math.max(CAR.ralenti||950,giroMotor,Math.abs(v)<12&&!rev&&mar==0?950+gas*5600:0,Math.abs(v)<1?950+gas*5500:0));
 rpm+=((patina?8200:meta)-rpm)*Math.min(1,dt*(neutro?7:18));
 /* marcha larga a pocas vueltas: el motor empuja poco */
 const ahogo=manual&&mar>0?Math.max(.2,Math.min(1,giroMotor/2200)):1;
 const n=Math.ceil(dt/.002),h=dt/n;
 for(let i=0;i<n;i++){
  const u=Math.abs(v),sg=v>0?1:v<0?-1:(rev?-1:1),baja=u*u*C.carga;
  const dLon=C.m*acel*C.h/C.L,ay=v*guin;ayS+=(ay-ayS)*Math.min(1,h*12);
  const eje=(est,dLat,mu)=>{let cap=0,F=0;for(const q of[-1,1]){const f=Math.max(100,est/2+q*dLat);F+=f;cap+=f*mu*(1-.08*(f/4000-1))}return[F,cap/F]};
  const dLat=C.m*ayS*C.h/1.6;
  const[Fzd,muD]=eje(C.m*g*C.b/C.L-dLon+baja*.4,dLat*.53,C.muD),[Fzt,muT]=eje(C.m*g*C.a/C.L+dLon+baja*.6,dLat*.47,C.muT);
  /* motor, retención y frenos */
  let motor=neutro||corte||(rev&&u>12.5)||giroMotor>(CAR.corte||9000)?0:gas*par(rpm)*ahogo*rel*.9/C.R;
  const exceso=motor/(muT*Fzt);patina=!tc&&gas>.6&&(exceso>.9||u<1&&brk>.3)?gas:0;
  motor=Math.min(motor,muT*Fzt*(tc?.93:.99));          /* control de tracción */
  const reten=!neutro&&u>2&&gas<.05?600+giroMotor*.18:0;
  const pide=freno*C.m*g*1.55,reparto=Fzd/(Fzd+Fzt);   /* ABS */
  const Bd=Math.min(pide*reparto,muD*Fzd*.96),Bt=Math.min(pide*(1-reparto),muT*Fzt*.96);
  const Fxd=-sg*(u>.05?Bd:0),Fxt=(rev?-motor:motor)-sg*(u>.05?Bt+reten:0);
  /* neumáticos: ángulo de deriva y círculo de adherencia */
  const dt_=-d*(u<22?.05:-.04);                        /* eje trasero directriz */
  const uu=Math.max(u,3);
  const ad=d*sg-Math.atan2(vy+C.a*guin,uu),at=dt_*sg-Math.atan2(vy-C.b*guin,uu);
  const lat=(F,Fz,mu,B)=>mu*Fz*Math.sin(1.4*Math.atan(B*F.al))*Math.sqrt(Math.max(.15,1-.85*Math.min(1,(F.fx/(mu*Fz))**2)));
  const rl=Math.min(1,uu*h/.3);alfaD+=(ad-alfaD)*rl;alfaT+=(at-alfaT)*rl;
  const Fyd=lat({al:alfaD,fx:Fxd},Fzd,muD,11),Fyt=lat({al:alfaT,fx:patina?muT*Fzt*.85:Fxt},Fzt,muT,14);
  derrape=u>5?Math.abs(alfaT):0;
  /* control de estabilidad */
  const tope=C.muD*g/uu,ref=Math.max(-tope,Math.min(tope,v*Math.tan(d)/(C.L*(1+.0009*u*u))));
  const esc=tc&&u>6?(ref-guin)*C.Iz*3.5:0;
  const resist=sg*(u>.05?C.arrastre*u*u+C.m*g*.013:0);
  const ax=(Fxt+Fxd*Math.cos(d)-Fyd*Math.sin(d)*Math.min(1,u*u/100)-resist)/C.m;
  let nv=v+(ax+vy*guin)*h;
  if(u<.4&&(brk>.05||gas<.02)&&!(gas>.02)){nv=0}
  else if(!rev&&nv<0&&gas<.02)nv=0;else if(rev&&nv>0&&gas<.02)nv=0;
  if(patina&&brk>.3&&u<1)nv=0;
  v=Math.max(-12.5,Math.min(82.2,nv));acel+=(ax-acel)*Math.min(1,h*9);
  vy+=((Fyd*Math.cos(d)+Fyt)/C.m-v*guin)*h;
  guin+=(C.a*Fyd*Math.cos(d)-C.b*Fyt+esc)/C.Iz*h;
  /* a poca velocidad manda la geometría de Ackermann */
  const k=v<0?1:Math.max(0,1-Math.abs(v)/6);
  if(k){const q=Math.min(1,k*h*220),r0=v*(Math.tan(d)-Math.tan(dt_))/C.L;guin+=(r0-guin)*q;vy+=(C.b*r0+v*Math.tan(dt_)-vy)*q}
  /* maniobrando o parado no hay deriva: solo gira si las ruedas avanzan (en parado, nada) */
  if(Math.abs(v)<1.5){guin=v*(Math.tan(d)-Math.tan(dt_))/C.L;vy=C.b*guin+v*Math.tan(dt_);alfaD=alfaT=0}
  th+=guin*h;x+=(Math.sin(th)*v+Math.cos(th)*vy)*h;z+=(Math.cos(th)*v-Math.sin(th)*vy)*h;
 }
}

/* HUMO de neumáticos */
const nube=(()=>{const n=128,d=new Uint8Array(n*n*4),p=Array.from({length:18},()=>[64+(Math.random()-.5)*52,64+(Math.random()-.5)*52]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let t=1;for(const[a,b]of p)t*=1-.32*Math.max(0,1-Math.hypot(x-a,y-b)/34);
  const borde=Math.max(0,Math.min(1,(62-Math.hypot(x-64,y-64))/24));d.set([255,255,255,Math.round(255*(1-t)*borde)],(y*n+x)*4)}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const humos=Array.from({length:200},()=>{const o=new T.Sprite(new T.SpriteMaterial({map:nube,color:0xd6d6d8,transparent:true,depthWrite:false,opacity:0}));o.visible=false;scene.add(o);return{o,t:9,vx:0,vz:0,f:0}});
let nh=0,resto=0;

/* HORA REAL de Palma (Europe/Madrid, con cambio de horario) y noche según la altura del sol */
const fmtPalma=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function alturaSol(f){const r=Math.PI/180,n=(f-Date.UTC(f.getUTCFullYear(),0,0))/864e5,B=2*Math.PI*(n-81)/364,
 ec=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),dec=-23.44*r*Math.cos(2*Math.PI*(n+10)/365),
 H=15*r*(f.getUTCHours()+f.getUTCMinutes()/60+2.658/15+ec/60-12),la=39.575*r;
 return Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H))/r}
let eraNoche=null,visto=0;

/* CUADRO INTERIOR: aguja de rpm y velocidad sobre la esfera central del modelo */
let esfera=null;
/* Cuadro del Aventador: se dibuja sobre su propia esfera (0 rpm abajo, 30° por cada 1000) */
let lambo=null;


/* P1: datos en vivo sobre la pantalla original del modelo. La textura va volteada en vertical y
   coincide con la pieza en píxeles de 1024x512 (se dibuja al doble) */
let p1c=null;


/* M4: datos en vivo sobre la pantalla que trae el modelo (textura de 512, dibujada al doble) */
let m4p=null;



/* GT3 RS: los valores se escriben sobre las pantallas que trae el modelo */
let porsche=null;


const k={};let x,z,th,v,d,rev,dist,modo=0;
let fin=0,intro=true,arrastrado=false;
let manual=true,sel=0;
function reset(){window.prof=window.inclina=0;golpes=0;x=th=v=d=dist=0;x=INICIO[0];z=INICIO[1];th=INICIO[2];vy=guin=acel=freno=corte=mar=0;rpm=950;rev=false;sel=0;modo=0;interior=false;first=true;intro=true;arrastrado=false;giro=-.5}
let first=true,giro=0,elev=.32,zoom=1;reset();
const keys={ArrowUp:'gas',w:'gas',ArrowDown:'brk',s:'brk',' ':'brk',ArrowLeft:'izq',a:'izq',ArrowRight:'der',d:'der'};
function aviso(t){$('aviso').textContent=t;$('aviso').hidden=false;clearTimeout(fin);fin=setTimeout(()=>$('aviso').hidden=true,3000)}
function marcha(){if(!manual&&Math.abs(v)<.5){rev=!rev;v=0}}
/* caja secuencial: sel -1 = R, 0 = N, 1..7 */
function poner(n){sel=n;rev=n==-1;mar=Math.max(0,n-1);corte=.09}
function subir(){if(!manual)return;
 if(sel==-1){if(Math.abs(v)<1)poner(0)}
 else if(sel==0){if(v<-1)return;let n=1;while(n<7&&vueltas(v,n-1)>(CAR.corte||9000))n++;poner(n)}
 else if(sel<CAR.cambios.length)poner(sel+1)}
/* reducir se ignora si el motor pasaría de vueltas */
function bajar(){if(!manual)return;
 if(sel>1){if(vueltas(v,sel-2)<=(CAR.corte||9000))poner(sel-1)}
 else if(sel==1)poner(0);
 else if(sel==0&&Math.abs(v)<1){v=0;poner(-1)}}
const letraMarcha=()=>manual?(sel<0?'R':sel||'N'):letraMarcha();
function modoCambio(){manual=!manual;if(manual){sel=rev?-1:Math.abs(v)<.5?0:mar+1}else if(sel==0)rev=false;aviso(manual?'Cambio manual':'Cambio automático')}
{const b=document.createElement('button');const t=()=>b.textContent='Cambio: '+(manual?'manual':'automático')+' (M)';
 b.onclick=()=>{b.blur();modoCambio();t()};t();setInterval(t,500);$('menu').appendChild(b);
 for(const[txt,f]of[['▼',bajar],['▲',subir]]){const q=document.createElement('button');q.textContent=txt;q.setAttribute('aria-label',txt=='▲'?'Subir marcha':'Bajar marcha');q.style.width='48px';q.onpointerdown=e=>{e.preventDefault();f()};$('r').prepend(q)}}
addEventListener('keydown',e=>{const n=e.key.length>1?e.key:e.key.toLowerCase();if(keys[n]){k[keys[n]]=1;e.preventDefault()}else if(!e.repeat){if(e.ctrlKey)e.preventDefault();if(n=='Control'&&!rev||n=='Shift'&&rev)marcha();if(n=='p')subir();if(n=='o')bajar();if(n=='m')modoCambio();if(n=='c')camara();luzTecla(n)}});
addEventListener('keyup',e=>{const n=e.key.length>1?e.key:e.key.toLowerCase();if(keys[n])k[keys[n]]=0});
addEventListener('blur',()=>{for(const i in k)k[i]=0});
for(const id of ['izq','der','gas','brk']){const b=$(id),up=()=>{k[id]=0;b.classList.remove('on')};
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);k[id]=1;b.classList.add('on')};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;b.oncontextmenu=e=>e.preventDefault()}
$('cam').onclick=e=>{e.target.blur();camara()};$('res').onclick=reset;$('mr').onclick=e=>{e.target.blur();marcha()};

/* JOYSTICK: mando PS5 DualSense (disposición estándar del navegador) */
let antes=[];
function mando(){try{const l=[...navigator.getGamepads()].filter(Boolean);return l.find(g=>/054c|dualsense|wireless controller/i.test(g.id)&&g.mapping=='standard')||l.find(g=>g.mapping=='standard')}catch(e){return null}}
function cerrar(){$('cal').hidden=true}
$('vol').onclick=e=>{e.target.blur();const g=mando();$('cal').hidden=false;$('sig').hidden=true;$('can').textContent='Cerrar';$('msg').style.whiteSpace='pre-line';
 $('msg').textContent=(g?'✅ Mando conectado':'No detecto el mando. Conéctalo por USB o Bluetooth y pulsa cualquier botón. Usa Chrome o Edge con el archivo descargado.')+
 '\n\nStick izquierdo: girar\nR2: acelerar · L2: frenar\nStick derecho: mover cámara\nR1: subir marcha · L1: bajar marcha · R3: manual/automático\n○ D/R (solo automático) · △ cámara (exterior / superior / interior) · □ luces largas (mantener) · ✕ claxon\nCruceta ↑ luces · ← → intermitentes · ↓ emergencia\nL3: día/noche\nCreate: reiniciar · Options: menú'};
$('can').onclick=cerrar;
addEventListener('gamepadconnected',()=>aviso('Mando conectado'));
const zona=a=>Math.abs(a)<.08?0:Math.sign(a)*(Math.abs(a)-.08)/.92;
function leer(){const g=document.hasFocus()?mando():null;if(!g){if(antes[0])pito=false;rafaga=false;antes=[];return null}
 const b=g.buttons.map(q=>q.pressed),si=i=>b[i]&&!antes[i];
 if(b[0]!=!!antes[0])pito=b[0];
 if(si(1))marcha();if(si(3))camara();rafaga=b[2];
 if(si(5))subir();if(si(4))bajar();if(si(10))$('bn').click();if(si(11))modoCambio();
 for(const [i,id] of [[12,'bl'],[13,'bf'],[14,'bq'],[15,'be'],[8,'res']])if(si(i))$(id).click();
 if(si(9))menu();
 antes=b;
 const suave=a=>Math.abs(a)<.12?0:Math.sign(a)*Math.pow((Math.abs(a)-.12)/.88,2.2);
 const rx=suave(g.axes[2]||0),ry=suave(g.axes[3]||0);
 const x_=zona(g.axes[0]||0);
 /* curva suave en el centro y menos giro cuanto más rápido */
 return{rx,ry,dir:x_*(.35+.65*Math.abs(x_)),gas:g.buttons[7]?.value||0,brk:g.buttons[6]?.value||0}}
/* cámara orbital: arrastrar gira, rueda acerca, doble clic centra */
const lz=R.domElement;
{const b=document.createElement('button');const txt=()=>b.textContent='Control de tracción: '+(tc?'sí':'no')+' (X)';txt();
const cambia=()=>{tc=!tc;txt()};b.onclick=()=>{b.blur();cambia()};document.getElementById('menu').appendChild(b);addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()=='x')cambia()})}
const toques=new Map(),sep=()=>{const[a,b]=[...toques.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  lz.onpointerdown=e=>{lz.setPointerCapture(e.pointerId);toques.set(e.pointerId,[e.clientX,e.clientY])};
  lz.onpointerup=lz.onpointercancel=lz.onlostpointercapture=e=>toques.delete(e.pointerId);
lz.onpointermove=e=>{const t=toques.get(e.pointerId);if(!t)return;const dx=e.clientX-t[0],dy=e.clientY-t[1],antes=toques.size==2?sep():0;t[0]=e.clientX;t[1]=e.clientY;
  if(toques.size==2){const ahora=sep();if(antes&&ahora)zoom=Math.max(.5,Math.min(2,zoom*antes/ahora));return}
  if(toques.size==1&&(modo==0||interior)){arrastrado=true;giro-=dx*.006;elev=Math.max(.08,Math.min(1.3,elev+dy*.004))}};
  lz.onwheel=e=>{zoom=Math.max(.5,Math.min(2,zoom*(e.deltaY>0?1.1:.9)))};
lz.ondblclick=()=>{giro=0;elev=.32;zoom=1};
/* menú desplegable */
function menu(){const m=document.getElementById('menu');m.hidden=!m.hidden;document.getElementById('ocultar').textContent=m.hidden?'☰':'✖'}
document.getElementById('ocultar').onclick=e=>{e.target.blur();menu()};
addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()=='u')menu()});
/* aviso antes de cerrar la pestaña: Ctrl+W no se puede bloquear */
addEventListener('beforeunload',e=>{if(dist>0){e.preventDefault();e.returnValue=''}});

/* COCHE: modelo importado */
let animaRuedas=null;
/* el mapa mide lo mismo que el panel derecho */
const OJO=new T.Vector3(.35,1.05,-.2);
/* GARAJE: para añadir un coche, mete su <script type="application/json" id="modelo-xxx"> y una línea aquí.
   'car' permite cambiar valores de CAR (conducción) solo para ese coche. */
const COCHES=[
 {id:'f40',nombre:'Coche rojo clásico',modelo:'modelo-f40',sonido:'sonido-f40',car:{ralenti:1100,corte:7800,deposito:120,m:1050,L:2.45,a:1.42,b:1.03,h:.40,Iz:1350,R:.33,cambios:[2.769,1.722,1.227,.963,.767],final:3.2,par:[[950,230],[2500,320],[3500,460],[4500,640],[5500,690],[6500,685],[7500,655],[8000,540],[8500,400]]}},
 {id:'m4',nombre:'Cupé ancho blanco',modelo:'modelo-m4',sonido:'sonido-m4',car:{ralenti:750,corte:7200,deposito:59,m:1730,L:2.857,a:1.35,b:1.507,h:.48,Iz:2400,R:.34,cambios:[5,3.2,2.143,1.72,1.313,1,.823,.64],final:3.154,marchaAtras:3.478,par:[[950,330],[1800,480],[2750,650],[5500,650],[6250,573],[7200,490],[9000,300]],arrastre:.47,carga:.5,muD:1.25,muT:1.34,dirMax:.55,relacion:14.1}},
 {id:'p1',nombre:'Híbrido dorado',modelo:'modelo-p1',sonido:'sonido-p1',car:{ralenti:1100,corte:8500,deposito:72,m:1490,L:2.67,a:1.53,b:1.14,h:.42,Iz:1800,R:.349,cambios:[3.98,2.61,1.9,1.48,1.16,.91,.69],final:3.31,marchaAtras:2.8,par:[[950,420],[2000,650],[3000,820],[4000,900],[5500,900],[7000,890],[7500,858],[8000,800],[8500,720]],arrastre:.62,carga:1.15,muD:1.5,muT:1.6}},
 {id:'gt3rs',nombre:'Cupé blanco con alerón',modelo:'modelo',car:{}},
 {id:'aventador',nombre:'Descapotable blanco',modelo:'modelo-aventador',sonido:'sonido-aventador',car:{ralenti:950,corte:8500,deposito:90,m:1800,L:2.70,a:1.55,b:1.15,Iz:2100,R:.355,cambios:[3.91,2.44,1.81,1.46,1.19,.97,.84],final:3.6,par:[[950,330],[3000,520],[5500,690],[7000,660],[8250,596],[8500,570],[9000,400]]}},
];
let elegido=null;try{elegido=localStorage.getItem('coche')}catch(e){}
const ACTUAL=COCHES.find(c=>c.id===elegido)||COCHES[0];
Object.assign(CAR,ACTUAL.car);
{const IMG={'f40': 'data:image/webp;base64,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', 'm4': 'data:image/webp;base64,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', 'p1': 'data:image/webp;base64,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', 'gt3rs': 'data:image/webp;base64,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', 'aventador': 'data:image/webp;base64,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'},l=document.createElement('div');
 l.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 12px';
 {const t=document.createElement('div');t.textContent='Coche';t.style.cssText='grid-column:1/-1;font:600 14px system-ui,sans-serif;color:#fff';l.appendChild(t)}
 for(const c of COCHES){const b=document.createElement('button'),i=new Image();i.src=IMG[c.id];i.alt=b.title=c.nombre;i.style.cssText='display:block;width:100%;max-width:180px;height:60px;object-fit:contain';
  b.type='button';b.setAttribute('aria-pressed',c===ACTUAL);b.style.cssText='padding:6px;border-radius:6px;background:transparent;cursor:pointer;border:2px solid '+(c===ACTUAL?'#2fd4ff':'#ffffff38');b.appendChild(i);
  b.onclick=()=>{b.blur();if(c===ACTUAL)return;try{localStorage.setItem('coche',c.id);location.reload()}catch(e){aviso('No se pudo guardar el coche elegido')}};l.appendChild(b)}
 document.getElementById('menu').prepend(l)}
(async()=>{const D=await datos(ACTUAL.modelo),bin=atob(D.z),u8=Uint8Array.from(bin,c=>c.charCodeAt(0));
 const B=await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 window.VIDRIOS=D.retro||null;
 const maps=D.maps.map(src=>{const t=new T.TextureLoader().load(src);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t});
 const piezas={body:new T.Group()},giran=[],pintura=[];
 const SKINS=window.SKINS=[['Blanco',0xffffff],['Rojo',0xff0004],['Amarillo Racing',0xffd000],['Azul Shark',0x1047c9],['Plata GT',0xb8bcc6],['Gris GT',0x504f55],['Azul Dolomita',0x8d99b5],['Verde Racing',0x008c34],['Ultravioleta',0x0f0026],['Negro',0x050505]];
 let ns=0;const bc=document.createElement('button');bc.textContent='Pintura';bc.onclick=()=>{bc.blur();ns=(ns+1)%SKINS.length;window.PINTA=ns;window.SKINS=SKINS;pintura.forEach(m=>m.color.setHex(SKINS[ns][1]));aviso('Pintura: '+SKINS[ns][0])};$('menu').appendChild(bc);coche.add(piezas.body);
 for(const n in D.P){const p=new T.Group(),g=new T.Group();p.position.fromArray(D.P[n][0]);p.add(g);coche.add(p);piezas[n]=g;if(n[0]=='W')giran.push({n,p,g})}
 for(const d of D.parts){const g=new T.BufferGeometry(),q=new Uint16Array(B,d.o[0],d.v*3),P=new Float32Array(d.v*3);for(let i=0;i<P.length;i++)P[i]=d.mn[i%3]+q[i]*d.sc[i%3];
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(B,d.o[1],d.v*3),3,true));
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(B,d.o[2],d.v*2),2));g.setIndex(new T.BufferAttribute(new Uint32Array(B,d.o[3],d.i),1));
  const o0={map:d.map<0?null:maps[d.map],color:new T.Color().fromArray(d.c),side:T.DoubleSide,metalness:d.me,roughness:d.r,envMapIntensity:d.pa?1.1:.8};
  const m=d.pa?new T.MeshPhysicalMaterial(Object.assign(o0,{envMap:env,envMapIntensity:1.45,clearcoat:1,clearcoatRoughness:.03})):std(o0);
  if(d.nm>=0)m.normalMap=maps[d.nm];
  if(d.at)m.alphaTest=.5;
  if(d.ec.some(v=>v>0)){m.emissive.fromArray(d.ec);if(d.em>=0)m.emissiveMap=maps[d.em]}
  if(d.bl){m.transparent=true;m.depthWrite=false;if(d.gl)m.opacity=Math.max(d.op,.15)}
  if(d.lz){m.emissive.setHex(0);m.emissiveMap=null;(FAROS[d.lz]=FAROS[d.lz]||[]).push(m)}
  if(ACTUAL.id=='f40'){
   if(d.pa){m.roughness=.42;m.metalness=.05;m.envMapIntensity=.45;m.clearcoat=.55;m.clearcoatRoughness=.18}
   if(d.gl&&d.mn[1]+d.sc[1]*65535>.95){m.color.setHex(0x223038);m.opacity=.09;m.roughness=.6;m.metalness=0;m.envMapIntensity=.08;m.depthWrite=false}}
  if(d.pa)pintura.push(m);const o=new T.Mesh(g,d.tag=='cuadro'?cuadroModelo(D.esfera):ACTUAL.id=='p1'&&d.map==11&&d.v==255?pantallaP1(D.maps[11]):d.tag=='m4p'?pantallaM4(D.maps[d.map]):ACTUAL.id=='gt3rs'&&d.em==22?pantallaPorsche(D.maps[22]):m);if(d.tag=='oculto'||(ACTUAL.id=='gt3rs'&&d.map==18&&d.v==34))o.visible=false;o.castShadow=d.sh;o.userData.d=d;if(o.material.map)o.material.map.anisotropy=8;(d.g.startsWith('CAL_')?piezas['WHEEL_'+d.g.slice(4)].parent:piezas[d.g]||piezas.body).add(o)}
 
 let sitioPantalla=null;
 if(ACTUAL.id=='f40'){ /* cuadro analógico del salpicadero */
  const cv=document.createElement('canvas');cv.width=1280;cv.height=512;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv),ge=new T.BufferGeometry();
  ge.setAttribute('position',new T.Float32BufferAttribute([0.4675,0.7999,0.7602,0.1602,0.7999,0.7602,0.4675,0.6826,0.7215,0.1602,0.6826,0.7215],3));ge.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));ge.setIndex([0,2,1,1,2,3]);
  const o=new T.Mesh(ge,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,toneMapped:false,fog:false}));sitioPantalla=o;let ult=0;
  tx.anisotropy=8;
  const txt=(s,x,y,px,col,al)=>{g.font='700 '+px+'px \"Chakra Petch\",system-ui,sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)};
  o.onBeforeRender=()=>{const n=performance.now();if(n-ult<40)return;ult=n;const m=window.temps||{agua:80,aceite:80};
   const fd=g.createLinearGradient(0,0,0,512);fd.addColorStop(0,'#191a1b');fd.addColorStop(1,'#070808');g.fillStyle=fd;g.fillRect(0,0,1280,512);
   /* arco de LED de rpm */
   for(let i=0;i<45;i++){const q=(215+i*2.5)*Math.PI/180,on=i<rpm/9000*45,c=i>=38?['#ff3b30','#321110']:i>=31?['#ffc21a','#2e260c']:['#f1f3ee','#222524'];
    g.save();g.translate(640,690);g.rotate(q);g.shadowColor=c[0];g.shadowBlur=on?16:0;g.fillStyle=on?c[0]:c[1];g.fillRect(560,-9,48+i*.6,18);g.restore()}
   for(let k=0;k<=9;k++){const q=(215+k*12.5)*Math.PI/180;txt(''+k,640+525*Math.cos(q),690+525*Math.sin(q),32,'#b9b7ae')}
   g.shadowColor='#ffae2b';g.shadowBlur=12;
   txt(''+Math.round(Math.abs(v)*3.6),640,350,190,'#ffae2b');
   txt(''+letraMarcha(),1040,380,130,'#ffae2b');
   txt(Math.round(m.agua)+'°',230,340,66,'#ffae2b');txt(Math.round(m.aceite)+'°',230,440,66,'#ffae2b');
   g.shadowBlur=0;
   txt('km/h',640,465,34,'#b9b7ae');txt('agua',100,340,28,'#8b8a84');txt('aceite',100,440,28,'#8b8a84');txt('marcha',1040,465,28,'#8b8a84');
   const br=g.createLinearGradient(0,0,500,512);br.addColorStop(0,'#ffffff1c');br.addColorStop(.4,'#ffffff05');br.addColorStop(.41,'#ffffff00');g.fillStyle=br;g.fillRect(0,0,1280,512);
   tx.needsUpdate=true};
 }
 if(sitioPantalla)piezas.body.add(sitioPantalla);
 const st_=piezas.STEER_HR,eje=st_&&new T.Vector3().fromArray(D.P.STEER_HR[1]);
 if(st_)OJO.fromArray(D.P.STEER_HR[0]).add(new T.Vector3(0,.24,-.42));
/* medida del aro (radio y fondo) para colocar las manos */
window.VOL=null;if(st_){const c=new T.Vector3().fromArray(D.P.STEER_HR[0]),a=eje.clone().normalize(),l=[];coche.updateMatrixWorld(true);const inv=coche.matrixWorld.clone().invert(),p=new T.Vector3();
 st_.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.attributes.position,m=inv.clone().multiply(o.matrixWorld);for(let i=0;i<q.count;i+=3){p.fromBufferAttribute(q,i).applyMatrix4(m).sub(c);const h=p.dot(a);l.push([p.addScaledVector(a,-h).length(),h])}});
 l.sort((x,y)=>x[0]-y[0]);if(l.length){const R=l[l.length*.98|0][0],f=l.filter(x=>x[0]>R*.88);window.VOL={c,e:a,r:Math.min(.2,Math.max(.14,R-.018)),o:-f.reduce((s,x)=>s+x[1],0)/f.length}}}
 animaRuedas=(d,paso)=>{for(const w of giran){w.g.rotation.x+=paso/.35;if(w.n.endsWith('F'))w.p.rotation.y=d}if(st_)st_.quaternion.setFromAxisAngle(eje,-d*CAR.relacion)};
const sus=new T.Group();coche.add(sus);sus.add(piezas.body);for(const n in D.P)if(n[0]!='W')sus.add(piezas[n].parent);window.carroc=sus;
document.getElementById('carga').hidden=true;
})().catch(e=>{document.getElementById('carga').hidden=true;aviso('No se pudo cargar el coche: '+e.message)});
let camVx=0,camVy=0,largo=8,fovV=62;const off=new T.Vector3();
setInterval(()=>{for(const m of window.zonasDet||[])m.visible=Math.hypot(m.position.x-camera.position.x,m.position.z-camera.position.z)<DIST_DETALLE},300);
const rayas=document.createElement('div');rayas.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 45%,#fff0 0 2.3deg,#fff5 2.5deg,#fff0 2.8deg 7deg);-webkit-mask-image:radial-gradient(ellipse at 50% 45%,#0000 42%,#000 85%);mask-image:radial-gradient(ellipse at 50% 45%,#0000 42%,#000 85%)';document.body.insertBefore(rayas,R.domElement.nextSibling);
const camPos=new T.Vector3(),look=new T.Vector3();let last=performance.now();
function vista(){interior=!interior;modo=0;giro=0;elev=.32}
function camara(){if(interior){interior=false;modo=0;first=true}else if(modo==0)modo=1;else{modo=0;interior=true}
 giro=0;elev=.32;aviso('Cámara: '+(interior?'interior':modo?'superior':'exterior'))}
addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()=='v')vista()});
{const b=document.createElement('button');b.textContent='Cabina (V)';b.onclick=()=>{b.blur();vista()};$('menu').appendChild(b)}
/* CHOQUES: el coche resbala por el obstáculo y se endereza, sin rebotar hacia atrás */
let ultimoRoce=-1e9;
function desliza([px,pz,pt],now){
 const dx=x-px,dz=z-pz,nuevo=now-ultimoRoce>400,fuerte=nuevo&&Math.abs(v)>8;ultimoRoce=now;vy=guin=0;
 if(fuerte){golpes++;aviso('¡Golpe!');if(au)choque(v)}
 for(const a of[.2,-.2,.45,-.45,.75,-.75,1.1,-1.1,1.35,-1.35]){const c=Math.cos(a),q=Math.sin(a);
  x=px+(dx*c+dz*q)*c;z=pz+(dz*c-dx*q)*c;th=pt+a*.12;
  if(!choca()){v*=1-(1-c)*(nuevo?.5:.03);return}}
 /* de frente: gira poco a poco hasta encontrar salida */
 for(const atras of[0,.05,.12])for(const a of[.05,-.05,.1,-.1]){th=pt+a;const r=atras*(Math.sign(v)||1);x=px-Math.sin(pt)*r;z=pz-Math.cos(pt)*r;
  if(!choca()){v*=.5;return}}
 x=px;z=pz;th=pt;v=0}
/* un fallo en un paso no puede congelar la imagen: se muestra en pantalla y se sigue dibujando */
function tick(now){requestAnimationFrame(tick);
 try{if(paso(now)===false)return}catch(e){fallo(e)}
 try{R.render(scene,camera)}catch(e){fallo(e)}}
function paso(now){
 const foco=document.hasFocus();if(!foco&&now-last<30)return false;
 const dt=Math.max(0,Math.min((now-last)/1000,.05));last=now;
 let s=Math.abs(v);
 const w=leer(),_e=window.entrada=w,gas=window.apie?0:Math.max(k.gas?1:0,w?w.gas:0),brk=window.apie?0:Math.max(k.brk?1:0,w?w.brk:0);
 const antes_v=v,antes_th=th;
 const libre=!choca(),previo=[x,z,th];
 {const tecla=(k.izq?1:0)-(k.der?1:0),mandoG=w&&!tecla;window.congelado||window.apie?v=vy=guin=acel=0:conducir(dt,gas,brk,mandoG?-w.dir:tecla,!!mandoG)}
 s=Math.abs(v);
 if(libre&&v&&choca())desliza(previo,now);
 s=Math.abs(v);
 for(const c of conos)if(!c.rotation.z&&cuerpos().some(q=>dentro(q,c.position.x,c.position.z))){c.rotation.z=Math.PI/2;c.position.y=.35;golpes++}
 dist+=s*dt;
 window.altura&&altura(x,z,th);
 coche.position.set(x,(window.alza||0)+(window.prof||0),z);coche.rotation.order='YXZ';coche.rotation.y=th;coche.rotation.x=window.inclina||0;
 if(s>.3)intro=false;if(!interior&&!intro&&giro&&!arrastrado)giro*=Math.exp(-1.5*dt);
 
 if(animaRuedas)animaRuedas(d,v*dt);
 {const t=1-Math.exp(-9*dt);camVx+=((w?w.rx:0)*1.8-camVx)*t;camVy+=((w?w.ry:0)*.8-camVy)*t;
 if(Math.abs(camVx)>.002||Math.abs(camVy)>.002){arrastrado=true;giro-=camVx*dt;elev=Math.max(.08,Math.min(1.3,elev+camVy*dt))}}
 const rapido=Math.min(1,Math.max(0,(s-8)/62));
 const f=new T.Vector3(Math.sin(th),0,Math.cos(th)),p=coche.position;
 const want=new T.Vector3(),at=new T.Vector3();
 if(modo==0||window.prof<-1){const m=camera.aspect<1?1.35:1;at.copy(p).addScaledVector(f,1);at.y=.8+(window.prof||0);const radio=8*m*zoom,plano_=Math.cos(elev)*radio;want.set(at.x-Math.sin(th+giro)*plano_,at.y+Math.sin(elev)*radio,at.z-Math.cos(th+giro)*plano_)}
 else{want.set(x,90,z-.1);at.set(x,0,z)}
 if(window.prof<-.3){window.camaraP(want)}else if(modo==0&&!interior){const t_=cruce(at.x,at.z,want.x,want.z,want.y);if(t_<1){const q=Math.max(.35,t_-.08);want.x=at.x+(want.x-at.x)*q;want.z=at.z+(want.z-at.z)*q;want.y+=(1-q)*3}}
 fovV+=((interior?62+6*rapido:62+18*rapido)-fovV)*(1-Math.exp(-3*dt));
 {const v_=want.clone().sub(at);if(modo==0)v_.multiplyScalar(Math.tan(31*Math.PI/180)/Math.tan((interior?62:fovV)*Math.PI/360));
 const l=v_.length();if(first){off.copy(v_);largo=l;first=false}else{off.lerp(v_,1-Math.exp(-7*dt));largo+=(l-largo)*(1-Math.exp(-7*dt))}
 off.setLength(largo);camPos.copy(at).add(off);look.copy(at);
 if(modo==0){camPos.y+=Math.sin(now*.047)*.012*rapido*rapido;look.y+=Math.sin(now*.061)*.008*rapido*rapido}}
 rayas.style.opacity=modo==0?(.55*rapido*rapido).toFixed(3):0;
 window.camaraP&&window.camaraP(camPos);camera.position.copy(camPos);camera.lookAt(look);
 if(Math.abs(camera.fov-fovV)>.05||camera.near!=(interior?.04:.3)){camera.fov=fovV;camera.near=interior?.04:.3;camera.updateProjectionMatrix()}
 if(interior){coche.updateMatrixWorld(true);const p_=coche.localToWorld(OJO.clone().add(new T.Vector3(0,.03,-.06))),yaw=giro,inc=.04-elev;
  camera.position.copy(p_);camera.lookAt(coche.localToWorld(OJO.clone().add(new T.Vector3(Math.sin(yaw)*3,inc*3+.27,Math.cos(yaw)*3))))}
 window.persona&&window.persona(dt,w);
 if(interior&&now-tAnt>40){tAnt=now;cuadro(s)}
 sombras(p,now);
 $('vel').textContent=Math.round(s*3.6);$('gear').textContent=letraMarcha();
 luces(now,brk);fachada.emissiveIntensity=scene.background===cielo?0:.9;for(const m of window.extras||[])m.emissiveIntensity=fachada.emissiveIntensity;if(window.fachada2)window.fachada2.emissiveIntensity=fachada.emissiveIntensity;if(window.moderna)window.moderna.emissiveIntensity=fachada.emissiveIntensity;if(now-(rotulo.t||0)>400){rotulo.t=now;let m_=22,l_='';for(const q of P.h.concat(P.s)){const e=Math.hypot(q[0]-x,q[1]-z);if(e<m_){m_=e;l_=q[2]}}rotulo.textContent=(calle(x,z)||'Palma')}sonar(now,s,gas,brk);
 {const ax=Math.max(-14,Math.min(14,acel)),ay=Math.max(-14,Math.min(14,v*guin)),q=susp.gt,paso=dt/4,bache=Math.min(1,Math.abs(v)/30)*.0025*Math.sin(dist*4.7)*Math.sin(dist*1.9);
 for(let i=0;i<4;i++){muelle(q.cab,-ax*.0016,355,23,paso);muelle(q.bal,ay*.0027,390,24,paso);muelle(q.alt,-.03*Math.min(1,v*v/6400)+bache,355,23,paso)}
 if(window.carroc){const c=window.carroc,a=q.cab[0],b=q.bal[0];c.rotation.set(a,0,b);c.position.set(.45*Math.sin(b),q.alt[0],-.45*Math.sin(a))}}
 humear(dt);if(window.navidad)navidad(noche,x,z);
 $('km').textContent=(dist/1000).toFixed(2)+' km';
 {reloj_();
 $('fuel').value=Math.max(0,1-dist/40000);$('lim').className=s*3.6>80?'on':'';
 if(!MOVIL||now-(tick.g||0)>100){tick.g=now;const g=$('gps').getContext('2d'),c=Math.cos(th)*3,q=Math.sin(th)*3;g.setTransform(1,0,0,1,0,0);g.fillStyle='#23301f';g.fillRect(0,0,540,300);
 g.setTransform(-c,-q,q,-c,270,210);g.drawImage(lienzo,-P.r-x,-P.r-z,2*P.r,2*P.r);window.gpsDibuja&&gpsDibuja(g,x,z,3);
 g.setTransform(1,0,0,1,270,210);g.fillStyle='#ffb000';g.beginPath();g.moveTo(0,-20);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.fill();if(grande)mapaGrande(g)}}
 if(!foco){fpsN=0;fpsT=now}else{fpsN++;const d_=now-fpsT;if(d_>2000){const fps=fpsN*1000/d_,n_=d_>4000?pr:fps<35?Math.max(Math.min(MOVIL?1.25:1,devicePixelRatio),pr-.25):fps>56?Math.min(pr+.25,devicePixelRatio,window.prMax||2):pr;if(n_!==pr)R.setPixelRatio(pr=n_);fpsN=0;fpsT=now}}
 pintaRetro()}
requestAnimationFrame(tick);
