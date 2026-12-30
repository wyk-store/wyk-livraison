const css=document.createElement('style');
css.textContent=`html[data-theme="dark"]{--bg:#050506;--surface:#0e0f12;--line:#25272e;--ink:#f7f7f8;--muted:#a4a8b3;color-scheme:dark}
html[data-theme="dark"] body,html[data-theme="dark"] .main{background:#050506}
html[data-theme="dark"] .panel,html[data-theme="dark"] .mission-card,html[data-theme="dark"] .zone-card,html[data-theme="dark"] .login-card,html[data-theme="dark"] .metrics>*,html[data-theme="dark"] #choix>div{background:#0e0f12;color:#f7f7f8;border:1px solid #25272e}
html[data-theme="dark"] #guide{background:linear-gradient(140deg,#2a070b,#0e0f12 70%);border:1px solid #6b141d}
html[data-theme="dark"] #choix button{background:#1a1c22;color:#f7f7f8}
.topbar{height:58px!important;min-height:0!important;padding:0 14px!important}.topbar .brand img{height:28px!important;width:auto!important}
.topbar .brand span{font-size:15px!important;font-weight:800}.topbar .brand small,#refreshTop{display:none!important}
.topbar button{min-height:36px!important;height:36px;font-size:13px!important;border-radius:12px!important}
#alerte{top:66px!important}
.bottom-nav button{min-height:52px;flex:1 1 25%!important;font-size:12px!important}.bottom-nav button.active{color:#e8192c}
.outils{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.outils button,.outils a{display:flex;align-items:center;justify-content:center;min-height:48px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:700}
@media(min-width:800px){.outils{grid-template-columns:repeat(4,1fr)}}`;
document.head.append(css);
document.documentElement.classList.remove('sombre');R.sombre=false;
let verrou=null;
async function ecran(actif){try{if(actif&&!verrou){verrou=await navigator.wakeLock.request('screen');verrou.onrelease=()=>verrou=null}else if(!actif&&verrou){await verrou.release();verrou=null}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&R.eveil)ecran(true)});
function outil(texte,fn){const b=document.createElement('button');b.type='button';b.textContent=texte;b.onclick=e=>{e.stopPropagation();fn(b)};return b}
function enrichir(){
 const m=document.getElementById('m');
 m.querySelector('input[data-r="sombre"]')?.closest('label').remove();
 // messages WhatsApp prêts à envoyer et copie du numéro
 m.querySelectorAll('a[href^="https://wa.me/"]:not([data-pro])').forEach(a=>{
  a.dataset.pro=1;const base=a.href.split('?')[0],num=base.split('/').pop();
  const msg=t=>base+'?text='+encodeURIComponent(t);
  a.href=msg('Bonjour, je suis votre livreur WYK.');
  const d=document.createElement('div');d.className='outils';
  for(const [t,x] of [['🛵 J’arrive','Bonjour, votre commande WYK arrive dans environ 10 minutes.'],['📍 Je suis là','Bonjour, je suis arrivé avec votre commande WYK.']]){
   const l=document.createElement('a');l.textContent=t;l.href=msg(x);l.target='_blank';l.rel='noopener';l.dataset.pro=1;d.append(l)}
  d.append(outil('📋 Copier le numéro',async b=>{try{await navigator.clipboard.writeText(num);b.textContent='✓ Copié'}catch(_){alert(num)}}));
  a.parentElement.after(d);
 });
 if(typeof moi=='undefined'||!moi||onglet!='profil'||document.getElementById('raccourcis'))return;
 const d=document.createElement('div');d.id='raccourcis';d.className='outils';d.style.marginBottom='14px';
 const aller=k=>async()=>{onglet=k;await voir()};
 d.append(outil('🗺️ Mes zones',aller('carte')),outil('🔔 Alertes',aller('notifications')),outil('↻ Actualiser',()=>voir()));
 if('wakeLock' in navigator)d.append(outil(R.eveil?'☀️ Écran toujours allumé ✓':'☀️ Garder l’écran allumé',b=>{R.eveil=!R.eveil;try{localStorage.reglages=JSON.stringify(R)}catch(_){}ecran(R.eveil);b.textContent=R.eveil?'☀️ Écran toujours allumé ✓':'☀️ Garder l’écran allumé'}));
 m.prepend(d);
}
new MutationObserver(enrichir).observe(document.getElementById('m'),{childList:true,subtree:true});
if(R.eveil)ecran(true);
