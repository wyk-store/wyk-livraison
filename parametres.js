const R=Object.assign({sombre:false,grand:false,vib:true,auto:true,gps:'google'},(()=>{try{return JSON.parse(localStorage.reglages||'{}')}catch(_){return{}}})());
const css=document.createElement('style');
css.textContent=`html.sombre{--ink:#f1f2f5;--muted:#a1a7b3;--line:#2c303a;--bg:#101217;--surface:#191c23;color-scheme:dark}
html.sombre .topbar,html.sombre .bottom-nav,html.sombre .sidebar,html.sombre .icon-btn,html.sombre input,html.sombre textarea,html.sombre select{background:#191c23;color:#f1f2f5;border-color:#2c303a}
html.grand main{zoom:1.15}#params label{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}#params input[type=checkbox]{width:22px;height:22px;accent-color:#e8192c}`;
document.head.append(css);
function appliquer(){const c=document.documentElement.classList;c.toggle('sombre',R.sombre);c.toggle('grand',R.grand)}
const coche=(k,t)=>`<label>${t}<input type="checkbox" data-r="${k}" ${R[k]?'checked':''}></label>`;
function completer(){
 const m=document.getElementById('m');
 if(R.gps=='waze')m.querySelectorAll('a[href*="google.com/maps"]').forEach(a=>a.href='https://waze.com/ul?q='+new URL(a.href).searchParams.get('query'));
 if(typeof moi=='undefined'||!moi||onglet!='profil'||document.getElementById('params'))return;
 m.insertAdjacentHTML('beforeend',`<div class="panel" id="params"><h3>Paramètres</h3>${coche('sombre','Mode sombre')}${coche('grand','Grands caractères')}${coche('vib','Vibration à chaque nouvelle mission')}${coche('auto','Actualisation automatique de l’accueil')}
 <label>Navigation<select data-r="gps" style="width:auto"><option value="google">Google Maps</option><option value="waze" ${R.gps=='waze'?'selected':''}>Waze</option></select></label>
 <label>Téléphone</label><input id="tel" type="tel" maxlength="20"><button type="button" id="telok">Enregistrer mon numéro</button></div>`);
 document.getElementById('tel').value=moi.telephone||'';
 document.getElementById('telok').onclick=async e=>{e.stopPropagation();const t=document.getElementById('tel').value.trim();const {error}=await db.rpc('modifier_telephone',{t});if(!error)moi.telephone=t;alert(error?error.message:'Numéro enregistré.')};
}
document.addEventListener('change',e=>{const k=e.target.dataset.r;if(!k)return;R[k]=e.target.type=='checkbox'?e.target.checked:e.target.value;try{localStorage.reglages=JSON.stringify(R)}catch(_){}appliquer()});
new MutationObserver(completer).observe(document.getElementById('m'),{childList:true});
appliquer();
