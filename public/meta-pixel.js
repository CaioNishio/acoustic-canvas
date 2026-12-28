/* Sonar Acústicos — Meta Pixel, opt-in only. */
(() => {
  'use strict';
  const ID = '1011269275038792', KEY = 'sonar-marketing-consent-v1';
  let consent = null, lastPage = null, initialized = false;
  try { consent = localStorage.getItem(KEY); } catch {}
  const safePage = () => {
    const path = location.pathname;
    if (/^\/(admin-login|envio-fotos)(\/|$)/i.test(path)) return false;
    return [...new URLSearchParams(location.search).keys()].every(k => /^(utm_[a-z_]+|fbclid|gclid)$/i.test(k));
  };
  function enable() {
    if (consent !== 'yes' || !safePage()) return false;
    if (!initialized) {
      if (!window.fbq) {
        const fbq = function() { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); };
        fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
        fbq.disablePushState = true; // SPA navigation is tracked explicitly below.
        window.fbq = window._fbq = fbq;
        const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);
      }
      window.fbq('set', 'autoConfig', false, ID);
      window.fbq('init', ID);
      initialized = true;
    }
    window.fbq('consent', 'grant');
    return true;
  }
  function track(event, data) {
    if (consent !== 'yes' || !safePage() || !initialized) return;
    if (!['PageView','ViewContent','AddToCart','InitiateCheckout','Contact'].includes(event)) return;
    window.fbq('trackSingle', ID, event, data || {});
  }
  window.sonarMetaTrack = track;
  function page() {
    if (!safePage()) {
      if (initialized) window.fbq('consent', 'revoke');
      lastPage = null; return;
    }
    if (!enable()) return;
    const path = location.pathname.replace(/\/$/, '') || '/';
    if (path === lastPage) return;
    lastPage = path;
    track('PageView');
    if (/^\/produtos\/(?:shopify\/)?[^/]+$|^\/loja\/[^/]+$/.test(path)) track('ViewContent');
  }
  for (const method of ['pushState','replaceState']) {
    const original = history[method];
    history[method] = function(...args) { const result = original.apply(this,args); page(); return result; };
  }
  addEventListener('popstate', page);
  document.addEventListener('click', event => {
    const a = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!a) return;
    try { const u = new URL(a.href); if (u.hostname === 'wa.me' || u.hostname === 'api.whatsapp.com') track('Contact'); } catch {}
  }, true);
  function choose(value) {
    consent = value;
    try { localStorage.setItem(KEY,value); } catch {}
    if (value === 'yes') page();
    else {
      if(initialized) window.fbq('consent','revoke');
      lastPage = null;
      for (const key of ['_fbp','_fbc']) for (const suffix of ['', '; domain=.sonaracusticos.com']) document.cookie = key+'=; Max-Age=0; path=/'+suffix;
    }
    render();
  }
  let panel, settings;
  function render() {
    if (!document.body) return;
    panel?.remove(); settings?.remove();
    if (consent === 'yes' || consent === 'no') {
      settings = document.createElement('button'); settings.type='button'; settings.textContent='Privacidade';
      settings.style.cssText='position:fixed;bottom:12px;left:12px;z-index:55;background:#fff;color:#183449;border:1px solid #cbd5df;border-radius:6px;padding:5px 9px;font:11px system-ui;cursor:pointer;';
      settings.onclick=()=>{consent=null;if(initialized)window.fbq('consent','revoke');lastPage=null;try{localStorage.removeItem(KEY)}catch{}render();};
      document.body.appendChild(settings); return;
    }
    panel=document.createElement('section'); panel.setAttribute('aria-label','Preferências de privacidade');
    panel.style.cssText='position:fixed;bottom:16px;left:16px;width:min(420px,calc(100% - 32px));z-index:95;padding:16px;background:#fff;color:#183449;border:1px solid #cbd5df;border-radius:12px;box-shadow:0 8px 32px #08263b26;font:14px/1.45 system-ui;box-sizing:border-box;';
    const title=document.createElement('strong'); title.textContent='Sua privacidade';
    const message=document.createElement('p'); message.textContent='Com sua autorização, usamos cookies da Meta para medir anúncios e melhorar campanhas. Você pode recusar ou alterar a escolha a qualquer momento.';
    const actions=document.createElement('div'); actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;';
    for(const [label,value] of [['Recusar','no'],['Aceitar marketing','yes']]){
      const b=document.createElement('button'); b.type='button'; b.textContent=label;
      b.style.cssText='flex:1;min-width:120px;padding:9px 12px;border:1px solid #183449;border-radius:6px;background:'+(value==='yes'?'#183449;color:white':'white;color:#183449')+';font:600 13px system-ui;cursor:pointer;';
      b.onclick=()=>choose(value); actions.appendChild(b);
    }
    panel.append(title,message,actions); document.body.appendChild(panel);
  }
  function start(){render();page();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
