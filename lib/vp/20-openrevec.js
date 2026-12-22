'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : openRevec, vxOpenFile, openVx, parseLen, inlineSvgClasses, applyClips, scaleStrokes, splitIslands, askMerge, pasteMerge */
async function openRevec(){
  if(sel.length!==1)return alert('Sélectionne un seul dessin.');
  const item=sel[0];
  await busy('Préparation…');
  try{
    const vx=item.data&&item.data.vx;
    let img=null,src=null,m=null,params=null,mode='sep';
    if(vx&&vx.src){let blob=await IDB.get(vx.src);if(!blob&&window.AtelierSync){blob=await AtelierSync.getBlob(vx.src);if(blob)IDB.set(vx.src,blob);}if(blob){img=await blobToImage(blob);src=vx.src;m=vx.m;params=vx.params;mode=vx.mode||'sep';}}
    if(!img){
      // pas d'image source (dessin importé, dessiné, ou ouvert sur une autre machine) : on « photographie » le dessin en noir et blanc
      const b=item.strokeBounds;
      const mp=(params&&params.def||12)*1e6;
      let dpi=Math.sqrt(mp/((b.width/25.4)*(b.height/25.4)));dpi=Math.max(150,Math.min(1200,dpi));
      const c=item.clone({insert:false});
      leafPaths(c).forEach(p=>{const f=p.fillColor&&colorHex(p.fillColor);p.fillColor=f?(f==='#ffffff'?'#ffffff':'#000000'):null;if(p.strokeColor)p.strokeColor='#000000';});
      const ras=c.rasterize({resolution:dpi*72/25.4,insert:false});
      const rc=document.createElement('canvas');rc.width=ras.width;rc.height=ras.height;const x=rc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,rc.width,rc.height);x.drawImage(ras.canvas,0,0);
      const blob=await new Promise(res=>rc.toBlob(res,'image/png'));
      src=await storeSrc(blob);img=await blobToImage(blob);
      const rb=ras.bounds;m=new P.Matrix().translate(rb.topLeft).scale(rb.width/ras.width,rb.height/ras.height).values;
      params=Object.assign(vxParams(),params||{},{seuil:50,flou:0,inv:false});
      if(vx&&vx.params)params=Object.assign(params,{ferme:vx.params.ferme,tache:vx.params.tache,lisse:vx.params.lisse,prec:vx.params.prec,lignes:vx.params.lignes,blanc:vx.params.blanc});
      mode=vx&&vx.mode||mode;
    }
    VX.edit={item,src,m};VX.img=img;VX.name=item.name||'Dessin';VX.shapes=null;
    setVxParams(params||{});VX.mode=mode;$('#vxMode').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===mode));
    $('#vxInfo').textContent=(vx&&vx.src&&src===vx.src?'Image d’origine retrouvée':'Dessin repris à partir des vecteurs')+' — '+img.naturalWidth+' × '+img.naturalHeight+' px';
    vxDialogMode(true);$('#vxDlg').showModal();vxRun();
  }catch(e){console.error(e);alert('Impossible de revectoriser : '+(e.message||e));}
  await busy();
}
async function vxOpenFile(f){
  if(f)VX.file=f;
  VX.at=/^image-collee/.test(f&&f.name||'')?pastePoint():null;
  if(!f)return;
  const url=URL.createObjectURL(f);
  const img=new Image();
  await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('image illisible'));img.src=url;}).catch(e=>{alert('Image illisible : '+e.message);});
  if(!img.naturalWidth)return;
  VZ.s=1;VZ.x=VZ.y=0;VX.img=img;VX.name=f.name.replace(/\.[^.]+$/,'');VX.shapes=null;VX.origW=img.naturalWidth;VX.edit=null;VX.srcKey=await storeSrc(f);
  $('#vxInfo').textContent=f.name+' — '+img.naturalWidth+' × '+img.naturalHeight+' px';
  vxRun();
}
function openVx(){vxPreLoad();if(VX.edit){VX.edit=null;VX.img=null;VX.shapes=null;$('#vxInfo').textContent='Scan ou photo d’un dessin au trait noir.';}vxDialogMode(false);$('#vxDlg').showModal();if(!VX.img)setTimeout(()=>$('#vxFile').click(),50);else vxDraw();}

