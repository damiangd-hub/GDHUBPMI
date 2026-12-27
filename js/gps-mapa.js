function calle(px,pz){let m=12,n='';for(const[p,,,nom]of P.c)if(nom)for(let i=1;i<p.length;i++){const a=p[i-1],dx=p[i][0]-a[0],dz=p[i][1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1))),e=Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t);if(e<m){m=e;n=nom}}return n}
function ampliar(si){grande=si;const c=document.getElementById('gps');document.getElementById('mapa').classList.toggle('grande',si);c.width=si?innerWidth:540;c.height=si?innerHeight:300}
function mapaGrande(g){const W=g.canvas.width,H=g.canvas.height,e=Math.min(W,H-60)/(2*P.r);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#14181c';g.fillRect(0,0,W,H);
 const k=e*vista_.z;g.setTransform(-k,0,0,-k,W/2+vista_.x*k,H/2+vista_.y*k);g.drawImage(lienzo,-P.r,-P.r,2*P.r,2*P.r);window.gpsDibuja&&gpsDibuja(g,0,0,k);
 g.setTransform(1,0,0,1,W/2+(vista_.x-x)*k,H/2+(vista_.y-z)*k);g.rotate(-th);g.fillStyle='#ffb000';g.strokeStyle='#000';g.lineWidth=2;
 g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,5);g.lineTo(-10,11);g.closePath();g.fill();g.stroke()}