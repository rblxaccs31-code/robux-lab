(() => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
  let installPrompt;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '↓ Install ROBUX LAB';
  button.setAttribute('aria-label', 'Install ROBUX LAB app');
  Object.assign(button.style, {position:'fixed',right:'16px',bottom:'max(16px, env(safe-area-inset-bottom))',zIndex:'9999',display:'none',padding:'12px 16px',border:'1px solid rgba(255,255,255,.18)',borderRadius:'999px',background:'#8b5cf6',color:'#fff',font:'600 14px system-ui',boxShadow:'0 8px 28px #0008',cursor:'pointer'});
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(button));
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event; button.style.display = 'block';
  });
  button.addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null; button.style.display = 'none';
  });
  window.addEventListener('appinstalled', () => { button.style.display = 'none'; });
})();
