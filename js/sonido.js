function audio(){if(au)return au.c.resume();const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A(),sal=c.createGain();sal.connect(c.destination);
 const voz=(tipo,f,destino)=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=f;g.gain.value=0;o.connect(g);g.connect(destino||sal);o.start();return{o,g:g.gain}};
 const filtro=c.createBiquadFilter();filtro.frequency.value=260;filtro.connect(sal);
 const buf=c.createBuffer(1,c.sampleRate/2,c.sampleRate),dat=buf.getChannelData(0);for(let i=0;i<dat.length;i++)dat[i]=(Math.random()*2-1)*(1-i/dat.length)**2;
 const lfo=c.createOscillator(),prof=c.createGain();lfo.frequency.value=6.3;prof.gain.value=3;lfo.connect(prof);lfo.start();
 const tintineo=c.createBiquadFilter();tintineo.type='bandpass';tintineo.frequency.value=3200;tintineo.Q.value=6;tintineo.connect(sal);
 au={c,sal,buf,filtro,prof:prof.gain,turbo:voz('sine',1500),tic:voz('square',19,tintineo),reten:voz('sawtooth',31,filtro),prof_:prof,m1:voz('sawtooth',40,filtro),m2:voz('square',20,filtro),p1:voz('sawtooth',185),p2:voz('sawtooth',233),bip:voz('square',1050)};prof.connect(au.m1.o.frequency);prof.connect(au.m2.o.frequency);cargarSonido().catch(e=>aviso('Sin sonido: '+e.message))}
function soplo(vol){const o=au.c.createBufferSource(),g=au.c.createGain();o.buffer=au.buf;g.gain.value=vol;o.connect(g);g.connect(au.sal);o.start()}
function sonar(now,s,gas,brk){if(!au)return;const t=au.c.currentTime,pon=(p,v,q)=>p.setTargetAtTime(v,t,q||.04);
 pon(au.sal.gain,mudo||document.hidden?0:1);if(au.p1){pon(au.p1.g,0);pon(au.p2.g,0);pon(au.m1.g,0);pon(au.m2.g,0)}
 pon(au.bip.g,0);if(!au.listo)return;
 if(au.motor){pon(au.directo.gain,interior?0:1,.08);pon(au.cabina.gain,interior?.7:0,.08)}
 const bajo=mar?CAMBIOS[Math.min(mar,CAMBIOS.length)-1]*.6:0,fr=Math.min(1,Math.max(0,(rpm-950)/7900));
 let meta=Math.min(9100,Math.max(CAR.ralenti||950,rpm));if(s<2)meta=Math.max(meta,950+gas*5500);
 const h=Math.min(.05,(now-(au.t0||now))/1000);au.t0=now;au.rpm+=Math.max(-14000*h,Math.min(14000*h,(meta-au.rpm)*(1-Math.exp(-h*12))));
 if(ACTUAL.id=='p1'&&!au.arr){au.arr=1;datos('sonido-p1').then(p1d=>au.c.decodeAudioData(Uint8Array.from(atob(p1d.start),q=>q.charCodeAt(0)).buffer)).then(b=>{const o=au.c.createBufferSource();o.buffer=b;o.connect(au.sal);o.start()})}const r=au.rpm;
 for(const [lado,vol] of [['on',.15+gas*.85],['off',(1-gas)*.7]]){const L=au[lado];L.forEach((q,i)=>{let w=0;
   const a=L[i-1],b=L[i+1];if(r<=q.r)w=a?Math.max(0,(r-a.r)/(q.r-a.r)):1;else w=b?Math.max(0,(b.r-r)/(b.r-q.r)):1;
   pon(q.s.playbackRate,r/q.r,.045);pon(q.g.gain,Math.sqrt(w)*vol*(corte>0?.35:1),.07)})}
 pon(au.claxon.gain,pito?.6:0,.02);
 if(ACTUAL.id=='m4')tracaM4(t,gas,r);else traca(t,gas,r);au.gas=gas}
/* petardeo propio de cada motor. min: vueltas mínimas · n: estallidos · hueco: separación (s) · tono: velocidad de la muestra
   fin: cuánto se apaga la cola · cambio: probabilidad de petardazo al subir marcha · fuego: probabilidad de llama */
const PETA={
 f40:{min:4500,prob:.8,espera:.16,n:[1,3],hueco:[.14,.34],vol:.95,tono:[.68,.86],fin:.25,cambio:.7,fuego:.9},/* V8 biturbo antiguo: pocos, graves y secos, con llamarada */
 p1:{min:4200,prob:.9,espera:.09,n:[2,5],hueco:[.06,.15],vol:.7,tono:[.95,1.15],fin:.5,cambio:.55,fuego:.6},/* V8 biturbo moderno: chasquidos cortos */
 gt3rs:{min:3800,prob:1,espera:.12,n:[6,13],hueco:[.035,.13],vol:.32,tono:[1.25,1.6],fin:.75,cambio:.2,fuego:.08},/* bóxer atmosférico: crepitar fino y agudo */
 aventador:{min:4000,prob:.95,espera:.08,n:[3,7],hueco:[.07,.2],vol:.75,tono:[.8,1.2],fin:.55,cambio:.9,fuego:.75,golpe:1}};/* V12: un golpe fuerte y detrás el redoble */
