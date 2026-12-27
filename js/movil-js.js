
(()=>{const h=document.documentElement;if(!h.classList.contains('movil'))return;
/* dirección: se puede deslizar el pulgar de una flecha a la otra sin levantarlo */
const izq=$('izq'),der=$('der');
const gira=(a)=>{k.izq=a=='izq'?1:0;k.der=a=='der'?1:0;izq.classList.toggle('on',a=='izq');der.classList.toggle('on',a=='der')};
for(const b of[izq,der]){
 b.addEventListener('pointermove',e=>{if(!b.hasPointerCapture(e.pointerId))return;const r=$('l').getBoundingClientRect();gira(e.clientX<r.left+r.width/2?'izq':'der')});
 for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>gira(null))}
/* los botones de marcha solo se ven con cambio manual */
const marchas=()=>h.classList.toggle('auto',!manual);marchas();setInterval(marchas,300);
document.addEventListener('contextmenu',e=>e.preventDefault());
/* pantalla completa (Safari en iPhone no lo permite, y entonces no aparece) */
if(h.requestFullscreen){const b=document.createElement('button');b.textContent='Pantalla completa';
 b.onclick=()=>{b.blur();document.fullscreenElement?document.exitFullscreen():h.requestFullscreen().catch(()=>aviso('No se pudo activar la pantalla completa'))};$('menu').appendChild(b)}
if(matchMedia('(orientation:portrait)').matches)setTimeout(()=>aviso('En horizontal se conduce mejor'),2500);
})();
