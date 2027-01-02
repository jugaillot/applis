'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : setRotMode, PV, setPreview, CT_KEY, ctSave, isOutline, newCuid, cuidOf, ctUsable, ctLeaves, strokeOutline, ctInterior… */
document.querySelectorAll('#ungDlg [data-ung]').forEach(b=>b.onclick=()=>{$('#ungDlg').close();cmd('ung:'+b.dataset.ung);});
$('#ungCancel').onclick=()=>$('#ungDlg').close();

/* ---------- outil rotation libre : glisser n'importe où sur la feuille fait tourner la sélection (objet, flèche blanche, lasso) ----------
   le centre de rotation est celui de la sélection, ou un point choisi d'un simple clic sur la feuille (croix rose ; il s'accroche aux points du dessin) ;
   re-cliquer sur la croix remet le centre automatique */
S.rotC=null;
function rotTargets(){const ps=S.tool==='direct'?dirPartialSegs():null;return ps||cmdTargets().filter(t=>t&&t.parent);}
function rotAuto(T){let b=null;T.forEach(t=>{const r=t instanceof P.Segment?new P.Rectangle(t.point,t.point):t.bounds;b=b?b.unite(r):r.clone();});return b?b.center:null;}
function rotCenter(){if(S.rotC)return S.rotC;const T=rotTargets();return T.length?rotAuto(T):null;}
function rotMark(){if(!S.rotMode)return;const c=rotCenter();if(!c)return;const col='#e8457a',r=px(7),w=px(1.5);
  [new P.Path.Circle({center:c,radius:r,strokeColor:col,strokeWidth:w,fillColor:new P.Color(1,1,1,.6)}),new P.Path.Line({from:c.add([-r*1.6,0]),to:c.add([r*1.6,0]),strokeColor:col,strokeWidth:w}),new P.Path.Line({from:c.add([0,-r*1.6]),to:c.add([0,r*1.6]),strokeColor:col,strokeWidth:w})].forEach(x=>{x.data.ui=true;});}
function rotDown(e){drag={mode:'rot',items:rotTargets(),center:rotCenter()||e.point,start:e.point,pa:0,rotTool:true};}
/* un clic (sans glisser) pose le centre ; rend vrai si c'était un clic */
function rotClick(e){
  if(!drag||!drag.rotTool||drag.start.getDistance(e.point)>=px(4))return false;
  if(drag.pa)drag.items.forEach(s=>xf(s,new P.Matrix().rotate(-drag.pa,drag.center)));/* petit tremblement : on le défait */
  let pt=e.point;
  if(S.rotC&&S.rotC.getDistance(pt)<px(7))S.rotC=null;
  else{let best=px(9),hit=null;const ck=q=>{const d=q.getDistance(pt);if(d<best){best=d;hit=q;}};
    const T=rotTargets();if(T.length)ck(rotAuto(T));
    P.project.getItems({class:P.Path,match:q=>q.parent&&!(q.data&&q.data.ui)&&selectable(q)&&q.bounds.expand(px(9)).contains(pt)}).forEach(q=>q.segments.forEach(sg=>ck(sg.point)));
    S.rotC=(hit||pt).clone();}
  drag=null;drawUI();return true;}
function setRotMode(on){S.rotMode=!!on;S.rotC=null;document.querySelectorAll('.rotTg').forEach(b=>b.classList.toggle('on',S.rotMode));
  if(S.rotMode){cv.style.cursor=ROT_CUR;$('#hint').textContent='Rotation : clique pour placer le centre de rotation (croix rose), puis glisse sur la feuille pour tourner · Maj : par 15° · Échap ou le bouton : terminer';}
  else{$('#hint').textContent=HINTS[S.tool]||'';cv.style.cursor=S.tool==='hand'?'grab':(S.tool==='select'||S.tool==='direct')?'default':S.tool==='bucket'?bucketCursor():'crosshair';}
  try{drawUI();}catch(e){}}
document.querySelectorAll('.rotTg').forEach(b=>b.addEventListener('click',()=>setRotMode(!S.rotMode)));

