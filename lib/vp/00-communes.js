'use strict';
/* Fonctions communes à Vecto et Paysage (une seule copie : modifier ici). Ce qui n'existe que dans Paysage (aquarelle, rôles blanc / couleur, liens) est appelé seulement s'il existe. */
function afterView(){if(window.RULES)RULES.draw();if(typeof aquaWinSync==='function')aquaWinSync();drawPts();$('#zLab').textContent=Math.round(view.zoom/(96/25.4)*100)+' %';drawUI();}
function resetHistory(){if(typeof enforceColors==='function')enforceColors();S.undo=[];S.redo=[];lastSnap=snapshot();syncPanel();}
function commit(){
  try{AtelierTextFrame.normalize();}catch(e){console.error(e);}
  try{refreshOutlines();}catch(e){console.error(e);}
  if(typeof enforceColors==='function')enforceColors();
  if(lastSnap)S.undo.push(lastSnap);
  if(S.undo.length>30)S.undo.shift();
  S.redo=[];
  lastSnap=snapshot();
  syncPanel();renderLayers();drawUI();scheduleAutosave();
}
async function bkTrace(C,mask,lab){
  const {ox,oy,ppm,cw,ch,n}=C;
  // le remplissage s'étend sous les traits (jamais dans le vide d'à côté) : pas de liseré entre le trait et la couleur
  // (plusieurs zones : chacune garde son étiquette, et un pixel les sépare sous le trait pour qu'elles restent des formes à part)
  const g=new Int32Array(n),bar=C.bar,lim=Math.max(4,Math.round(1.5*ppm)),B=C.barB?C.barB.b:null,q=new Int32Array(n),dd=new Uint8Array(n);let qh=0,qt=0;
  for(let p=0;p<n;p++){if(mask[p]){g[p]=lab?Math.max(2,lab[p]):2;q[qt++]=p;}else if(!bar[p]){g[p]=-1;q[qt++]=p;}}
  while(qh<qt){const p=q[qh++];const d=dd[p],l=g[p];const x=p%cw;const nb=[x>0?p-1:-1,x<cw-1?p+1:-1,p>=cw?p-cw:-1,p<n-cw?p+cw:-1];
    for(const k of nb){if(k<0||g[k]||!bar[k]||d+1>lim)continue;g[k]=l;dd[k]=d+1;q[qt++]=k;}}
  const grow=new Int8Array(n);
  for(let p=0;p<n;p++){const l=g[p];if(l<=0)continue;if(lab){const x=p%cw;if((x>0&&g[p-1]>0&&g[p-1]!==l)||(x<cw-1&&g[p+1]>0&&g[p+1]!==l&&l<g[p+1])||(p>=cw&&g[p-cw]>0&&g[p-cw]!==l)||(p<n-cw&&g[p+cw]>0&&g[p+cw]!==l&&l<g[p+cw]))continue;}grow[p]=1;}
  if(!bucketWorker)bucketWorker=new Worker('../vecto/potrace-worker.js');
  const id=++bucketId;
  const res=await new Promise((resolve,reject)=>{bucketWorker.onmessage=ev=>{if(ev.data.id===id)resolve(ev.data);};bucketWorker.onerror=err=>reject(new Error(err.message||'calcul'));bucketWorker.postMessage({id,w:cw,h:ch,data:grow,params:{turdsize:2,alphamax:1,opttolerance:0.2,optcurve:true,close:0}},[grow.buffer]);});
  if(res.error)throw new Error(res.error);
  if(!res.shapes.length)return null;
  const cp=new P.CompoundPath({insert:false,pathData:res.shapes.map(s=>s.d).join(''),fillRule:'evenodd'});
  cp.transform(new P.Matrix().translate(ox,oy).scale(1/ppm));
  return cp;
}
function worker(){if(!VX.worker){VX.worker=new Worker('../vecto/potrace-worker.js');}return VX.worker;}
async function bkShow(){
  const pd=BK.pending;if(!pd)return;const tok=ABORT.n;await stepCheck(tok);
  const C=pd.C;let res;const first=!pd.shown;
  const fail=(msg)=>{if(first){bkCancel();if(msg&&!BK.silent)alert(msg);return;}
    // en réglant la sensibilité : on reste dans l'aperçu, même s'il n'y a rien pour ce réglage
    bkClearPreview();pd.shape=null;pd.mask=null;$('#hint').textContent='Aucune zone avec ce réglage · bouge « Fermeture des ouvertures » · Échap : annuler';P.view.update();};
  if(pd.mode==='one'){res=bkOne(C,pd.pt);if(!res.mask){if(!first||res.msg)return fail(res.msg);bkCancel();if(res.hint)$('#hint').textContent=res.hint;return;}}
  else{res=await bkAll(C,tok);if(!res.zones)return fail('Aucune zone à remplir avec ce réglage.\nAugmente « Fermeture des ouvertures » si des zones sont ouvertes.');}
  await stepCheck(tok);let cp=await bkTrace(C,res.mask,res.lab);
  if(BK.pending!==pd)return;
  if(!cp)return fail(null);
  await stepCheck(tok);cp=await bkExact(cp,pd,res.mask,tok);
  if(BK.limit){try{const r=cp.intersect(BK.limit,{insert:false});if(r)cp=r;}catch(e){}}
  if(BK.pending!==pd)return;
  bkClearPreview();
  pd.mask=res.mask;pd.shape=cp;
  const pv=cp.clone({insert:false});pv.fillColor=new P.Color('#1e88ff');pv.opacity=0.4;pv.strokeColor=new P.Color('#0a5cc2');pv.strokeWidth=px(1);pv.dashArray=[px(4),px(3)];pv.data.sys=true;
  bkLayer().addChild(pv);
  $('#hint').textContent=(pd.mode==='all'?res.zones+' zone'+(res.zones>1?'s':'')+' en aperçu':'Aperçu'+(res.how?' ('+res.how+')':''))+' · règle « Fermeture des ouvertures », puis Valider (Entrée) · Échap : annuler';
  // la barre n'est refaite qu'à la première fois (sinon le curseur qu'on est en train de bouger serait remplacé)
  if(first){pd.shown=true;renderToolBar(S.tool);}
  P.view.update();
}
async function bkStart(mode,pt,edit){
  const scope=sel.filter(it=>it&&it.parent&&!(it.data&&it.data.sys));
  if(!scope.length){alert('Sélectionne d’abord l’objet ou l’élément qui entoure la zone à remplir.');return;}
  const col=edit&&edit.fillColor?colorHex(edit.fillColor):bkColor();if(!col)return;
  if(BK.pending)bkValidate();
  if(edit){if(typeof leafRole==='function'){const r=leafRole(edit);if(r){setRole(r);renderLayers();}}edit.visible=false;fillCache=null;}// on retravaille un remplissage existant : on le cache le temps de l'aperçu
  await busy(mode==='all'?'Recherche de toutes les zones…':'Recherche de la zone…');
  try{
    const C=await bkPrepare(scope);
    BK.pending={mode,pt,scope:sel.slice(),C,col,edit:edit||null};
    await bkShow();
  }catch(err){bkCancel();if(err&&err.abort){}else{console.error(err);alert('Remplissage impossible : '+(err.message||err));}}
  await busy();
}
function bkLayer(){if(!prevLayer||!P.project.layers.includes(prevLayer)){prevLayer=P.project.layers.find(l=>l.name==='__prev')||null;}if(!prevLayer){prevLayer=new P.Layer({name:'__prev'});prevLayer.insertBelow(uiLayer);if(activeLayer)activeLayer.activate();}
  /* l'aperçu doit rester AU-DESSUS du dessin : annuler, rouvrir ou recréer des calques insèrent des calques par-dessus lui */
  if(prevLayer.nextSibling!==uiLayer){const al=activeLayer;prevLayer.insertBelow(uiLayer);if(al)al.activate();}
  prevLayer.visible=true;prevLayer.opacity=1;return prevLayer;}
