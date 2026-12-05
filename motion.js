/* ROBUX LAB motion preferences and accessible scroll reveals */
(()=>{'use strict';
const root=document.documentElement,toggle=document.getElementById('motion-toggle'),key='robuxLabMotion';
let saved='on';try{saved=localStorage.getItem(key)||'on'}catch(_){}
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let enabled=saved==='on'&&!reduced;
const paint=()=>{root.dataset.motion=enabled?'on':'off';if(!toggle)return;toggle.setAttribute('aria-pressed',String(enabled));toggle.title=enabled?'Turn animations off':'Turn animations on';toggle.innerHTML=enabled?'✦ <span>MOTION ON</span>':'◌ <span>MOTION OFF</span>'};
paint();
if(toggle)toggle.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off')}catch(_){}paint();if(!enabled)document.querySelectorAll('.motion-reveal').forEach(el=>el.classList.add('is-visible'));else scan(document)});
if(!('IntersectionObserver'in window))return;
const selector='.hero,.stats,.section-heading,.lesson-card,.feature-view>*,.v11-panel',seen=new WeakSet();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -28px 0px'});
function scan(scope=document){if(!enabled)return;scope.querySelectorAll(selector).forEach(el=>{if(seen.has(el))return;seen.add(el);el.classList.add('motion-reveal');observer.observe(el)})}
scan();const main=document.getElementById('main-view');if(main&&'MutationObserver'in window)new MutationObserver(()=>scan(main)).observe(main,{childList:true,subtree:true});
})();