const azar=([a,b])=>a+Math.random()*(b-a);
function traca(t,gas,r){const P=PETA[ACTUAL.id];if(!P)return;
 if(gas<.05&&au.gas>.5&&r>P.min&&Math.random()<P.prob){const f=Math.min(1,(r-P.min)/3000),n=Math.max(1,Math.round(P.n[0]+(P.n[1]-P.n[0])*(f*.7+Math.random()*.3))),q=[];
  for(let i=0,tp=t+P.espera;i<n;i++){const jefe=P.golpe&&!i;q.push([tp,jefe?1:P.vol*(.65+.35*f)*(1-P.fin*i/n)*(.7+Math.random()*.3),jefe?.75:azar(P.tono)]);tp+=azar(P.hueco)*(1+i/n)+(jefe?.1:0)}
  au.cola=q}
 if(gas>.2)au.cola=[];
 while(au.cola?.length&&t>=au.cola[0][0]){const[,v,k]=au.cola.shift();estallido(v,k,P)}}
function estallido(v,k,P){disparo(au.pet[Math.random()*au.pet.length|0],v,k);if(Math.random()<P.fuego)window.petardeo?.()}
function petardazoCambio(){if(!au?.pet)return;if(ACTUAL.id=='m4'){disparo(au.pet[Math.random()*3|0],.5);return window.petardeo?.()}
 const P=PETA[ACTUAL.id];if(P&&Math.random()<P.cambio)estallido(P.vol,azar(P.tono)*.9,P)}
function tracaM4(t,gas,r){const al=Math.random;
 if(gas<.05&&au.gas>.5&&r>2800){const f=Math.min(1,(r-2500)/3500),q=[[t+.07+al()*.05,al()*3|0,.55+.4*f]];
  if(al()<.3)q.push([t+.3,10+(al()*2|0),.35+.3*f]);
  else for(let i=0,tp=t+.22,n=2+(f*6+al()*3|0);i<n;i++){tp+=.05+al()*.09+i*.018;q.push([tp,3+(al()*7|0),(.25+al()*.45)*(1-i/(n+2))])}
  au.cola=q}
 if(gas>.2)au.cola=[];
 while(au.cola?.length&&t>=au.cola[0][0]){const[,i,v]=au.cola.shift();disparo(au.pet[i],v);window.petardeo?.()}}
function disparo(buf,v,k){const o=au.c.createBufferSource(),g=au.c.createGain();o.buffer=buf;o.playbackRate.value=k||1;const t=au.c.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);o.connect(g);g.connect(busMotor());o.start()}
function busMotor(){if(au.motor)return au.motor;const c=au.c,e=c.createGain();au.directo=c.createGain();au.cabina=c.createGain();au.cabina.gain.value=0;
 e.connect(au.directo);au.directo.connect(au.sal);
 const filtro=(type,f,gain)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;if(gain)n.gain.value=gain;return n};
 const graves=filtro('lowshelf',220,1.5),techo=filtro('lowpass',2400),pan=c.createPanner();pan.panningModel='HRTF';pan.rolloffFactor=0;
 if(pan.positionZ){pan.positionX.value=0;pan.positionY.value=-.3;pan.positionZ.value=1.5}else pan.setPosition(0,-.3,1.5);
 e.connect(graves);graves.connect(techo);techo.connect(pan);pan.connect(au.cabina);au.cabina.connect(au.sal);
 return au.motor=e}
function afinaSonido(id,D,base){const k={f40:{4500:1.02,5760:1.035,5664:1.018},p1:{1100:1.037,3100:.92,6100:.91,7500:.91}}[id];
 for(const l of['on','off']){if(k)D[l]=D[l].map(([r,b,n])=>[Math.round(r*(k[r]||1)),b,n]);if(id=='m4')D[l]=D[l].concat(base[l].filter(q=>q[0]>3000))}return D}
async function cargarSonido(){const base=await datos('sonido'),D=afinaSonido(ACTUAL.id,Object.assign({},base,ACTUAL.sonido?await datos(ACTUAL.sonido):{}),base),c=au.c;au.rpm=CAR.ralenti||950;au.gas=0;au.cola=[];
 const dec=b=>c.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer);
 const bucle=(buf,dest,n)=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.loop=true;g.gain.value=0;s.connect(g);g.connect(dest||au.sal);if(n){s.loopStart=.1;s.loopEnd=.1+n}s.start(0,n?.1:0);return{s,g}};
 for(const l of['on','off'])au[l]=await Promise.all(D[l].map(async([r,b,n])=>Object.assign(bucle(await dec(b),busMotor(),n),{r})));
 au.pet=await Promise.all(D.pet.map(dec));au.claxon=bucle(await dec(D.horn),null,D.hornN).g;au.listo=true}
/* choque: muestra grabada; volumen y tono según la velocidad del impacto */
let bufChoque=null,cargandoChoque=false;
function cargaChoque(){if(cargandoChoque||!au)return;cargandoChoque=true;const b=Uint8Array.from(atob(DATOS["sonido-choque"]),c=>c.charCodeAt(0));au.c.decodeAudioData(b.buffer,d=>bufChoque=d,()=>cargandoChoque=false)}
const esperaChoque=setInterval(()=>{if(typeof au!='undefined'&&au){cargaChoque();clearInterval(esperaChoque)}},500);
function choque(vel){if(!bufChoque){cargaChoque();return soplo(.9)}
 const f=Math.min(1,Math.abs(vel)/30),o=au.c.createBufferSource(),g=au.c.createGain();o.buffer=bufChoque;o.playbackRate.value=1.04-f*.1+Math.random()*.04;g.gain.value=.35+.65*f;o.connect(g);g.connect(au.sal);o.start()}
