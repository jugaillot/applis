/* « Fichiers récents » : les 5 derniers fichiers ouverts / documents de chaque appli, dans la barre du haut.
   AtelierRecent.init({app, openDocs: ()=>…, openDoc: (id)=>…})
   - fichiers importés : copie gardée dans le navigateur (IndexedDB), rouverte comme un glisser-déposer
   - documents enregistrés (Sync) : rouverts par openDocs() après AtelierSync.pendingOpen = id */
(function(){
  'use strict';
  const MAX=5, MAXBYTES=80*1024*1024, EXCL=['phFile','vxFile','sgFile','cLogo'];
  let APP=null, CFG={};
  const db=()=>new Promise((res,rej)=>{const r=indexedDB.open('la-suite-recent',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
  async function get(k){try{const d=await db();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([]);});}catch(e){return [];}}
  async function set(k,v){try{const d=await db();await new Promise(r=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>r();t.onerror=()=>r();});}catch(e){}}
  let chain=Promise.resolve();const queue=fn=>{chain=chain.then(fn).catch(()=>{});return chain;};
  const same=(a,b)=>a.k===b.k&&(a.k==='doc'?a.id===b.id:(a.name===b.name&&a.size===b.size));
  function push(app,item){return queue(async()=>{let l=await get(app);l=l.filter(x=>!same(x,item));l.unshift(item);l=l.slice(0,MAX);await set(app,l);});}
  async function addFiles(app,files){app=app||APP;if(!app)return;
    for(const f of files){if(!f||!f.name||f.size>MAXBYTES)continue;
      try{const data=await f.arrayBuffer();await push(app,{k:'file',name:f.name,type:f.type||'',size:f.size,data,at:Date.now()});}catch(e){}}}
  async function addHandles(app,hs){const fs=[];for(const h of hs||[]){try{fs.push(await h.getFile());}catch(e){}}return addFiles(app,fs);}
  const lastDoc={};
  function addDoc(app,id,name){app=app||APP;if(!app||!id)return;if(lastDoc[app]===id)return;lastDoc[app]=id;return push(app,{k:'doc',id,name:name||'Document',at:Date.now()});}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ago=t=>{const m=Math.round((Date.now()-t)/60000);if(m<1)return 'à l’instant';if(m<60)return 'il y a '+m+' min';const h=Math.round(m/60);if(h<24)return 'il y a '+h+' h';return 'il y a '+Math.round(h/24)+' j';};
  async function reopen(it){
    if(it.k==='doc'){if(CFG.openDoc){CFG.openDoc(it.id);return;}
      if(window.AtelierSync&&CFG.openDocs){AtelierSync.pendingOpen=it.id;CFG.openDocs();}return;}
    const f=new File([it.data],it.name,{type:it.type});
    const dt=new DataTransfer();dt.items.add(f);
    const ev=new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true});ev.__recent=1;document.body.dispatchEvent(ev);
  }
  /* renommer / dupliquer / historique / supprimer un document depuis la page Répertoire */
  async function rowAct(a,it,b,close){
    const S=window.AtelierSync;
    try{
      if(a==='ren'){const n=prompt('Nouveau nom :',it.name||'');if(!n||!n.trim())return;await S.rename(it.id,n.trim());it.name=n.trim();
        const t=b.closest('[data-row]').querySelector('b');if(t)t.textContent=it.name;
        queue(async()=>{const l=await get(APP);l.forEach(x=>{if(x.k==='doc'&&x.id===it.id)x.name=it.name;});await set(APP,l);});
        if(window.AtelierTabs&&AtelierTabs.renameDoc)AtelierTabs.renameDoc(it.id,it.name);return;}
      if(a==='dup'){const data=await S.load(it.id);if(!data){alert('Ce document n’est pas disponible pour l’instant.');return;}
        const n=prompt('Nom de la copie :',(it.name||'Document')+' (copie)');if(!n||!n.trim())return;await S.save(APP,null,n.trim(),data);close();welcome({force:true});return;}
      if(a==='ver'){S.pendingVersions=it.id;close();CFG.openDocs();return;}
      if(a==='del'){if(!confirm('Supprimer « '+(it.name||it.id)+' » sur cet appareil et sur le serveur ?'))return;await S.remove(it.id);
        queue(async()=>{const l=(await get(APP)).filter(x=>!(x.k==='doc'&&x.id===it.id));await set(APP,l);});
        const row=b.closest('[data-row]');if(row)row.remove();}
    }catch(e){alert(e.message||e);}
  }
  function menu(btn){
    let m=document.getElementById('recentMenu');if(m){m.remove();return;}
    m=document.createElement('div');m.id='recentMenu';
    m.style.cssText='position:fixed;z-index:99999;min-width:260px;max-width:min(420px,94vw);background:#fff;border:1px solid #e3e0d9;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:6px;font:13px/1.35 system-ui,"Segoe UI",sans-serif;color:#1d1d1f';
    const r=btn.getBoundingClientRect();m.style.top=(r.bottom+4)+'px';m.style.left=Math.max(6,Math.min(r.left,innerWidth-270))+'px';
    document.body.appendChild(m);
    const close=()=>{m.remove();document.removeEventListener('mousedown',out,true);document.removeEventListener('keydown',esk,true);};
    const out=e=>{if(!m.contains(e.target)&&e.target!==btn)close();};const esk=e=>{if(e.key==='Escape')close();};
    document.addEventListener('mousedown',out,true);document.addEventListener('keydown',esk,true);
    get(APP).then(l=>{
      if(!l.length){m.innerHTML='<div style="padding:10px 12px;color:#77756f">Aucun fichier récent pour l’instant.</div>';return;}
      m.innerHTML=l.map((it,i)=>'<button type="button" data-i="'+i+'" style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;text-align:left;font:inherit;border:0;background:#fff;border-radius:7px;padding:7px 10px;cursor:pointer"><b style="font-weight:600;word-break:break-all">'+(it.k==='doc'?'🗂 ':'📄 ')+esc(it.name)+'</b><span style="color:#77756f;font-size:12px">'+(it.k==='doc'?'Document enregistré':'Fichier importé')+' · '+ago(it.at)+'</span></button>').join('')+
        '<div style="border-top:1px solid #f0eee9;margin-top:4px;padding-top:4px"><button type="button" data-clear="1" style="font:inherit;border:0;background:#fff;color:#77756f;padding:6px 10px;cursor:pointer;border-radius:7px">Effacer la liste</button></div>';
      m.querySelectorAll('button').forEach(b=>{b.onmouseenter=()=>b.style.background='#f7f6f2';b.onmouseleave=()=>b.style.background='#fff';});
      m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
        if(b.dataset.clear){await set(APP,[]);close();return;}
        const it=l[+b.dataset.i];close();if(it)reopen(it);};
    });
  }
  /* fenêtre d'accueil : à l'ouverture directe d'une appli (rien à reprendre), propose les derniers documents et ceux du serveur.
     cfg.isEmpty() : vrai quand l'appli est vide (par défaut : onglets vides pour les applis à onglets) */
  let WELCOMED=false;
  const busyNow=()=>!!((window.AtelierSync&&AtelierSync.pendingOpen)||/[?&](ouvrir|doc=)/.test(location.search)||document.querySelector('dialog[open]')||window.__touched||window.__laSuiteBusy);
  const strictNow=()=>!!(window.AtelierTabs&&AtelierTabs.strict&&AtelierTabs.strict());
  const emptyNow=()=>{try{if(strictNow())return AtelierTabs.isNone();if(CFG.isEmpty)return !!CFG.isEmpty();if(window.AtelierTabs&&AtelierTabs.isEmpty){const a=AtelierTabs.all&&AtelierTabs.all();return AtelierTabs.isEmpty()&&(!a||!a.length||a.length<=1);}}catch(e){}return false;};
  async function welcome(o){
    const force=!!(o&&o.force),none=!force&&(!!(o&&o.none)||strictNow());
    if(document.getElementById('welcomePage')){if(!(o&&(o.redo||o.force)))return;document.getElementById('welcomePage').remove();}
    if(force){}else if(none){if(!emptyNow())return;}else{if(WELCOMED||busyNow()||!emptyNow())return;WELCOMED=true;}
    const rec=(await get(APP)).slice(0,force?15:5);let srv=[];
    /* la liste du serveur n'est connue qu'après la première synchronisation : on l'attend (jusqu'à ~8 s) */
    const load=async()=>{try{if(window.AtelierSync)srv=(await AtelierSync.list(APP,{server:true})).filter(x=>x&&x.id&&!rec.some(r=>r.k==='doc'&&r.id===x.id)).slice(0,force?60:8);}catch(e){}};
    await load();
    for(let k=0;!force&&!none&&k<16&&!srv.length&&!rec.length&&emptyNow()&&!busyNow();k++){await new Promise(r=>setTimeout(r,500));await load();}
    if(!force&&((!none&&!rec.length&&!srv.length)||(!none&&busyNow())||!emptyNow()))return;
    if(document.getElementById('welcomePage'))return;
    /* actions sur chaque document (comme « Mes … ») : renommer, dupliquer, historique, supprimer */
    const ACT=!!(window.AtelierSync&&CFG.openDocs&&!CFG.openDoc);
    const NAMES={vecto:'Vecto',paysage:'Paysage insulaire',planches:'Recherches graphiques',plan:'CAD',riso:'Riso',compil:'PDF',photo:'Photo',mise:'Mise en page',video:'Vidéo',laser:'Laser'};
    const fmt=t=>t?new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'';
    const all=[...rec.map(r=>({...r,src:r.k==='doc'?'Récent':'Fichier récent',t:r.at})),...srv.map(x=>({k:'doc',id:x.id,name:x.name,src:x.dirty?'Cet appareil':'Serveur',t:x.updated}))];
    const d=document.createElement('div');d.id='welcomePage';
    d.style.cssText='position:fixed;inset:0;z-index:2000;background:#f1efea;color:#1d1d1f;font:15px/1.4 "Work Sans",system-ui,"Segoe UI",sans-serif;display:flex;flex-direction:column;overflow:auto';
    const btn='font:inherit;border:1px solid #e3e0d9;background:#fff;border-radius:9px;padding:8px 14px;cursor:pointer';
    d.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:10px 64px 10px 16px;background:#d9f0ee;border-bottom:1px solid #e3e0d9;flex-wrap:wrap"><b style="font-size:17px;margin-right:auto">La Suite <span style="color:#2aa198">'+esc(NAMES[APP]||APP)+'</span></b>'
      +(!none?'<button type="button" data-close="1" style="'+btn+'">Fermer</button>':'')
      +(CFG.openDocs?'<button type="button" data-all="1" style="'+btn+'">Tous mes documents…</button>':'')
      +'<button type="button" data-new="1" style="'+btn+';background:#1d1d1f;color:#fff;border-color:#1d1d1f;font-weight:600">+ Nouveau document</button></div>'
      +'<div style="width:min(980px,100%);margin:0 auto;padding:24px 16px"><h1 style="margin:0 0 14px;font-size:24px">'+(force?'Répertoire':none?'Aucun document ouvert':'Reprendre un document')+' <span style="font-size:14px;color:#77756f;font-weight:600">· '+all.length+'</span></h1>'
      +'<div style="background:#fff;border:1px solid #e3e0d9;border-radius:14px;overflow:hidden">'
      +all.map((it,i)=>{const act=ACT&&it.k==='doc'&&it.id;const ab='font:inherit;border:1px solid #e3e0d9;background:#f7f6f2;border-radius:8px;width:34px;height:34px;cursor:pointer;font-size:15px;padding:0';
        return '<div data-row="'+i+'" style="display:flex;align-items:center;border-top:'+(i?'1px solid #e3e0d9':'0')+';background:#fff"><button type="button" class="wp-main" data-i="'+i+'" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-align:left;font:inherit;border:0;background:transparent;padding:16px 18px;cursor:pointer"><b class="wp-name" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:600">'+esc(it.name||'Document')+'</b><span class="wp-src" style="font-size:12px;border:1px solid #e3e0d9;border-radius:99px;padding:2px 10px;background:#f7f6f2;color:#77756f">'+it.src+'</span><span class="wp-date" style="width:110px;text-align:right;color:#77756f;font-size:14px">'+fmt(it.t)+'</span></button>'
        +(act?'<span style="display:flex;gap:6px;padding:0 14px 0 4px"><button type="button" data-act="ren" data-i="'+i+'" title="Renommer" style="'+ab+'">✎</button><button type="button" data-act="dup" data-i="'+i+'" title="Dupliquer" style="'+ab+'">⧉</button><button type="button" data-act="ver" data-i="'+i+'" title="Historique des versions" style="'+ab+'">🕘</button><button type="button" data-act="del" data-i="'+i+'" title="Supprimer" style="'+ab+'">🗑</button></span>':'')+'</div>';}).join('')
      +(all.length?'':'<div style="padding:18px;color:#77756f">Aucun document pour l’instant.</div>')+'</div></div>';
    /* écran étroit (portable en portrait) : le titre passe sur toute la largeur, l'origine et la date dessous — sinon le titre est écrasé à zéro */
    {const st=document.createElement('style');st.textContent='@media (max-width:700px){#welcomePage .wp-main{flex-wrap:wrap;row-gap:6px;column-gap:10px;padding:12px 14px!important}#welcomePage .wp-name{flex:1 1 100%!important;white-space:normal!important;overflow-wrap:anywhere;font-size:16px!important}#welcomePage .wp-date{width:auto!important;text-align:left!important;font-size:13px!important}}';d.appendChild(st);}
    d.querySelectorAll('[data-row]').forEach(b=>{b.onmouseenter=()=>b.style.background='#f7f6f2';b.onmouseleave=()=>b.style.background='#fff';});
    const close=()=>{d.remove();document.removeEventListener('keydown',esc_);};
    const esc_=e=>{if(e.key==='Escape'&&!none)close();};document.addEventListener('keydown',esc_);
    /* sans document : la page reste jusqu'à ce qu'un document s'ouvre ; la liste du serveur peut arriver après coup */
    if(none){const iv=setInterval(()=>{if(!d.isConnected||!emptyNow()){clearInterval(iv);d.remove();}},400);if(!srv.length)[2500,6000].forEach(t=>setTimeout(()=>{if(d.isConnected&&emptyNow())load().then(()=>{if(srv.length&&d.isConnected)welcome({none:true,redo:true});});},t));}
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.act){const it=all[+b.dataset.i];if(it)rowAct(b.dataset.act,it,b,close);return;}
      if(b.dataset.close){close();return;}
      if(b.dataset.new){close();if((force||none)&&window.AtelierTabs&&AtelierTabs.newTab)AtelierTabs.newTab();return;}
      if(b.dataset.all){close();CFG.openDocs();return;}
      const it=all[+b.dataset.i];close();if(it)reopen(it);};
    document.body.appendChild(d);
  }
  function init(cfg){
    APP=cfg.app;CFG=cfg;
    /* lien vers un document de cette appli (…/compil/?doc=<id>, par ex. depuis Dossiers) : on l'ouvre une fois synchronisé */
    {const m=location.search.match(/[?&]doc=([\w.-]+)/);if(m&&cfg.openDocs&&window.AtelierSync){const id=m[1];
      (async()=>{await new Promise(r=>setTimeout(r,1200));let ok=false;for(let i=0;i<40&&!ok;i++){try{ok=!!(await AtelierSync.info(id));}catch(e){}if(!ok)await new Promise(r=>setTimeout(r,500));}
        try{history.replaceState(null,'',location.pathname+location.search.replace(/([?&])doc=[\w.-]+&?/,'$1').replace(/[?&]$/,'')+location.hash);}catch(e){}
        if(!ok){alert('Ce document n’est pas (encore) disponible sur cet appareil. Vérifie ta connexion puis recharge la page.');return;}
        AtelierSync.pendingOpen=id;cfg.openDocs();})();}}
    const h1=document.querySelector('header h1');if(!h1||document.getElementById('bRecent'))return;
    const b=document.createElement('button');b.type='button';b.className='btn';b.id='bRecent';b.textContent='Fichiers récents ▾';b.title='Les 5 derniers fichiers ouverts dans cette appli';
    b.onclick=()=>menu(b);h1.insertAdjacentElement('afterend',b);
    /* « ☰ Répertoire » : la même page d'accueil des documents, à tout moment (Dossiers a le sien) */
    if(!document.getElementById('bRepo')&&!document.getElementById('bRepertoire')){const r=document.createElement('button');r.type='button';r.className='btn';r.id='bRepertoire';r.textContent='☰ Répertoire';r.title='Tous les documents : récents et enregistrés sur le serveur';r.onclick=()=>welcome({force:true});b.insertAdjacentElement('afterend',r);}
    /* dès que les onglets ont repris le travail en cours (sinon au bout de 1,5 s) : on évite de laisser voir un document « Sans titre » vide derrière */
    {const go=()=>setTimeout(()=>welcome().catch(()=>{}),100);if(window.AtelierTabs&&AtelierTabs.ready)AtelierTabs.ready.then(go);setTimeout(go,1500);}
    /* fichiers choisis par « Ajouter / Importer / Ouvrir… » */
    document.addEventListener('change',e=>{const t=e.target;if(!t||t.type!=='file'||!t.files||!t.files.length||EXCL.includes(t.id)||t.hasAttribute('data-norecent'))return;addFiles(APP,[...t.files]);},true);
    /* fichiers déposés dans la fenêtre */
    window.addEventListener('drop',e=>{if(e.__recent)return;const fs=e.dataTransfer&&[...e.dataTransfer.files];if(fs&&fs.length)addFiles(APP,fs);},true);
  }
  window.AtelierRecent={init,addFiles,addHandles,addDoc,reopen,welcome};
})();