function openUngroup(){
  const tops=ungTops();if(!tops.length)return;
  const linked=tops.some(t=>(t.data&&t.data.link)||(typeof itemRoles==='function'&&itemRoles(t).length>1)),grp=tops.some(t=>t instanceof P.Group);
  $('#ungDlg [data-ung="layer"]').disabled=!linked;
  $('#ungDlg [data-ung="sub"]').disabled=!grp;
  const comp=tops.some(t=>t instanceof P.CompoundPath&&ungIslands(t).length>1);
  $('#ungDlg [data-ung="leaf"]').disabled=!(grp||comp);
  $('#ungDlg [data-ung="layer"]').hidden=typeof linkedTops!=='function';
  $('#ungDlg').showModal();
}
function syncPanel(){
  const b=selBounds();
  {const T=cmdTargets();$('#selCount').textContent=T!==sel&&T.length?(T.length+' élément'+(T.length>1?'s':'')):sel.length?(sel.length+' objet'+(sel.length>1?'s':'')):'';}
  document.querySelectorAll('[data-geo]').forEach(i=>{if(document.activeElement===i)return;i.value=b?f1({x:b.x,y:b.y,w:b.width,h:b.height}[i.dataset.geo]):'';i.disabled=!b;});
  {const n=cmdTargets().length;document.querySelectorAll('#secSel .btn,[data-cmd],[data-px],#bDetach').forEach(x=>x.disabled=!n);}
  $('#bUndo').disabled=!S.undo.length;$('#bRedo').disabled=!S.redo.length;
  $('#bUndo').style.opacity=S.undo.length?1:.35;$('#bRedo').style.opacity=S.redo.length?1:.35;
  if(sel.length&&S.tool!=='bucket'){currentStyleFromSel();}
  if(typeof ctSyncPanel==='function')ctSyncPanel();if(typeof fcSync==='function')fcSync();// avec le pot, la couleur choisie ne change pas en sélectionnant
  syncChips();pfSync();
}
function setSel(items){if(window.BK&&BK.pending&&!BK.lock){const a=new Set(BK.pending.scope);const same=items&&items.length===a.size&&items.every(i=>a.has(i));if(!same)bkValidate();}
  if(!items||!items.length){if(!(window.BK&&BK.lock))fillCache=null;}sel=(typeof expandLinks==='function'?expandLinks(items):items).filter(i=>i&&i.parent);if(sel.length&&typeof followLayer==='function')followLayer(sel);syncPanel();if(S.tool!=='direct'&&P.project.selectedItems.length)clearDirect();drawUI();if(S.tool==='bucket'&&!(window.BK&&(BK.lock||BK.prep)))bkWarm();}