/* ---------- aperçu de la page : seuls les dessins posés sur la feuille, sans cadres ni poignées ---------- */
var PV=null;
function setPreview(on){
  if(!!on===!!PV)return;
  P.project.layers.forEach(l=>{if(l.name==='__canvas')l.visible=!on;});/* canevas de fond (Recherches graphiques) : caché dans l'aperçu */
  if(on){
    if(window.BK&&BK.pending)bkValidate();if(S.tool==='pen'&&typeof finishPen==='function')finishPen();
    setSel([]);clearDirect();
    const board=getComputedStyle(document.documentElement).getPropertyValue('--board').trim()||'#d9d6cf';
    const prevAct=P.project.activeLayer;const L=new P.Layer({name:'__pvmask'});L.bringToFront();uiLayer.bringToFront();if(prevAct&&prevAct!==L)prevAct.activate();
    const big=new P.Path.Rectangle({rectangle:new P.Rectangle(-1e5,-1e5,2e5,2e5),insert:false}),pg=new P.Path.Rectangle({rectangle:new P.Rectangle(0,0,S.page.w,S.page.h),insert:false});
    L.addChild(new P.CompoundPath({children:[big,pg],fillRule:'evenodd',fillColor:board,data:{sys:true}}));L.locked=true;
    PV={L,paper:pageRect?pageRect.fillColor:null};if(pageRect)pageRect.fillColor=new P.Color('#ffffff');uiLayer.visible=false;if(typeof prevLayer!=='undefined'&&prevLayer)prevLayer.visible=false;
    const pc=document.getElementById('pts');if(pc)pc.style.visibility='hidden';
    document.body.classList.add('apv');$('#hint').textContent='Aperçu de la page · Échap ou le bouton : revenir';
  }else{
    PV.L.remove();if(pageRect&&PV.paper)pageRect.fillColor=PV.paper;PV=null;uiLayer.visible=true;if(typeof prevLayer!=='undefined'&&prevLayer)prevLayer.visible=true;
    const pc=document.getElementById('pts');if(pc)pc.style.visibility='';
    document.body.classList.remove('apv');$('#hint').textContent=HINTS[S.tool]||'';ensureLayer();drawUI();
  }
  P.view.update();
}
$('#bPreview').addEventListener('click',()=>setPreview(!PV));

/* ---------- panneau de droite réduit : calques (œil, cadenas, couleur) et commandes les plus utilisées ---------- */
(function(){
  const KEY='atelier.panneauReduit'+location.pathname,tg=$('#asideTg'),ML=$('#miniLayers'),LYR=$('#layers');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function set(on,save){document.body.classList.toggle('amini',on);tg.title=on?'Ouvrir le panneau':'Réduire le panneau';
    if(save)try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}
    requestAnimationFrame(()=>{try{resizeView();}catch(e){}});}
  let on=matchMedia('(max-width:900px)').matches;try{const v=localStorage.getItem(KEY);if(v!=null)on=v==='1';}catch(e){}
  set(on,false);
  tg.addEventListener('click',()=>set(!document.body.classList.contains('amini'),true));
  document.querySelectorAll('#mini [data-px]').forEach(b=>b.addEventListener('click',()=>{const o=document.querySelector(b.dataset.px);if(o&&!o.disabled)o.click();}));
  function build(){
    ML.innerHTML=[...LYR.children].map((row,i)=>{
      const v=row.querySelector('[data-la=vis]'),l=row.querySelector('[data-la=lock]'),dot=row.querySelector('span[style*="border-radius"]');
      const nm=row.querySelector('b')?row.querySelector('b').textContent:(row.querySelector('input[type=text]')||{}).value||'';
      return `<div class="ml${row.classList.contains('on')?' on':''}" data-i="${i}" title="${esc(nm)}"><button type="button" class="ico${v&&v.classList.contains('off')?' off':''}" data-m="vis" title="Afficher / masquer">👁</button><button type="button" class="ico${l&&l.classList.contains('off')?' off':''}" data-m="lock" title="Verrouiller">🔒</button><span class="dot" data-m="row" title="${esc(nm)}"${dot?` style="${esc(dot.getAttribute('style'))}"`:''}>${dot?'':esc(nm.trim().slice(0,1).toUpperCase())}</span></div>`;
    }).join('');
  }
  let pend=false;
  new MutationObserver(()=>{if(pend)return;pend=true;queueMicrotask(()=>{pend=false;build();});}).observe(LYR,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','value']});
  ML.addEventListener('click',e=>{const r=e.target.closest('.ml');if(!r)return;const row=LYR.children[+r.dataset.i];if(!row)return;
    const m=e.target.closest('[data-m]'),k=m?m.dataset.m:'row';
    if(k==='row')row.click();else{const b=row.querySelector('[data-la='+k+']');if(b)b.click();}});
  build();
})();