/* ---------- import SVG ---------- */
function parseLen(s){if(!s)return 0;const m=String(s).trim().match(/^([\d.]+)\s*(mm|cm|in|pt|pc|px)?$/);if(!m)return 0;const v=parseFloat(m[1]);return{mm:v,cm:v*10,in:v*25.4,pt:v*25.4/72,pc:v*25.4/6}[m[2]]??v*25.4/96;}
/* styles en classes (SVG d'Illustrator) → attributs, que l'import comprend */
function inlineSvgClasses(svgEl){
  const rules={};
  svgEl.querySelectorAll('style').forEach(st=>{const css=st.textContent.replace(/\/\*[\s\S]*?\*\//g,'');css.replace(/([^{}]+)\{([^}]*)\}/g,(m,sels,body)=>{sels.split(',').forEach(sl=>{const k=sl.trim();if(/^\.[\w-]+$/.test(k))rules[k.slice(1)]=(rules[k.slice(1)]||'')+';'+body;});});st.remove();});
  if(!Object.keys(rules).length)return;
  svgEl.querySelectorAll('[class]').forEach(el=>{el.getAttribute('class').split(/\s+/).forEach(c=>{const body=rules[c];if(!body)return;body.split(';').forEach(d=>{const i=d.indexOf(':');if(i<0)return;const p=d.slice(0,i).trim(),v=d.slice(i+1).trim();if(p&&v&&!el.hasAttribute(p))el.setAttribute(p,v);});});});
}
/* masques d'écrêtage d'Illustrator : on découpe vraiment les formes au lieu de jeter le masque */
function applyClips(item){
  item.getItems({match:c=>c instanceof P.Group&&c.clipped}).reverse().forEach(g=>{
    const mask=g.children.find(c=>c.clipMask);g.clipped=false;if(!mask)return;
    const m=mask.clone({insert:false});mask.remove();if(!(m instanceof P.Path||m instanceof P.CompoundPath))return;m.closed=true;
    g.getItems({match:x=>(x instanceof P.Path||x instanceof P.CompoundPath)&&!(x.parent instanceof P.CompoundPath)}).forEach(p=>{
      if(!p.bounds.intersects(m.bounds)){p.remove();return;}if(m.bounds.contains(p.strokeBounds)&&m.contains(p.bounds.center)&&!p.getIntersections(m).length)return;
      try{const r=p.intersect(m,{insert:false});r.style=p.style;r.name=p.name;r.data=p.data;r.insertAbove(p);p.remove();}catch(e){}});
  });
  item.getItems({match:c=>c.clipMask}).forEach(c=>c.remove());
}
/* les épaisseurs de trait suivent la mise à l'échelle (sinon un trait de 1 pt devient 1 mm) */
function scaleStrokes(item,k){item.getItems({match:x=>x.strokeWidth>0}).forEach(x=>{x.strokeWidth*=k;});if(item.strokeWidth>0&&!(item instanceof P.Group))item.strokeWidth*=k;}
/* collage depuis Illustrator : on enchaîne une Fusion (parties cachées retirées, formes de même couleur réunies) */
/* sépare une forme composée en îlots : chaque morceau (avec ses propres trous) devient une forme à part, comme la Fusion d'Illustrator */
function splitIslands(u){
  if(!(u instanceof P.CompoundPath))return [u];
  const ch=u.children.filter(c=>c.segments&&c.segments.length>2&&Math.abs(c.area)>1e-6);if(ch.length<=1)return [ch.length?ch[0].clone({insert:false}):u];
  const ins=(a,o)=>o!==a&&Math.abs(o.area)>Math.abs(a.area)&&o.bounds.contains(a.bounds)&&o.contains(a.interiorPoint);
  const par=new Map(),depth=new Map();
  ch.forEach(c=>{let best=null,d=0;ch.forEach(o=>{if(ins(c,o)){d++;if(!best||Math.abs(o.area)<Math.abs(best.area))best=o;}});par.set(c,best);depth.set(c,d);});
  const out=[];
  ch.forEach(c=>{if(depth.get(c)%2)return;const holes=ch.filter(h=>par.get(h)===c&&depth.get(h)%2);
    if(!holes.length)out.push(c.clone({insert:false}));
    else out.push(new P.CompoundPath({insert:false,fillRule:'evenodd',children:[c.clone({insert:false})].concat(holes.map(h=>h.clone({insert:false})))}));});
  return out.length?out:[u];
}
/* après un collage : demander s'il faut fusionner (Entrée : oui · Échap ou clic sur la feuille : non) */
function askMerge(){return new Promise(res=>{const old=document.getElementById('askMerge');if(old)old.remove();
  const d=document.createElement('div');d.id='askMerge';d.innerHTML='<span>Dessin collé — le fusionner ?</span><button class="btn sm primary" data-a="1" title="Entrée">Oui, fusionner</button><button class="btn sm" data-a="0" title="Échap">Non</button>';
  $('#stage').appendChild(d);let over=false;
  const done=v=>{if(over)return;over=true;d.remove();document.removeEventListener('keydown',kd,true);cv.removeEventListener('pointerdown',cl);res(v);};
  const kd=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();done(true);}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false);}};
  const cl=()=>done(false);
  document.addEventListener('keydown',kd,true);cv.addEventListener('pointerdown',cl);
  d.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)done(b.dataset.a==='1');});});}
async function pasteMerge(){
  const n=sel.flatMap(s=>s instanceof P.Group?leafPaths(s):[s]).filter(p=>p instanceof P.Path||p instanceof P.CompoundPath).length;if(n<2)return;
  const T=sel.slice();if(!(await askMerge()))return;if(!T.every(x=>x.parent))return;setSel(T);
  await runHeavy('Fusion…',tok=>doMerge(sel.slice(),tok));
  const tops=[...new Set(sel.map(topOf).filter(x=>x&&x.parent))];if(tops.length)setSel(tops);
}
