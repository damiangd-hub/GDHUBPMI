function reloj_(){const t=Date.now();if(t-visto<1000)return;visto=t;const f=new Date(t);$('hora').textContent=fmtPalma.format(f);
 if(!animaRuedas)return;const real=alturaSol(f)<-3;if(real!==eraNoche){eraNoche=real;if(noche!==real)luzTecla('n')}}
function cuadroModelo(src){const c=document.createElement('canvas');c.width=1024;c.height=514;const t=new T.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
 const img=new Image();lambo={g:c.getContext('2d'),t,img};img.onload=()=>pintaLambo(0);img.src=src;
 return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false,fog:false})}
function pintaLambo(s){const{g,t,img}=lambo,m=window.temps||{aceite:62,agua:58};g.drawImage(img,0,0,1024,514);
 const txt=(a,x,y,px,c)=>{g.font='italic 700 '+px+'px "Chakra Petch",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c||'#fff';g.fillText(a,x,y)};
 /* indicador sobre cada reloj lateral: tres puntos de su arco, de mínimo a máximo */
 const marca=(f,p)=>{f=Math.max(0,Math.min(1,f))*2;const i=f<1?0:1,u=f-i,x=p[i][0]+(p[i+1][0]-p[i][0])*u,y=p[i][1]+(p[i+1][1]-p[i][1])*u;g.fillStyle='#ffd23f';g.fillRect(x-17,y-4,34,8)};
 marca(+$('fuel').value,[[48,230],[52,158],[85,90]]);marca((m.agua-50)/80,[[88,418],[55,345],[48,274]]);
 marca((1.5+rpm/8500*5)/10,[[815,232],[808,165],[778,95]]);marca((m.aceite-50)/120,[[778,420],[806,345],[812,275]]);
 g.save();g.translate(433,258);g.rotate((90+Math.min(9000,rpm)*.03)*Math.PI/180);g.fillStyle='#ffb000';g.beginPath();g.moveTo(95,-7);g.lineTo(232,-2);g.lineTo(232,2);g.lineTo(95,7);g.fill();g.restore();
 txt(letraMarcha(),433,330,100);txt(Math.round(s*3.6),612,318,46,'#111');txt((dist/1000).toFixed(1),510,463,26);txt($('hora').textContent,945,333,34);
 const f=(($('meteo')||{}).textContent||'').match(/(-?\d+) ?°C/);if(f)txt(f[1],945,440,36);t.needsUpdate=true}
function pantallaP1(src){const c=document.createElement('canvas');c.width=2048;c.height=1024;const t=new T.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
 const img=new Image();p1c={g:c.getContext('2d'),t,img};img.onload=()=>pintaP1(0);img.src=src;
 return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false,fog:false})}
function pintaP1(s){const{g,t,img}=p1c,m=window.temps||{aceite:62,agua:58};g.setTransform(2,0,0,2,0,0);g.drawImage(img,0,0,1024,512);
 const txt=(a,u,v,px,col)=>{g.save();g.translate(u,v);g.scale(1,-1);g.font='700 '+px+'px \"Chakra Petch\",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col||'#fff';g.fillText(a,0,0);g.restore()};
 /* velocidad, unidad y marcha en el centro */
 txt(Math.round(Math.abs(s)*3.6),362,335,88);txt(letraMarcha(),362,405,44,'#ffa21f');
 /* arco de luces del cuentarrevoluciones, de 0 a 9 (x1000 rpm) */
 const Y=[437,441,447,455,460,463,465,465,464,462,458,452,445,438,432],X=[360,410,460,510,560,612,662,712,764,818,868,918,970,1020,1072],tope=168+Math.max(0,Math.min(9000,rpm))/9000*380;
 X.forEach((x,i)=>{if(x/2>tope)return;g.fillStyle=i<5?'#3dff5a':i<10?'#ff2d2d':'#3d8bff';g.beginPath();g.arc(x/2,(Y[i]+440)/2,10,0,7);g.fill()});
 /* niveles: combustible, carga, batería, agua y aceite */
 const f=+$('fuel').value;[[f,305],[.8,332],[.9,375],[(m.agua-50)/80,402],[(m.aceite-50)/120,427]].forEach(([p,v])=>{g.fillStyle='#ffd23f';g.fillRect(642,v-7,55*Math.max(0,Math.min(1,p)),5)});
 txt((dist/1000).toFixed(1),45,356,20);t.needsUpdate=true}
function pantallaM4(src){const c=document.createElement('canvas');c.width=c.height=1024;const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;
 const img=new Image();m4p={g:c.getContext('2d'),t,img};img.onload=()=>pintaM4(0);img.src=src;
 return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false,fog:false})}
