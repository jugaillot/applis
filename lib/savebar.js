/* La Suite — boutons « Enregistrer » et « Exporter… » communs à toutes les applis.
   AtelierSaveBar.init({
     app, save:'#bSave', exp:'#bPdf',
     key:()=>objet propre au document ouvert (la préférence est oubliée quand on en change),
     serverId:()=>id du document sur le serveur (ou null),
     saveServer:async()=>…,            enregistre sur le serveur (demande le nom la première fois)
     file:()=>({name,overwrite:async()=>…})|null,   fichier d'origine qu'on peut écraser
     copy:async()=>…,                  télécharge une copie (.json)
     pdf:async()=>octets du PDF,       permet aussi l'export en images JPG
     pages:()=>({n,W,H}),              nombre de feuilles et taille en mm (pour estimer le poids des JPG)
     formats:[{id,label,hint,run:async(ctx)=>…}]   formats d'export propres à l'appli
   })
   - document venu du serveur : « Enregistrer » enregistre sur le serveur ;
   - sinon : la 1re fois, choix « écraser le fichier » / « enregistrer sur le serveur », puis on s'en souvient
     jusqu'à la fermeture du document ;
   - « Exporter… » : format (PDF, JPG, …) ; plusieurs fichiers séparés : choix du dossier (pickDir + downloadEach). */
