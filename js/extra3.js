
(()=>{const $=i=>document.getElementById(i),r=document.createElement('div');r.id='rot';r.innerHTML='<div><b></b></div><div><span></span></div><div><small></small></div>';document.body.appendChild(r);
const [b,s,m]=r.querySelectorAll('b,span,small'),pon=(e,t)=>{if(e.textContent!==t){e.textContent=t;e.parentNode.hidden=!t}};
function coloca(){const c=$('calle'),t=$('top'),mp=$('mapa');if(!c||!t||!mp)return;
const i=c.textContent.indexOf(', ');pon(b,i<0?c.textContent:c.textContent.slice(0,i));pon(s,i<0?'':c.textContent.slice(i+2));pon(m,($('meteo')||{}).textContent||'');
r.hidden=!b.textContent;if(mp.classList.contains('grande'))return;
const a=t.getBoundingClientRect(),z=mp.getBoundingClientRect();let x=a.right+10,w=z.left-10-x,y=a.top;
if(document.documentElement.classList.contains('movil')){x=a.left;y=a.bottom+6;w=Math.min(330,z.left-10-x)}
else if(w<130){x=10;w=innerWidth-20;y=Math.max(a.bottom,z.bottom)+8}
r.style.left=x+'px';r.style.width=w+'px';r.style.top=y+'px'}
setInterval(coloca,250);addEventListener('resize',coloca);coloca()})();
