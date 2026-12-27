
/* DETALLES LEJANOS: las zonas de balcones y azoteas se ocultan a partir de DIST_DETALLE (se define al inicio) */
/* CONTADOR DE FPS: se activa desde el menú */
{const caja=document.createElement('div');caja.hidden=true;
 caja.style.cssText='position:fixed;left:10px;top:50%;z-index:30;background:#000b;color:#7dff8a;font:700 14px monospace;padding:4px 8px;border-radius:6px;pointer-events:none';
 document.body.appendChild(caja);
 const b=document.createElement('button');b.textContent='Contador FPS';b.onclick=()=>{b.blur();caja.hidden=!caja.hidden};document.getElementById('menu').appendChild(b);
 let n=0,t0=performance.now();
 (function cuenta(t){requestAnimationFrame(cuenta);n++;if(t-t0>=500){caja.textContent=Math.round(n*1000/(t-t0))+' FPS';n=0;t0=t}})(t0)}