/* ---------- panneau de droite : rubriques dépliables (état retenu) ---------- */
(function(){
  const KEY='atelier.rubriques'+location.pathname;let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
  const DEF={doc:!!window.DOC_SECTION_OPEN,layers:true,sel:true,fill:true,paths:false};
  document.querySelectorAll('aside section[data-sec]').forEach(s=>{
    const k=s.dataset.sec;s.classList.toggle('closed',!(k in st?st[k]:DEF[k]));
    s.querySelector('h2').addEventListener('click',e=>{if(e.target.closest('button,input,select,label'))return;
      s.classList.toggle('closed');st[k]=!s.classList.contains('closed');try{localStorage.setItem(KEY,JSON.stringify(st));}catch(err){}});
  });
})();

/* ---------- contours : « Général » (autour de chaque tracé) et « Extérieur » (bord extérieur seul),
   chacun avec épaisseur, position, extrémités, angles, décalage et calque ; recalculés quand l'objet change ---------- */
const CT_KEY='atelier.contours'+location.pathname;
S.ct=Object.assign({type:'gen',gen:{pos:'center',cap:'round',join:'round',dx:0,dy:0,z:'front'},ext:{pos:'outside',cap:'round',join:'round',dx:0,dy:0,z:'front'},full:{pos:'outside',cap:'round',join:'round',dx:0,dy:0,z:'back'}},(()=>{try{return JSON.parse(localStorage.getItem(CT_KEY))||{};}catch(e){return{};}})());
if(!S.ct.full)S.ct.full={pos:'outside',cap:'round',join:'round',dx:0,dy:0,z:'back'};['gen','ext','full'].forEach(k=>{if(!S.ct[k].z)S.ct[k].z=k==='full'?'back':'front';});
function ctSave(){try{localStorage.setItem(CT_KEY,JSON.stringify(S.ct));}catch(e){}}
function isOutline(p){return !!(p&&p.data&&p.data.outline);}
const newCuid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function cuidOf(it){if(!it.data.cuid)it.data.cuid=newCuid();return it.data.cuid;}
/* un tracé compte s'il est visible et que son calque n'est ni masqué ni verrouillé */
function ctUsable(p){if(!p||!p.parent||!p.visible||!p.layer||!p.layer.visible||p.layer.locked)return false;if(typeof roleUp==='function'&&roleOf(p.layer)==='dessin'){const r=roleUp(p)||'couleur';if(!roleVisible(r)||roleLocked(r))return false;}return true;}
function ctLeaves(it){return leafPaths(it).filter(p=>(p instanceof P.Path||p instanceof P.CompoundPath)&&!isOutline(p)&&p.name!=='Remplissage'&&ctUsable(p));}
/* forme d'un trait : décalage de chaque côté, avec angles et extrémités choisis */
function strokeOutline(path,w,cap,join){
  const hw=w/2,paths=path instanceof P.CompoundPath?path.children:[path];let acc=null;
  const add=s=>{if(!s)return;acc=acc?acc.unite(s,{insert:false}):s;};
  for(const pt of paths){
    if(!pt.curves.length)continue;
    const left=[],right=[],step=Math.max(0.08,Math.min(0.6,w*0.25));
    pt.curves.forEach(c=>{const L=c.length,n=Math.max(1,Math.ceil(L/step));for(let i=0;i<=n;i++){const t=c.getTimeAt(Math.min(L,i*L/n))||0;const q=c.getPointAtTime(t),nm=c.getNormalAtTime(t);if(!q||!nm||!isFinite(nm.x))continue;left.push(q.add(nm.multiply(hw)));right.push(q.subtract(nm.multiply(hw)));}});
    if(left.length<2)continue;
    let shape;
    if(pt.closed){const a=new P.Path({segments:left,closed:true,insert:false}),b=new P.Path({segments:right,closed:true,insert:false});
      try{shape=a.area*b.area<0?a.unite(b,{insert:false}):(Math.abs(a.area)>Math.abs(b.area)?a.subtract(b,{insert:false}):b.subtract(a,{insert:false}));}catch(e){shape=a;}}
    else shape=new P.Path({segments:left.concat(right.slice().reverse()),closed:true,insert:false});
    try{shape=shape.unite(new P.Path({insert:false}),{insert:false});}catch(e){}
    add(shape);
    // angles (entre deux courbes)
    const segs=pt.segments,ns=segs.length;
    for(let i=0;i<ns;i++){
      const cin=pt.closed?pt.curves[(i-1+pt.curves.length)%pt.curves.length]:pt.curves[i-1],cout=pt.curves[i];if(!cin||!cout)continue;
      const v=segs[i].point,ti=cin.getTangentAtTime(1),to=cout.getTangentAtTime(0);if(!ti||!to)continue;
      const cr=ti.x*to.y-ti.y*to.x,dot=ti.x*to.x+ti.y*to.y;if(Math.abs(cr)<0.02&&dot>0)continue;
      const s=cr>0?-1:1,ni=new P.Point(-ti.y,ti.x).multiply(hw*s),no=new P.Point(-to.y,to.x).multiply(hw*s);
      if(join==='round')add(new P.Path.Circle({center:v,radius:hw,insert:false}));
      else{let tip=null;if(join==='miter'){const bis=ni.add(no);const cosH=Math.sqrt(Math.max(0,(1+dot)/2));if(bis.length>1e-9&&cosH>0.25)tip=v.add(bis.normalize(hw/cosH));}
        add(new P.Path({segments:tip?[v,v.add(ni),tip,v.add(no)]:[v,v.add(ni),v.add(no)],closed:true,insert:false}));}
    }
    // extrémités
    if(!pt.closed){const ends=[[segs[0].point,pt.curves[0].getTangentAtTime(0).multiply(-1)],[segs[ns-1].point,pt.curves[pt.curves.length-1].getTangentAtTime(1)]];
      ends.forEach(([v,tg])=>{if(!tg)return;if(cap==='round')add(new P.Path.Circle({center:v,radius:hw,insert:false}));
        else if(cap==='square'){const nn=new P.Point(-tg.y,tg.x).multiply(hw),f=tg.multiply(hw);add(new P.Path({segments:[v.add(nn),v.add(nn).add(f),v.subtract(nn).add(f),v.subtract(nn)],closed:true,insert:false}));}});}
  }
  return acc;
}
/* intérieur rempli d'un tracé fermé (pour les positions intérieur / extérieur) */
function ctInterior(p){if(p instanceof P.CompoundPath||p.closed){const c=p.clone({insert:false});return c;}return null;}
function ctBand(p,o){
  const w=Math.max(0.01,+o.w||0);let band;
  if(o.pos==='center'||!(p instanceof P.CompoundPath||p.closed))band=strokeOutline(p,w,o.cap,o.join);
  else{const big=strokeOutline(p,2*w,o.cap,o.join),inn=ctInterior(p);if(!big)return null;try{band=o.pos==='inside'?big.intersect(inn,{insert:false}):big.subtract(inn,{insert:false});}catch(e){band=big;}}
  return band;
}
