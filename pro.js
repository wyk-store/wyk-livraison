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

let verrou=null;
async function ecran(actif){try{if(actif&&!verrou){verrou=await navigator.wakeLock.request('screen');verrou.onrelease=()=>verrou=null}else if(!actif&&verrou){await verrou.release();verrou=null}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&R.eveil)ecran(true)});
function outil(texte,fn){const b=document.createElement('button');b.type='button';b.textContent=texte;b.onclick=e=>{e.stopPropagation();fn(b)};return b}
function enrichir(){
 const m=document.getElementById('m');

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

/* Cloche, mode sombre, graphique, objectif, export */
R.sombre=R.sombre??localStorage.getItem('wyk-livreur-theme')==='dark';
const garder=()=>{try{localStorage.reglages=JSON.stringify(R)}catch(_){}};
function theme(){const h=document.documentElement;h.classList.remove('sombre');if(R.sombre)h.dataset.theme='dark';else delete h.dataset.theme}
document.addEventListener('change',e=>{if(e.target.dataset.r==='sombre')theme()});
theme();
const css2=document.createElement('style');
css2.textContent=`#cloche{position:relative;width:36px;padding:0}#cloche.neuf::after{content:'';position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#e8192c}
#stats{padding:18px;margin-bottom:14px}.graph{display:flex;align-items:flex-end;gap:8px;height:170px;margin:14px 0}.graph div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;font-weight:700}
.graph i{width:100%;min-height:4px;border-radius:9px;background:linear-gradient(#ff4453,#b80f20)}.jauge{height:12px;border-radius:9px;background:var(--line);overflow:hidden;margin:8px 0}.jauge i{display:block;height:100%;background:#16845b}`;
document.head.append(css2);
let occupeStats=false;
async function statistiques(){
 if(typeof moi=='undefined'||!moi)return;
 const cloche=document.getElementById('cloche');
 if(onglet==='notifications'){R.lu=new Date().toISOString();garder();cloche.classList.remove('neuf')}
 else db.from('messages').select('id',{count:'exact',head:true}).eq('de_admin',true).gt('le',R.lu||'2000-01-01').then(r=>cloche.classList.toggle('neuf',r.count>0));
 const m=document.getElementById('m');
 if(onglet!=='revenus'||occupeStats||document.getElementById('stats'))return;
 occupeStats=true;
 const {data,error}=await db.from('missions').select('order_ref,remuneration,livre_le,paye_le').eq('statut','livree').order('livre_le',{ascending:false}).limit(1000);
 occupeStats=false;
 if(error||onglet!=='revenus'||document.getElementById('stats'))return;
 const jours=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const l=data.filter(c=>new Date(c.livre_le).toDateString()===d.toDateString());return{nom:d.toLocaleDateString('fr-FR',{weekday:'short'}),nb:l.length,g:l.reduce((t,c)=>t+Number(c.remuneration||0),0)}});
 const max=Math.max(1,...jours.map(j=>j.g)),but=R.objectif||5,fait=jours[6].nb;
 const p=document.createElement('section');p.id='stats';p.className='panel';
 p.innerHTML=`<h3>Gains des 7 derniers jours (HTG)</h3><div class="graph">${jours.map(j=>`<div><span>${j.g}</span><i style="height:${j.g/max*75}%"></i><span>${j.nom}</span><small>${j.nb} liv.</small></div>`).join('')}</div><b>Objectif du jour : ${fait} / ${but} livraisons</b><div class="jauge"><i style="width:${Math.min(100,fait/but*100)}%"></i></div>`;
 const o=document.createElement('div');o.className='outils';
 o.append(outil('🎯 Changer l’objectif',()=>{R.objectif=but>=15?3:but+1;garder();p.remove();statistiques()}),outil('⬇️ Exporter (CSV)',()=>{
  const txt='Date;Commande;Montant HTG;Payé\n'+data.map(c=>[new Date(c.livre_le).toLocaleDateString('fr-FR'),c.order_ref,c.remuneration,c.paye_le?'oui':'non'].join(';')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/csv'}));a.download='mes-revenus-wyk.csv';a.click()}));
 p.append(o);m.prepend(p);
}
new MutationObserver(statistiques).observe(document.getElementById('m'),{childList:true});
