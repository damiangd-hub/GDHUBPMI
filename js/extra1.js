
const LIMITE_MB = 25; // 1 MB = 1.000.000 bytes
addEventListener('DOMContentLoaded', async () => {
  let bytes, aprox = '';
  try {
    const r = await fetch(location.href, {cache: 'force-cache'});
    if (!r.ok) throw 0;
    bytes = (await r.blob()).size;
  } catch {
    // Abierto como archivo local (file://): se calcula de forma aproximada
    bytes = new Blob([document.documentElement.outerHTML]).size;
    aprox = 'aprox. ';
  }
  if (bytes <= LIMITE_MB * 1e6) return;
  const aviso = document.createElement('div');
  aviso.textContent = '⚠ El archivo pesa ' + aprox + (bytes / 1e6).toFixed(2) + ' MB y supera el límite de ' + LIMITE_MB + ' MB. (Toca para cerrar)';
  aviso.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#d5232a;color:#fff;font:700 15px system-ui,sans-serif;padding:12px;text-align:center';
  aviso.onclick = () => aviso.remove();
  document.body.appendChild(aviso);
  console.warn(aviso.textContent);
});