function pintaM4(s){if(!m4p||!m4p.img.complete)return;const{g,t,img}=m4p;g.setTransform(1,0,0,1,0,0);g.drawImage(img,0,0,1024,1024);g.setTransform(2,0,0,2,0,0);
 const txt=(a,x,y,px,c)=>{g.font='600 '+px+'px \"Chakra Petch\",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c||'#fff';g.fillText(a,x,y)},tapa=(x,y,w,h)=>{g.fillStyle='#000';g.fillRect(x,y,w,h)};
 const r=Math.max(0,Math.min(1,rpm/8000));
 tapa(222,60,76,48);txt(''+letraMarcha(),258,85,50,rpm>6800?'#ff3b30':'#fff');
 tapa(218,111,94,28);txt(''+Math.round(Math.abs(s)*3.6),252,126,27);txt('km/h',292,128,11,'#c8ccd2');
 /* arcos de revoluciones a ambos lados */
 for(const lado of[-1,1]){const P=[[78,150],[98,122],[108,88],[99,55],[80,26]].map(([a,b])=>[256+lado*a,b]);
  g.strokeStyle=rpm>6500?'#ff3b30':'#3fb4ff';g.lineWidth=5;g.lineCap='round';g.shadowColor=g.strokeStyle;g.shadowBlur=12;g.beginPath();g.moveTo(...P[0]);
  const f=r*4;for(let i=1;i<=Math.ceil(f);i++){const u=Math.min(1,f-i+1),a=P[i-1],b=P[i];g.lineTo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)}g.stroke();g.shadowBlur=0}
 tapa(44,164,56,18);txt((dist/1000).toFixed(1)+' km',72,173,12);
 tapa(108,164,54,18);txt(($('hora')||{}).textContent||'',135,173,12);
 const c=(($('meteo')||{}).textContent||'').match(/(-?\d+) ?°C/);tapa(388,166,42,18);if(c)txt(c[1]+'°C',409,175,12);
 t.needsUpdate=true}
function cuadro(s){if(!window.carroc)return;
 if(lambo){if(lambo.img.complete)pintaLambo(s);return}
 if(p1c){if(p1c.img.complete)pintaP1(s);return}
 if(ACTUAL.id=='m4')return pintaM4(s);
 if(ACTUAL.id=='f40')return; /* el F40 usa solo su pantalla, detrás del volante */
 if(!esfera){const c=document.createElement('canvas');c.width=c.height=512;const t=new T.CanvasTexture(c);t.anisotropy=8;
  const geo=new T.PlaneGeometry(.104,.104).rotateY(Math.PI).rotateX(Math.atan(.097));
  const o=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));o.position.set(.34,.791,.481);o.renderOrder=10;window.carroc.add(o);esfera={g:c.getContext('2d'),t}}
 const g=esfera.g;g.clearRect(0,0,512,512);g.save();g.translate(256,256);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='700 112px system-ui,sans-serif';g.fillText(Math.round(s*3.6),0,8);
 g.font='600 40px system-ui,sans-serif';g.fillStyle='#b9c2ca';g.fillText('km/h',0,82);g.fillStyle='#fff';g.font='700 60px system-ui,sans-serif';g.fillText(letraMarcha(),0,138);
 g.rotate((-124+Math.max(0,Math.min(9000,rpm))/1000*24.8)*Math.PI/180);g.fillStyle='#e10600';g.beginPath();g.moveTo(-8,-150);g.lineTo(-3,-248);g.lineTo(3,-248);g.lineTo(8,-150);g.fill();
 g.restore();esfera.t.needsUpdate=true;pantallas()}
function pantallaPorsche(src){const c=document.createElement('canvas');c.width=c.height=1024;const t=new T.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
 const img=new Image();porsche={g:c.getContext('2d'),t,img};img.onload=pantallas;img.src=src;
 return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false,fog:false,transparent:true})}
function pantallas(){if(!porsche||!porsche.img.complete)return;const{g,t,img}=porsche,m=window.temps||{aceite:62,agua:58,goma:28};
 g.clearRect(0,0,1024,1024);g.drawImage(img,0,0,1024,1024);g.textBaseline='middle';g.textAlign='center';
 const txt=(a,x,y,px)=>{g.font='600 '+px+'px system-ui,sans-serif';g.fillStyle='#fff';g.fillText(a,x,y)},tapa=(x,y,w,h)=>{g.fillStyle='#000';g.fillRect(x,y,w,h)};
 txt(Math.round(m.agua),585,88,44);txt(Math.round(m.aceite),585,170,44);txt((1.5+rpm/9000*5).toFixed(1),585,250,44);
 const f=+$('fuel').value;tapa(382,327,230,16);g.fillStyle=f<.15?'#ff3b30':'#e6e6e6';g.fillRect(382,328,230*f,14);txt(Math.round(f*(CAR.deposito||64)*6.5),660,335,36);
 const fuera=(($('meteo')||{}).textContent||'').match(/(-?\d+) ?°C/);if(fuera)txt(fuera[1],532,411,30);
 /* neumáticos: temperatura simulada y presión en función de ella */
 [[421,522,573,0,2.4],[598,522,573,2,2.4],[421,643,695,-1,2.6],[598,643,695,1,2.6]].forEach(([x,yp,yt,dif,p])=>{const gm=m.goma+dif;tapa(x-33,yp-25,66,75);txt((p+(gm-28)*.008).toFixed(1),x,yp+14,46);txt(Math.round(gm),x+14,yt,28)});
 txt(Math.abs(v)*3.6>80&&!k.brk?'DRS':'Normal',480,810,36);
 txt((dist/1000).toFixed(1),505,937,32);txt(Math.round(8421+dist/1000),475,987,32);
 if(!nivel)tapa(745,900,95,75);t.needsUpdate=true}