async function doBool(name,sel,tok){
      // formes concernées (du dessous vers le dessus) ; un trait sans fond compte par sa forme de trait
      const leaves=sel.flatMap(s=>s instanceof P.Group?leafPaths(s):[s]).filter(p=>(p instanceof P.Path||p instanceof P.CompoundPath)&&!(typeof isOutline==='function'&&isOutline(p))).sort((a,b)=>a.isAbove(b)?1:-1);
      await stepCheck(tok);const shapes=leaves.map(p=>{if(p.fillColor&&(p.closed||p instanceof P.CompoundPath))return p;if(p.strokeColor&&p.strokeWidth>0){const s=strokeToShape(p,true);if(s&&s.parent)s.remove();return s;}return null;}).filter(Boolean);
      if(name==='unite'&&shapes.length===1)return doMerge(sel,tok);// un seul objet : on aplatit ses superpositions
      if(shapes.length<2){alert('Sélectionne au moins deux formes.');return;}
      let res=shapes[0];
      if(name==='unite'&&shapes.length>2){// réunion deux à deux (bien plus rapide qu'en ajoutant une forme après l'autre)
        let lvl=shapes.slice();while(lvl.length>1){const nx=[];for(let i=0;i<lvl.length;i+=2){await stepCheck(tok);if(i+1>=lvl.length){nx.push(lvl[i]);continue;}let r;try{r=lvl[i].unite(lvl[i+1],{insert:false});}catch(err){r=lvl[i];}nx.push(r);}lvl=nx;}res=lvl[0];
      }else for(let i=1;i<shapes.length;i++){await stepCheck(tok);let r;try{r=res[name](shapes[i],{insert:false});}catch(err){continue;}if(res!==shapes[0]&&res.parent)res.remove();res=r;}
      if(res===shapes[0])res=res.clone({insert:false});
      const src=leaves.find(p=>p.fillColor)||leaves[0];
      res.fillColor=src.fillColor||src.strokeColor;res.strokeColor=null;res.name=name==='unite'?'Réunion':res.name;
      // une seule couleur : celle du calque actif (Paysage), sinon celle de la forme du dessous
      if(typeof roleUp==='function'){const r0=(activeRole==='blanc'||activeRole==='couleur')?activeRole:(roleUp(src)||'couleur');res.data.role=r0;}
      // le résultat prend la place de l'élément le plus haut de la sélection (jamais à l'intérieur d'un objet qu'on supprime)
      const top=sel.slice().sort((a,b)=>a.isAbove(b)?-1:1)[0];
      res.insertAbove(top);
      if(typeof layerByRole==='function'&&res.layer&&roleOf(res.layer)==='aqua'&&res.data.role)layerByRole('dessin').addChild(res);
      const par=new Set([...sel,...leaves].map(s=>s.parent).filter(Boolean));
      sel.forEach(s=>{if(s!==res)s.remove();});leaves.forEach(s=>s.parent&&s.remove());cleanEmpty(par);
      setSel([res]);commit();
}
function pathfinder(op){
  let T=cmdTargets().map(topOf).filter((t,i,a)=>t&&t.parent&&a.indexOf(t)===i);
  if(typeof roleOf==='function')T=T.filter(t=>roleOf(t.layer)!=='aqua');
  T=T.filter(t=>!(t instanceof P.Raster)&&PF.leaves(t).length);
  if(op==='unite'&&T.length===1){const T1=T.slice();runHeavy('Réunion…',tok=>doMerge(T1,tok));return;}
  if(T.length<2){alert('Sélectionne au moins deux formes.');return;}
  T.sort((a,b)=>{const x=PF.order(a),y=PF.order(b);return x[0]-y[0]||x[1]-y[1];});// du fond vers l'avant
  const O=T.map(t=>({it:t,name:t.name,leaves:PF.leaves(t)}));O.forEach(o=>o.sil=PF.sil(o));
  if(O.some(o=>!o.sil)){alert('Ces opérations demandent des formes fermées (pas de simples traits).');return;}
  const top=O[O.length-1],back=O[0];let out=[],at=top.it;
  if(op==='unite'){// une forme par couleur : le blanc d'un côté, la couleur de l'autre
    const by={};O.forEach(o=>o.leaves.forEach(p=>{const r=PF.role(p);(by[r]=by[r]||[]).push(p);}));
    const parts=['blanc','couleur'].filter(r=>by[r]).map(r=>{const L=by[r];const closed=L.filter(PF.filled),open=L.filter(p=>!PF.filled(p));
      const u=PF.unite(closed.map(PF.glob));const res=[];if(u&&PF.ok(u))res.push(PF.style(u,closed[closed.length-1],r));open.forEach(p=>res.push(PF.style(PF.glob(p),p,r)));return res;}).flat();
    out=[PF.build(top.name,parts)];
  }else if(op==='subtract'){// l'objet du fond, découpé par tous les autres
    const cutter=PF.unite(O.slice(1).map(o=>o.sil));
    out=[PF.build(back.name,back.leaves.map(p=>PF.cut(p,cutter,'subtract')))];at=back.it;
  }else if(op==='intersect'){// la partie commune ; un dessin (plusieurs parties) l'emporte sur une simple forme
    let m=O[0].sil.clone({insert:false});for(let i=1;i<O.length&&m;i++)m=m.intersect(O[i].sil,{insert:false});
    const src=[...O].reverse().find(o=>o.leaves.length>1)||top;
    out=[m&&PF.ok(m)?PF.build(src.name,src.leaves.map(p=>PF.cut(p,m,'intersect'))):null];
  }else if(op==='exclude'){// chaque objet perd la partie qu'il partage avec les autres
    out=O.map((o,i)=>{const others=PF.unite(O.filter((x,j)=>j!==i).map(x=>x.sil.clone({insert:false})));const reg=o.sil.subtract(others,{insert:false});
      return PF.ok(reg)?PF.build(o.name,o.leaves.map(p=>PF.cut(p,reg,'intersect'))):null;});
  }else if(op==='divide'){// morceaux séparés à chaque croisement ; chaque morceau garde l'objet visible au-dessus
    let cells=[O[0].sil.clone({insert:false})],acc=O[0].sil.clone({insert:false});
    for(let i=1;i<O.length;i++){const s=O[i].sil,nx=[];
      cells.forEach(c=>{const a=c.intersect(s,{insert:false}),b=c.subtract(s,{insert:false});if(PF.ok(a))nx.push(a);if(PF.ok(b))nx.push(b);});
      const rest=s.subtract(acc,{insert:false});if(PF.ok(rest))nx.push(rest);acc=acc.unite(s,{insert:false});cells=nx;}
    // une cellule en plusieurs îlots devient plusieurs morceaux
    cells=cells.flatMap(c=>c instanceof P.CompoundPath?PF.islands(c):[c]);
    out=cells.map(c=>{const pt=c.interiorPoint;const own=[...O].reverse().find(o=>o.sil.contains(pt))||top;return PF.build(own.name,own.leaves.map(p=>PF.cut(p,c,'intersect')));});
  }
  out=out.filter(Boolean);
  if(!out.length){alert('Le résultat est vide : les formes ne se chevauchent pas.');return;}
  out.forEach(r=>{r.insertAbove(at);at=r;if(r.data)delete r.data.link;});
  O.forEach(o=>o.it.remove());
  setSel(out);commit();if(typeof renderLayers==='function')renderLayers();
}
async function doMerge(sel,tok){
      const pay=typeof layerByRole==='function';
      const leaves=sel.flatMap(s=>s instanceof P.Group?leafPaths(s):[s]).filter(p=>(p instanceof P.Path||p instanceof P.CompoundPath)&&!(p.data&&p.data.sys)).sort((a,b)=>a.isAbove(b)?1:-1);
      if(!leaves.length){alert('Sélectionne au moins deux formes ou tracés.');return;}
      if(pay)growWhites(leaves,0.15);
      const keyOf=(p,col)=>pay?(roleOf(p.layer)==='aqua'?'aqua':(roleUp(p)||'couleur')):colorHex(col);
      if(window.ClipperLib&&typeof cpLeaf==='function'){// calcul rapide en polygones
        const C=ClipperLib,its=[];
        for(let n0=0;n0<leaves.length;n0++){const p=leaves[n0];if(n0%8===7)await stepCheck(tok);
          if(p.fillColor&&(p.closed||p instanceof P.CompoundPath)){const L=cpLeaf(p);if(L.closed.length)its.push({p,poly:cpRegion(L.closed,p.fillRule==='evenodd'),k:keyOf(p,p.fillColor)});}
          if(p.strokeColor&&p.strokeWidth>0){const L=cpLeaf(p),hw=p.strokeWidth/2;const poly=cpOff(L.closed,hw,p.strokeJoin,C.EndType.etClosedLine).concat(cpOff(L.open,hw,p.strokeJoin,cpEnd(p.strokeCap)));if(poly.length)its.push({p,poly,k:keyOf(p,p.strokeColor)});}
        }
        if(its.length<1){alert('Sélectionne au moins une forme ou un tracé.');return;}
        const part=new Map();its.forEach(it=>{const l=it.p.layer;if(!part.has(l))part.set(l,[]);part.get(l).push(it);});
        const out=[],par=new Set(leaves.map(p=>p.parent));
        const ring=r=>{r=C.Clipper.CleanPolygon(r,4);if(r.length<3)return null;const q=new P.Path({segments:r.map(z=>[z.X/CPK,z.Y/CPK]),closed:true,insert:false});return q;};
        for(const arr of part.values()){
          const groups=new Map();let cov=[];
          for(let i=arr.length-1;i>=0;i--){const it=arr[i];if((arr.length-i)%6===0)await stepCheck(tok);
            const vis=cov.length?cpBool(C.ClipType.ctDifference,it.poly,cov):it.poly;
            if(vis.length){if(!groups.has(it.k))groups.set(it.k,[]);groups.get(it.k).push(...vis);}
            cov=cov.length?cpBool(C.ClipType.ctUnion,cov,it.poly):it.poly.slice();}
          const top=arr[arr.length-1].p;
          for(const [k,vs] of groups){await stepCheck(tok);
            const c=new C.Clipper();c.AddPaths(vs,C.PolyType.ptSubject,true);const tree=new C.PolyTree();c.Execute(C.ClipType.ctUnion,tree,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);
            const isl=[];const outer=node=>{const o=ring(node.Contour());if(!o)return;const ch=[o];node.Childs().forEach(h=>{const hr=ring(h.Contour());if(hr)ch.push(hr);h.Childs().forEach(outer);});isl.push(ch.length===1?ch[0]:new P.CompoundPath({insert:false,fillRule:'evenodd',children:ch}));};
            tree.Childs().forEach(outer);
            isl.forEach(v=>{if(Math.abs(v.area)<1e-4)return;v.fillColor=new P.Color(pay?roleColor(k):k);v.strokeColor=null;v.name='Fusion';if(pay&&k!=='aqua')v.data.role=k;v.insertAbove(top);out.push(v);});}
        }
        leaves.forEach(p=>p.remove());cleanEmpty(par);if(pay)enforceColors();setSel(out.filter(x=>x.parent));commit();return;
      }
      const items=[];
      for(let n0=0;n0<leaves.length;n0++){const p=leaves[n0];if(n0%8===7)await stepCheck(tok);
        if(p.fillColor&&(p.closed||p instanceof P.CompoundPath))items.push({p,g:p.clone({insert:false}),k:keyOf(p,p.fillColor)});
        if(p.strokeColor&&p.strokeWidth>0){let s=null;try{s=strokeToShape(p,true);}catch(e){}if(s){if(s.parent)s.remove();items.push({p,g:s,k:keyOf(p,p.strokeColor)});}}
      }
      if(items.length<1){alert('Sélectionne au moins une forme ou un tracé.');return;}
      const part=new Map();items.forEach(it=>{const l=it.p.layer;if(!part.has(l))part.set(l,[]);part.get(l).push(it);});
      const out=[],par=new Set(leaves.map(p=>p.parent));
      for(const arr of part.values()){
        const groups=new Map();
        for(let i=0;i<arr.length;i++){const it=arr[i];await stepCheck(tok);let v=it.g;for(let j=i+1;j<arr.length;j++){if(!v.bounds.intersects(arr[j].g.bounds))continue;try{v=v.subtract(arr[j].g,{insert:false});}catch(e){}}
          if(!v||(v.isEmpty&&v.isEmpty())||Math.abs(v.area)<1e-4)continue;if(!groups.has(it.k))groups.set(it.k,[]);groups.get(it.k).push(v);}
        const top=arr[arr.length-1].p;
        for(const [k,vs] of groups){let u=vs[0];for(let i=1;i<vs.length;i++){if(i%3===0)await stepCheck(tok);try{u=u.unite(vs[i],{insert:false});}catch(e){}}await stepCheck(tok);
          splitIslands(u).forEach(v=>{v.fillColor=new P.Color(pay?roleColor(k):k);v.strokeColor=null;v.name='Fusion';if(pay&&k!=='aqua')v.data.role=k;v.insertAbove(top);out.push(v);});}
      }
      leaves.forEach(p=>p.remove());cleanEmpty(par);if(pay)enforceColors();setSel(out.filter(x=>x.parent));commit();
}
function ctOuter(leaves){
  let u=null;
  leaves.forEach(p=>{let sh=null;if((p.closed||p instanceof P.CompoundPath)&&(p.fillColor||!(p.strokeColor&&p.strokeWidth)))sh=p.clone({insert:false});else if(p.strokeColor&&p.strokeWidth){sh=strokeToShape(p,true);if(sh&&sh.parent)sh.remove();}if(!sh)return;try{u=u?u.unite(sh,{insert:false}):sh;}catch(e){}});
  if(!u)return null;
  const parts=(u instanceof P.CompoundPath?u.children.slice():[u]).filter(c=>c.segments&&c.segments.length>2);
  const inside=(c,o)=>o!==c&&o.bounds.contains(c.bounds)&&o.contains(c.interiorPoint);
  const outer=parts.filter(c=>!parts.some(o=>inside(c,o)));if(!outer.length)return null;
  return new P.CompoundPath({insert:false,fillRule:'nonzero',children:outer.map(c=>c.clone({insert:false}))});
}
function vxParams(){return{seuil:+$('#vxSeuil').value,flou:+$('#vxFlou').value,tache:+$('#vxTache').value,liser:+$('#vxLiser').value,lisse:+$('#vxLisse').value,ferme:+$('#vxFerme').value,lignes:$('#vxFin').checked,blanc:$('#vxBlanc').checked,ouv:+(($('#vxOuv')||{}).value||0),prec:+$('#vxPrec').value,def:+$('#vxDef').value,inv:$('#vxInv').checked};}
function vxLabels(){const p=vxParams();$('#vSeuil').textContent=p.seuil+' %';$('#vFlou').textContent=p.flou;$('#vTache').textContent=p.tache+' px';$('#vLiser').textContent=p.liser?'jusqu’à '+p.liser+' px':'non';$('#vLisse').textContent=p.lisse.toFixed(2);$('#vFerme').textContent=p.ferme+' px';if($('#vOuv'))$('#vOuv').textContent=p.ouv?p.ouv+' mm':'non';$('#vPrec').textContent=p.prec.toFixed(2);$('#vDef').textContent=p.def+' Mpx'+(VX.img&&VX.img.naturalWidth*VX.img.naturalHeight<p.def*1e6?' (image : '+(VX.img.naturalWidth*VX.img.naturalHeight/1e6).toFixed(1)+' Mpx, max atteint)':'');}
function setVxParams(p){
  const set=(id,v)=>{if(v!=null)$('#'+id).value=v;};
  set('vxSeuil',p.seuil);set('vxFlou',p.flou);set('vxFerme',p.ferme);set('vxTache',p.tache);set('vxLiser',p.liser||0);set('vxLisse',p.lisse);set('vxPrec',p.prec);set('vxDef',p.def);
  if(p.inv!=null)$('#vxInv').checked=p.inv;if(p.lignes!=null)$('#vxFin').checked=p.lignes;if(p.blanc!=null)$('#vxBlanc').checked=p.blanc;if(p.ouv!=null&&$('#vxOuv'))$('#vxOuv').value=p.ouv;
}
function selDown(e,dbl){
  const h=handleAt(e.point);
  if(h&&sel.length){
    const b=selBounds();
    drag={mode:h==='rot'?'rot':'scale',h,b,start:e.point,center:b.center,psx:1,psy:1,pa:0};
    return;
  }
  {const lf=hitLeaf(e.point);if(lf&&!sel.includes(topOf(lf))&&inSel(lf)&&!e.modifiers.shift&&!(e.modifiers.control||e.modifiers.meta)&&!dbl){if(e.modifiers.alt){const copies=(typeof relink==='function'?relink:x=>x)(sel.map(s=>{const c=s.clone();c.insertAbove(s);return c;}));setSel(copies);}drag={mode:'move',start:e.point,last:e.point,moved:false};return;}}
  let hit=hitTop(e.point);
  if(hit&&(e.modifiers.control||e.modifiers.meta)){const lf=hitLeaf(e.point);if(lf)hit=lf;}
  else if(dbl&&hit instanceof P.Group&&!AtelierTextFrame.groupOf(hit)){
    const r=P.project.hitTest(e.point,{fill:true,stroke:true,tolerance:px(5),match:x=>selectable(x.item)});
    if(r){const base=sel.length===1&&sel[0] instanceof P.Group&&r.item.isDescendant(sel[0])?sel[0]:hit;let it=r.item;while(it.parent&&it.parent!==base)it=it.parent;if(it.parent===base){setSel([it]);drag={mode:'move',start:e.point,last:e.point,moved:false};return;}}
  }
  if(hit){
    if(!sel.includes(hit)){
      if(e.modifiers.shift)setSel(sel.concat([hit]));else setSel([hit]);
    }else if(e.modifiers.shift){setSel(sel.filter(s=>s!==hit));return;}
    if(e.modifiers.alt){const copies=(typeof relink==='function'?relink:x=>x)(sel.map(s=>{const c=s.clone();c.insertAbove(s);return c;}));setSel(copies);}
    drag={mode:'move',start:e.point,last:e.point,moved:false};
  }else{
    if(!e.modifiers.shift)setSel([]);
    drag={mode:'marquee',start:e.point,add:e.modifiers.shift};
  }
}

/* « Combiner les formes » : Fusion toujours visible, les autres opérations derrière le bouton « + » (l'état est gardé) */
(function(){
  const b=document.getElementById('bPfMore'),r=document.getElementById('pfMore');if(!b||!r)return;
  const set=on=>{r.style.display=on?'':'none';b.textContent=on?'−':'+';b.setAttribute('aria-expanded',on?'true':'false');try{localStorage.setItem('atelier.combiner.plus',on?'1':'0');}catch(e){}};
  let on=false;try{on=localStorage.getItem('atelier.combiner.plus')==='1';}catch(e){}
  set(on);b.addEventListener('click',()=>set(r.style.display==='none'));
})();