(function(){
  'use strict';
  if(window.AtelierSaveBar)return;
  const PREF=new WeakMap();
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const stamp=()=>new Date().toISOString().slice(0,10);
  /* nom proposé à l'export : celui du document s'il en a un (même nom que l'existant), sinon nom de l'appli + date */
  const UNNAMED=['vecto','paysage','plan','riso','mise-en-page','mise','compil','photo','laser','cahier'];
  function toast(t){
    let d=document.getElementById('sbToast');if(!d){d=document.createElement('div');d.id='sbToast';d.style.cssText='position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#1d1d1f;color:#fff;padding:8px 14px;border-radius:10px;font:13px system-ui,sans-serif;z-index:99999;opacity:0;transition:opacity .2s;pointer-events:none';document.body.appendChild(d);}
    d.textContent=t;d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity='0',2600);
  }
  /* petite fenêtre à boutons : renvoie la valeur du bouton choisi (ou null) */
  function ask(title,text,buttons){
    return new Promise(res=>{
      const d=document.createElement('dialog');d.style.cssText='width:min(400px,94vw);border:1px solid #e3e0d9;border-radius:12px;max-height:90vh;overflow:auto;padding:16px;font:13px/1.4 system-ui,"Segoe UI",sans-serif;color:#1d1d1f';
      d.innerHTML='<div style="font-weight:700;font-size:14px;margin-bottom:6px">'+esc(title)+'</div>'+(text?'<div style="color:#77756f;margin-bottom:12px">'+text+'</div>':'')+
        '<div style="display:flex;flex-direction:column;gap:8px">'+buttons.map((b,i)=>'<button data-i="'+i+'" style="font:inherit;border:1px solid #1d1d1f;border-radius:8px;padding:8px 12px;cursor:pointer;text-align:left;'+(b.main?'background:#1d1d1f;color:#fff':'background:#fff;color:#1d1d1f')+'">'+esc(b.label)+(b.hint?'<div style="font-size:12px;opacity:.7;font-weight:400">'+esc(b.hint)+'</div>':'')+'</button>').join('')+
        '<button data-i="-1" style="font:inherit;border:0;background:none;color:#77756f;cursor:pointer;padding:4px">Annuler</button></div>';
      let r=null;d.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;const i=+b.dataset.i;r=i>=0?buttons[i].value:null;d.close();});
      d.addEventListener('close',()=>{d.remove();res(r);});document.body.appendChild(d);d.showModal();
    });
  }

  /* ---------- zip sans compression ---------- */
  function zipStore(files){
    const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
    const crc=d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=T[(c^d[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
    const enc=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const f of files){const nm=enc.encode(f.name),d=f.data,cr=crc(d);
      const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,cr,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
      parts.push(new Uint8Array(h.buffer),nm,d);
      const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,cr,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
      cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+d.length;}
    const cl=cen.reduce((n,x)=>n+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'});
  }

  /* ---------- PDF → images JPG (pdf.js, chargé à la demande) ---------- */
  function loadPdfjs(){
    if(window.pdfjsLib)return Promise.resolve();
    return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=new URL('../lib/pdf.min.js',document.currentScript?document.currentScript.src:location.href).href;
      s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('../lib/pdf.worker.min.js',s.src).href;}catch(e){}ok();};s.onerror=()=>ko(new Error('pdf.js introuvable'));document.head.appendChild(s);});
  }
  async function rasterize(bytes,dpi,progress){
    await loadPdfjs();
    const pdf=await pdfjsLib.getDocument({data:bytes.slice?bytes.slice(0):bytes,isEvalSupported:false}).promise;
    const files=[],w=Math.max(3,String(pdf.numPages).length);
    for(let n=1;n<=pdf.numPages;n++){
      if(progress)await progress('Création des images… '+n+' / '+pdf.numPages);
      const pg=await pdf.getPage(n),v1=pg.getViewport({scale:1}),k=Math.min(dpi/72,12000/Math.max(v1.width,v1.height)),vp=pg.getViewport({scale:k});
      const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
      await pg.render({canvasContext:x,viewport:vp}).promise;
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));c.width=c.height=1;
      files.push({name:'page-'+String(n).padStart(w,'0')+'.jpg',data:new Uint8Array(await b.arrayBuffer())});
    }
    return files;
  }
  function estimate(dpi,info){
    const n=(info&&info.n)||1,W=(info&&info.W)||210,H=(info&&info.H)||297;
    const one=(W/25.4*dpi)*(H/25.4*dpi)*0.4,mo=b=>{const m=b/1048576;return m<10?m.toFixed(1).replace('.',','):Math.round(m);};
    return'≈ '+mo(one)+' Mo par image'+(n>1?' · ≈ '+mo(one*n)+' Mo en tout':'');
  }

  /* ---------- livraison des fichiers (dossier choisi, ZIP, ou téléchargement) ---------- */
  /* choix du dossier pour plusieurs fichiers séparés ; à appeler juste après un clic.
     Renvoie le dossier, null si le navigateur ne sait pas le demander (téléchargements), false si on annule. */
  async function pickDir(){
    if(!window.showDirectoryPicker)return null;
    try{return await showDirectoryPicker({id:'la-suite-export',mode:'readwrite'});}
    catch(e){if(e&&e.name==='AbortError')return false;console.error(e);return null;}
  }
  /* nom libre dans le dossier : un fichier déjà là n'est jamais écrasé (nom-2.jpg, nom-3.jpg…) */
  async function freeName(dir,name){
    const i=name.lastIndexOf('.'),a=i>0?name.slice(0,i):name,b=i>0?name.slice(i):'';
    for(let n=1,t=name;;t=a+'-'+(++n)+b){
      try{await dir.getFileHandle(t);}catch(e){if(e&&e.name==='NotFoundError')return t;if(!e||e.name!=='TypeMismatchError')throw e;}
    }
  }
  async function writeIn(dir,name,blob){const h=await dir.getFileHandle(name,{create:true});const w=await h.createWritable();await w.write(blob);await w.close();}
  /* plusieurs fichiers d'un coup, sans fenêtre à chacun : [{name,blob}], dans le dossier donné ou en téléchargements */
  async function downloadEach(files,dir){
    if(dir){
      for(const f of files)await writeIn(dir,await freeName(dir,f.name),f.blob);
      toast(files.length+' fichiers enregistrés dans « '+dir.name+' ».');return true;}
    for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);await new Promise(r=>setTimeout(r,350));}
    return true;
  }
  async function deliver(files,base,how0,dir){
    if(files.length===1){const f=files[0],b=f.data instanceof Blob?f.data:new Blob([f.data],{type:'image/jpeg'});
      return window.AtelierSave.save(b,base+'.jpg');}
    let how=how0;
    if(!how){how=await ask(files.length+' images prêtes','Comment les recevoir ?',[{label:'Un seul fichier ZIP',value:'zip',main:true},{label:'Un fichier JPG par page',hint:window.showDirectoryPicker?'dans le dossier de ton choix':'',value:'files'}]);
      if(!how)return false;
      if(how==='files'){dir=await pickDir();if(dir===false)return false;}}
    if(how==='zip')return window.AtelierSave.save(zipStore(files),base+'-images.zip');
    return downloadEach(files.map(f=>({name:base+'-'+f.name,blob:new Blob([f.data],{type:'image/jpeg'})})),dir);
  }

  /* ---------- Exporter… ---------- */
  function exportDialog(cfg){
    const fbase=()=>{const n=cfg.name?cfg.name():cfg.app;return !n||UNNAMED.includes(n)?(n||cfg.app)+'-'+stamp():n;};
    let d=document.getElementById('sbExp');if(d)d.remove();
    const fm=(cfg.formats||[]).slice();
    if(cfg.pdf&&!fm.some(f=>f.id==='pdf'))fm.unshift({id:'pdf',label:'PDF',run:async()=>{const b=await cfg.pdf();await window.AtelierSave.save(b instanceof Blob?b:new Blob([b],{type:'application/pdf'}),fbase()+'.pdf');}});
    if(cfg.pdf&&!fm.some(f=>f.id==='jpg'))fm.push({id:'jpg',label:'Images JPG',hint:'une image par page',jpg:true});
    if(!fm.length)return;
    d=document.createElement('dialog');d.id='sbExp';d.style.cssText='width:min(420px,94vw);border:1px solid #e3e0d9;border-radius:12px;max-height:90vh;overflow:auto;padding:16px;font:13px/1.4 system-ui,"Segoe UI",sans-serif;color:#1d1d1f';
    const info=cfg.pages?cfg.pages():null;
    const jpgBox='<div id="sbQ" style="display:none;margin:2px 0 6px 26px">Définition : <select id="sbDpi" style="font:inherit;max-width:100%">'+[[100,'Légère'],[150,'Écran'],[200,'Bonne'],[300,'Impression']].map(([v,l])=>'<option value="'+v+'"'+(v===200?' selected':'')+'>'+l+' — '+v+' dpi, '+estimate(v,info)+'</option>').join('')+'</select>'+
      (info&&info.n===1?'':'<div style="margin-top:8px">Si plusieurs pages :</div><label style="display:flex;flex-direction:row;align-items:center;gap:8px;margin:4px 0;color:inherit"><input type="radio" name="sbH" value="zip" checked> Un seul fichier ZIP</label><label style="display:flex;flex-direction:row;align-items:center;gap:8px;margin:4px 0;color:inherit"><input type="radio" name="sbH" value="files"> Un fichier JPG par page'+(window.showDirectoryPicker?' <span style="color:#77756f;font-size:12px">(dans le dossier de ton choix)</span>':'')+'</label>')+'</div>';
    d.innerHTML='<div style="font-weight:700;font-size:14px;margin-bottom:8px">Exporter</div>'+
      fm.map((f,i)=>('<label style="display:flex;flex-direction:row;align-items:center;gap:8px;margin:6px 0;color:inherit"><input type="radio" name="sbF" value="'+i+'"'+(i===0&&!cfg.noDefault?' checked':'')+'> '+esc(f.label)+(f.hint?' <span style="color:#77756f;font-size:12px">('+esc(f.hint)+')</span>':'')+'</label>')+(f.jpg?jpgBox:'')+(f.opts&&cfg.optionsHtml&&!cfg.optionsBottom?'<div id="sbX" style="display:none;margin:2px 0 4px 26px">'+cfg.optionsHtml()+'</div>':'')).join('')+
      (cfg.optionsBottom&&cfg.optionsHtml?'<div id="sbX" style="display:none;margin:6px 0 0">'+cfg.optionsHtml()+'</div>':'')+

      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="sbNo" style="font:inherit;border:1px solid #1d1d1f;border-radius:8px;padding:6px 14px;background:#fff;cursor:pointer">Annuler</button><button id="sbOk" style="font:inherit;border:1px solid #1d1d1f;border-radius:8px;padding:6px 14px;background:#1d1d1f;color:#fff;cursor:pointer">Exporter</button></div>';
    document.body.appendChild(d);
    const cur=()=>{const c=d.querySelector('input[name=sbF]:checked');return c?fm[+c.value]:null;};
    const sync=()=>{const c=cur();const q=d.querySelector('#sbQ');if(q)q.style.display=c&&c.jpg?'block':'none';const x=d.querySelector('#sbX');if(x)x.style.display=c&&c.opts?'block':'none';const ok=d.querySelector('#sbOk');ok.disabled=!c;ok.style.opacity=c?'1':'.4';ok.style.cursor=c?'pointer':'not-allowed';};
    if(cfg.optionsInit&&d.querySelector('#sbX'))cfg.optionsInit(d);
    d.addEventListener('change',sync);sync();
    d.querySelector('#sbNo').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());
    d.querySelector('#sbOk').onclick=async()=>{
      const f=cur();if(!f)return;const dq=d.querySelector('#sbDpi'),dpi=dq?+dq.value:200,hw=d.querySelector('input[name=sbH]:checked'),how=hw?hw.value:null;
      let pre=false,dir=null;
      /* un fichier par page : le dossier se choisit tout de suite, pendant le clic */
      if(f.jpg&&how==='files'){dir=await pickDir();if(dir===false)return;}
      if(window.AtelierSave&&window.AtelierSave.prepare&&!f.jpg&&(f.pre&&f.pre())){
        const ok=await window.AtelierSave.prepare(fbase()+'.'+(f.ext||f.id));pre=true;
        if(!ok){d.close();return;}}
      d.close();
      const busy=cfg.busy||(async()=>{});
      try{
        if(f.jpg){const bytes=await cfg.pdf(true);const files=await rasterize(bytes,dpi,busy);await busy();await deliver(files,fbase(),how,dir);}
        else await f.run({dpi});
        if(cfg.done)cfg.done();
      }catch(e){if(!e||e.message!=='annulé'){console.error(e);alert('Export impossible : '+(e.message||e));}}
      finally{if(pre&&window.AtelierSave.discard)await window.AtelierSave.discard();try{await busy();}catch(e){}}
    };
    d.showModal();
  }

  /* ---------- Enregistrer ---------- */
  async function saveClick(cfg){
    try{
      const id=cfg.serverId&&cfg.serverId();
      if(id){await cfg.saveServer();toast('Enregistré sur le serveur.');return;}
      const key=cfg.key?cfg.key():cfg;let p=PREF.get(key||cfg);
      const f=cfg.file&&cfg.file();
      if(!p){
        const opts=[];
        if(f)opts.push({label:'Écraser le fichier « '+f.name+' »',hint:'remplace le fichier d’origine sur l’ordinateur',value:'file',main:true});
        opts.push({label:'Enregistrer sur le serveur',hint:'à retrouver sur un autre ordinateur, dans « Mes … »',value:'server',main:!f});
        if(!f&&cfg.copy)opts.push({label:'Télécharger un fichier sur l’ordinateur',value:'copy'});
        if(opts.length===1)p=opts[0].value;else
        p=await ask('Enregistrer',f?'Ce document vient d’un fichier de l’ordinateur. Le choix est gardé jusqu’à la fermeture du document.':'Où enregistrer ? Le choix est gardé jusqu’à la fermeture du document.',opts);
        if(!p)return;
      }
      if(p==='file'&&f){await f.overwrite();toast('« '+f.name+' » enregistré.');}
      else if(p==='copy'&&cfg.copy){await cfg.copy();}
      else{await cfg.saveServer();if(cfg.serverId&&!cfg.serverId())return;toast('Enregistré sur le serveur.');}
      PREF.set(key||cfg,p);
    }catch(e){console.error(e);alert('Enregistrement impossible : '+(e.message||e));}
  }
  function init(cfg){
    const sb=cfg.save&&document.querySelector(cfg.save),eb=cfg.exp&&document.querySelector(cfg.exp);
    if(sb){sb.textContent='Enregistrer';sb.title='Enregistrer (Ctrl+S) : sur le serveur si le document y est déjà ; sinon choix, gardé jusqu’à la fermeture du document';sb.onclick=()=>saveClick(cfg);}
    if(eb){eb.textContent='Exporter…';eb.title='Exporter : PDF, images JPG…, dans le dossier de ton choix';eb.onclick=()=>exportDialog(cfg);}
    if(!cfg.noKeys)addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&String(e.key).toLowerCase()==='s'){e.preventDefault();e.stopImmediatePropagation();saveClick(cfg);}},true);
    return{save:()=>saveClick(cfg),export:()=>exportDialog(cfg)};
  }
  window.AtelierSaveBar={init,saveClick,exportDialog,rasterize,zipStore,deliver,pickDir,downloadEach,ask,toast,estimate};
})();
