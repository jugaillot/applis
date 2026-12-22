'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : erPath,erPreview, erHov, erHover, erDown, erShow, erDrag, erUp, PF */
let erPath=null,erPreview=null;
/* cercle de la gomme et du pinceau qui suit la souris avant de gommer (diamètre réglé dans la barre du haut) */
var erHov=null;
function erHover(pt){
  if(erHov){erHov.remove();erHov=null;}
  if(!pt||(S.tool!=='eraser'&&S.tool!=='brush')||erPath||pencilPath)return;
  uiLayer.activate();const d=Math.max(0.2,+(S.tool==='brush'?S.opt.brush:S.opt.eraser)||5);
  erHov=new P.Path.Circle({center:pt,radius:d/2,strokeColor:new P.Color(1,0.18,0.6,0.9),strokeWidth:px(1.2),fillColor:new P.Color(1,0.18,0.6,0.12)});
  if(activeLayer)activeLayer.activate();
}
cv.addEventListener('pointerleave',()=>erHover(null));
function erDown(e){erHover(null);erPath=new P.Path({insert:false,segments:[e.point]});erShow(e.point);}
function erShow(pt){if(erPreview)erPreview.remove();uiLayer.activate();const d=Math.max(0.2,+S.opt.eraser||5);
  erPreview=erPath&&erPath.segments.length>1?new P.Path({segments:erPath.segments.map(s=>s.point),strokeColor:new P.Color(1,0.18,0.6,0.35),strokeWidth:d,strokeCap:'round',strokeJoin:'round'}):new P.Path.Circle({center:pt,radius:d/2,fillColor:new P.Color(1,0.18,0.6,0.35)});
  if(activeLayer)activeLayer.activate();}
function erDrag(e){if(!erPath)return;if(erPath.lastSegment.point.getDistance(e.point)<px(1.5))return;erPath.add(e.point);erShow(e.point);}
function erUp(){
  if(!erPath)return;if(erPreview){erPreview.remove();erPreview=null;}
  const d=Math.max(0.2,+S.opt.eraser||5);let E;
  if(erPath.segments.length<2||erPath.length<d*0.05)E=new P.Path.Circle({center:erPath.firstSegment.point,radius:d/2,insert:false});
  else{erPath.simplify(Math.max(0.05,d*0.05));erPath.strokeColor=new P.Color('#000');erPath.strokeWidth=d;erPath.strokeCap='round';erPath.strokeJoin='round';E=strokeToShape(erPath);if(E&&E.parent)E.remove();}
  erPath=null;if(!E)return;
  const eb=E.bounds;
  // ce que la gomme peut toucher
  const pool=sel.length?sel:allTop();
  const leaves=[];pool.forEach(it=>leafPaths(it).forEach(p=>{if(!(p instanceof P.Path||p instanceof P.CompoundPath))return;if(typeof isOutline==='function'&&isOutline(p))return;if(p.data&&p.data.sys)return;if(!selectable(p))return;if(p.strokeBounds.intersects(eb))leaves.push(p);}));
  if(!leaves.length)return;
  const keepData=(src,dst)=>{dst.name=src.name;dst.data=JSON.parse(JSON.stringify(src.data||{}));};
  const par=new Set(),repl=new Map();let changed=0;
  leaves.forEach(p=>{
    const filled=p.fillColor&&(p instanceof P.CompoundPath||p.closed);
    if(filled){
      let r;try{r=p.subtract(E,{insert:false});}catch(err){return;}
      if(Math.abs(Math.abs(r.area||0)-Math.abs(p.area||0))<1e-6){return;}
      par.add(p.parent);changed++;
      if(!r||!(r.children?r.children.length:r.segments.length)||Math.abs(r.area||0)<1e-4){repl.set(p,null);p.remove();return;}
      r.style=p.style;keepData(p,r);r.insertAbove(p);repl.set(p,r);p.remove();
    }else if(p instanceof P.Path&&p.strokeColor){
      // trait sans fond : on le coupe là où passe la gomme
      const xs=p.getIntersections(E);const inside=E.contains(p.getPointAt(0))||E.contains(p.getPointAt(p.length));
      if(!xs.length&&!inside&&!E.contains(p.getPointAt(p.length/2)))return;
      par.add(p.parent);changed++;
      const offs=[...new Set(xs.map(l=>l.offset))].sort((a,b)=>b-a);
      const pieces=[];let rest=p;
      offs.forEach(o=>{if(o<=1e-6||o>=rest.length-1e-6)return;try{const part=rest.splitAt(o);if(part)pieces.push(part);}catch(err){}});
      pieces.push(rest);
      pieces.forEach(q=>{if(!q.parent)return;if(q.length<1e-3||E.contains(q.getPointAt(q.length/2)))q.remove();});
    }
  });
  if(!changed)return;
  cleanEmpty(par);
  setSel(sel.map(s=>repl.has(s)?repl.get(s):s).filter(s=>s&&s.parent));
  commit();
}

/* ---------- commandes ---------- */
/* les outils du panneau agissent sur ce qui est pris : l'objet, ou seulement les éléments pris à la flèche blanche / au lasso */
/* ---------- formes : réunion, soustraction, intersection, exclusion, division (comme le Pathfinder) ----------
   Chaque objet garde ses parties (dans un dessin vectorisé : le blanc et les traits) ; la découpe s'applique à toutes. */
const PF={
  leaves(it){if(!it)return[];if(it instanceof P.CompoundPath||it instanceof P.Path)return[it];return it.children?it.children.flatMap(c=>PF.leaves(c)):[];},
  role(p){if(typeof roleUp==='function'){const r=roleUp(p);if(r)return r;}const f=p.fillColor?colorHex(p.fillColor):null;return f==='#ffffff'?'blanc':'couleur';},
  // copie de la forme dans l'espace de la page
  glob(p){const c=p.clone({insert:false,deep:true});if(p.parent&&p.parent.globalMatrix)c.transform(p.parent.globalMatrix);return c;},
  filled(p){return p instanceof P.CompoundPath||!!p.closed;},
  ok(r){if(!r)return false;try{if(r instanceof P.CompoundPath&&!r.children.length)return false;return PF.filled(r)?Math.abs(r.area)>1e-4:r.length>1e-3;}catch(e){return false;}},
  style(dst,src,role){['fillColor','strokeColor','strokeWidth','strokeCap','strokeJoin','dashArray','opacity','blendMode'].forEach(k=>{try{if(src[k]!=null)dst[k]=src[k];}catch(e){}});
    dst.data=Object.assign({},dst.data||{});if(role&&typeof roleUp==='function')dst.data.role=role;return dst;},
  sil(o){let u=null;o.leaves.forEach(p=>{if(!PF.filled(p))return;const g=PF.glob(p);if(!g.strokeColor&&!g.fillColor)return;u=u?u.unite(g,{insert:false}):g;});return u;},
  unite(list){let u=null;list.forEach(s=>{if(s)u=u?u.unite(s,{insert:false}):s;});return u;},
  // une partie découpée par un masque (intersect / subtract)
  cut(p,mask,op){const g=PF.glob(p);if(!mask)return op==='subtract'?g:null;let r;try{r=g[op](mask,{insert:false});}catch(e){return null;}if(!PF.ok(r))return null;return PF.style(r,p,PF.role(p));},
  order(it){const L=it.layer;return [P.project.layers.indexOf(L),it.index];},
  build(name,parts){parts=parts.filter(Boolean);if(!parts.length)return null;let it;
    if(parts.length===1)it=parts[0];else{it=new P.Group({insert:false});parts.forEach(p=>it.addChild(p));}
    it.name=name||'Forme';return it;}
};
