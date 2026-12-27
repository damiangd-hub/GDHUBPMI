
{const svg=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>',faroD='<path d="M13 5c-7 0-7 14 0 14z"/>';
const I={bh:['H','<path d="M3 10v4h4l8 5V5l-8 5zM18 9q2 3 0 6"/>'],cam:['C','<path d="M3 7h12v10H3zM15 11l6-3v8l-6-3"/>'],res:['','<path d="M4 12a8 8 0 1 0 3-6M4 3v5h5"/>'],
bl:['L',faroD+'<path d="M11 7l-8 3M11 12l-8 3M11 17l-7 3"/>'],bq:['Q','<path d="M11 5l-8 7 8 7v-4h10V9H11z"/>'],be:['E','<path d="M13 5l8 7-8 7v-4H3V9h10z"/>'],
bf:['F','<path d="M12 4l9 16H3zM12 10l4 7H8z"/>'],mr:['','<path d="M7 4v16M7 4l-3 4M7 4l3 4M17 20V4M17 20l-3-4M17 20l3-4"/>'],bs:['','<path d="M3 10v4h4l6 5V5l-6 5zM17 8q4 4 0 8"/>'],vol:['','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3 11h7M14 11h7M12 14v7"/>'],bn:['','<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>']};
for(const id in I){$(id).innerHTML=svg(I[id][1]);$(id).dataset.k=I[id][0]}
const g=$('evo').getContext('2d');let medido=false,maxv=0,aceite=62,agua=58,goma=28,t0=performance.now();
const F='"Chakra Petch","Segoe UI",system-ui,sans-serif';
const txt=(t,x,y,px,c,al,it,peso)=>{g.font=(it?'italic ':'')+(peso||700)+' '+px+'px '+F;g.textAlign=al||'left';g.fillStyle=c||'#fff';g.fillText(t,x,y)};
const forma=(pts,relleno,borde,an)=>{g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();if(relleno){g.fillStyle=relleno;g.fill()}if(borde){g.strokeStyle=borde;g.lineWidth=an||2;g.stroke()}};
const caja=(x,y,w,h,izq,der)=>forma([[x+(izq||0),y],[x+w-(der||0),y],[x+w,y+h/2],[x+w-(der||0),y+h],[x+(izq||0),y+h],[x,y+h/2]],'#151d26cc','#4a555f');
const fibra=document.createElement('canvas');fibra.width=fibra.height=8;{const q=fibra.getContext('2d');q.fillStyle='#1b2026';q.fillRect(0,0,8,8);q.fillStyle='#2b323a';q.fillRect(0,0,4,4);q.fillRect(4,4,4,4)}
const trama=g.createPattern(fibra,'repeat');
(function pinta(now){requestAnimationFrame(pinta);
 if(window.MOVIL){if(now-pinta.u<30)return;pinta.u=now}
 if(animaRuedas&&!medido){medido=true;coche.updateMatrixWorld(true);const c=new T.Box3();coche.children.forEach(o=>{if(o.visible&&o.position.y<.6&&o.children[0]){const b=new T.Box3().setFromObject(o);if(!b.isEmpty()&&b.max.y-b.min.y<1)c.union(b)}});window.alza=c.isEmpty()?.06:Math.max(0,.052-(c.min.y-coche.position.y))}
 $('bl').classList.toggle('on',nivel>0);$('bq').classList.toggle('on',inter==1||inter==2);$('be').classList.toggle('on',inter==-1||inter==2);$('bf').classList.toggle('on',inter==2);$('bh').classList.toggle('on',pito);
 const dt=Math.min(.1,Math.max(0,((now||t0)-t0)/1000));t0=now||t0;
 $('evo').style.display=interior?'none':'';$('hud').style.display=interior?'none':'';window.temps={aceite,agua,goma};
 const u=Math.abs(v),kmh=Math.round(u*3.6),w=window.entrada,gas=window.apie?0:Math.max(k.gas?1:0,w?w.gas:0),brk=window.apie?0:Math.max(k.brk?1:0,w?w.brk:0);maxv=Math.max(maxv,kmh);
 /* temperaturas simuladas: suben con la carga */
 aceite+=(88+rpm/9000*28-aceite)*dt*.02;agua+=(82+rpm/9000*14-agua)*dt*.025;goma+=(40+Math.min(60,Math.abs(v*guin)*5+brk*25+u*.3)-goma)*dt*.05;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1320,200);
 const panel=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
 const dato=(a,b,x,y,w,c)=>{panel(x,y,w,38,5);g.fillStyle='#151d26';g.fill();g.strokeStyle='#36414b';g.lineWidth=1.5;g.stroke();txt(a,x+10,y+26,17,'#8f9aa5');txt(b,x+w-10,y+28,23,c||'#fff','right')};
 panel(2,2,1316,196,16);g.fillStyle=trama;g.fill();g.lineWidth=3;g.strokeStyle='#59636d';g.stroke();
 panel(10,10,1300,180,10);g.fillStyle='#0b1219f2';g.fill();
 /* luces de cambio */
 const n=Math.round(Math.max(0,Math.min(1,(rpm-1500)/7000))*30),parpadeo=rpm>8600&&Math.floor(now/70)%2;
 for(let i=0;i<30;i++){const c=i<11?'#3dff7a':i<21?'#ffd83d':i<26?'#ff3b30':'#3aa8ff',on=i<n&&!parpadeo;g.save();g.globalAlpha=on?1:.15;if(on){g.shadowColor=c;g.shadowBlur=12}g.fillStyle=c;g.fillRect(20+i*42.8,17,38,9);g.restore()}
 /* regla de rpm */
 for(let i=0;i<=90;i++){const x=24+i*13.9;g.fillStyle=i>=85?'#ff3b30':'#65707a';g.fillRect(x,33,1.5,i%10?4:8)}
 for(let i=1;i<=9;i++)txt(i,24+i*139,53,15,i==9?'#ff6b61':'#cfd6dc','center');
 g.fillStyle='#fff';g.fillRect(23+Math.min(9000,rpm)*.139,31,3,13);
 /* ayudas y luces */
 dato('TC',tc?1:0,20,62,98,tc?'#fff':'#ffb000');dato('ABS',1,20,105,98);dato('MAP',3,20,148,98);
 const drs=kmh>80&&brk<.05;
 dato('PAR',Math.round(par(rpm)*gas)+' Nm',128,62,166);dato('G LAT',(Math.abs(v*guin)/9.81).toFixed(2),128,105,166);dato('LUCES',rafaga||nivel&&largas?'LARGAS':nivel?'CORTAS':'OFF',128,148,166);
 /* pedales y dirección */
 txt('GAS',308,81,14,'#8f9aa5');txt('FRENO',308,106,14,'#8f9aa5');txt('DIR',308,131,14,'#8f9aa5');
 for(const y of[70,95,120]){g.fillStyle='#202a33';g.fillRect(362,y,116,13)}
 g.fillStyle='#43c463';g.fillRect(362,70,116*gas,13);g.fillStyle='#e53935';g.fillRect(362,95,116*brk,13);
 g.fillStyle='#fff';g.fillRect(419,117,2,19);g.fillStyle='#ffb000';g.fillRect(417-d/CAR.dirMax*54,120,6,13);
 dato('DRS',drs?'AVAIL':'OFF',308,148,170,drs?'#43c463':'#aab3bc');
 /* velocidad, marcha, rpm */
 txt(kmh,628,156,92,'#fff','right',true);txt('KM/H',624,182,16,'#6fd3ea','right',true);
 forma([[660,64],[752,64],[736,188],[644,188]],'#1c252e',rpm>8500?'#3aa8ff':'#77828c',4);
 txt(manual?letraMarcha():rev?'R':mar+1,697,153,92,rpm>8500?'#3aa8ff':'#fff','center',true);txt(manual?'MANUAL':'AUTO',692,181,14,'#aab3bc','center');
 txt(Math.round(rpm/10)*10,868,104,38,'#fff','right',true);txt('RPM',868,124,14,'#8f9aa5','right',true);
 for(let i=0;i<22;i++){const h=8+i*1.4;g.fillStyle=i/22<rpm/9000?(i>=19?'#ff3b30':'#e8edf2'):'#2a333c';g.fillRect(765+i*4.8,180-h,3.4,h)}
 /* datos */
 const gasolina=+$('fuel').value,tg=Math.round(goma);
 dato('KM',(dist/1000).toFixed(2),884,62,156);dato('HORA',$('hora').textContent,884,105,156);dato('MÁX',maxv,884,148,156,'#43c463');
 dato('OIL',Math.round(aceite)+'°C',1048,62,123);dato('H2O',Math.round(agua)+'°C',1177,62,123);
 dato('FUEL',(gasolina*(CAR.deposito||64)).toFixed(1)+' L',1048,105,252,gasolina<.2?'#ffb000':'#fff');
 dato('TYRES','',1048,148,252);txt('FL '+(tg+1)+'°  FR '+(tg+3)+'°',1290,164,13,'#fff','right');txt('RL '+tg+'°  RR '+(tg+1)+'°',1290,180,13,'#fff','right');
})()}
/* botones: teclas, o mando si está conectado */
{const TECLAS={bh:'H',cam:'C',res:'',bl:'L',bq:'Q',be:'E',bf:'F',mr:''};
 const PS={bh:'✕',cam:'△',res:'CREATE',bl:'✚↑',bq:'✚←',be:'✚→',bf:'✚↓',mr:'○'},XB={bh:'A',cam:'Y',res:'VIEW',bl:'✚↑',bq:'✚←',be:'✚→',bf:'✚↓',mr:'B'};
 let antes_='';
 (function ciclo(now){requestAnimationFrame(ciclo);
  const m=mando(),tipo=!m?'':/045e|xbox|xinput/i.test(m.id)?'xb':'ps';
  if(tipo!==antes_){antes_=tipo;const et=tipo=='xb'?XB:tipo?PS:TECLAS;for(const id in TECLAS){const b=$(id);b.dataset.k=et[id];b.classList.toggle('pad-on',!!tipo)}}
})(0)}
