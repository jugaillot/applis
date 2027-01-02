'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : selDrag, selUp, rectHits, dirPath, dirPartialSegs, dirHandlesOn, isSelItem, selFirstHit, dirDown, curveHit, curveDown, curveDrag… */
function selDrag(e){
  if(!drag)return;
  if(drag.mode==='move'){if(!drag.b0){drag.b0=selBounds();drag.off=new P.Point(0,0);}let o=e.point.subtract(drag.start);if(window.RULES)o=o.add(RULES.snapMove(drag.b0,o));const d=o.subtract(drag.off);sel.forEach(s=>moveIt(s,d));drag.off=o;drag.moved=true;drawUI();syncPanel();return;}
  if(drag.mode==='marquee'){drawMarquee(drag.start,e.point);return;}
  if(drag.mode==='scale'){
    const b=drag.b,h=drag.h;
    const anchor={tl:b.bottomRight,tc:b.bottomCenter,tr:b.bottomLeft,rc:b.leftCenter,br:b.topLeft,bc:b.topCenter,bl:b.topRight,lc:b.rightCenter}[h];
    const txtAll=AtelierTextFrame.scaling(drag.items||sel,e.modifiers.alt);
    const from=(e.modifiers.alt&&!txtAll)?b.center:anchor;
    const start={tl:b.topLeft,tc:b.topCenter,tr:b.topRight,rc:b.rightCenter,br:b.bottomRight,bc:b.bottomCenter,bl:b.bottomLeft,lc:b.leftCenter}[h];
    let sx=1,sy=1;
    const dx0=start.x-from.x,dy0=start.y-from.y;
    const to=window.RULES?RULES.snapPoint(e.point,h!=='tc'&&h!=='bc',h!=='lc'&&h!=='rc'):e.point;
    if(h!=='tc'&&h!=='bc'&&Math.abs(dx0)>1e-6)sx=(to.x-from.x)/dx0;
    if(h!=='lc'&&h!=='rc'&&Math.abs(dy0)>1e-6)sy=(to.y-from.y)/dy0;
    const corner=['tl','tr','bl','br'].includes(h);
    if(!e.modifiers.shift||(txtAll&&e.modifiers.alt)){
      if(corner){const s=Math.abs(sx)>Math.abs(sy)?sx:sy;sx=Math.sign(sx||1)*Math.abs(s);sy=Math.sign(sy||1)*Math.abs(s);}
      else if(h==='tc'||h==='bc')sx=Math.abs(sy);else sy=Math.abs(sx);
    }
    if(Math.abs(sx)<0.001)sx=0.001*Math.sign(sx||1);if(Math.abs(sy)<0.001)sy=0.001*Math.sign(sy||1);
    const fx=sx/drag.psx,fy=sy/drag.psy;drag.psx=sx;drag.psy=sy;
    if(drag.pfrom&&!drag.pfrom.equals(from)){/* bascule Alt : on repart proprement */}
    drag.pfrom=from;
    if(txtAll&&!e.modifiers.alt){/* sans Alt : seul le cadre change de largeur, le texte se remet à la ligne en direct */
      let wx=(h==='tc'||h==='bc'||Math.abs(dx0)<1e-6)?1:(to.x-from.x)/dx0;wx=Math.max(0.02,Math.abs(wx));
      const f=wx/(drag.pwx||1);drag.pwx=wx;
      (drag.items||sel).forEach(s=>{xf(s,new P.Matrix().scale(f,1,from));AtelierTextFrame.render(s);});
    }else (drag.items||sel).forEach(s=>xf(s,new P.Matrix().scale(fx,fy,from)));
    drag.moved=true;drawUI();syncPanel();return;
  }
  if(drag.mode==='rot'){
    const c=drag.center;
    let a=e.point.subtract(c).angle-drag.start.subtract(c).angle;
    if(e.modifiers.shift)a=Math.round(a/15)*15;
    const da=a-drag.pa;drag.pa=a;
    (drag.items||sel).forEach(s=>xf(s,new P.Matrix().rotate(da,c)));
    drag.moved=true;drawUI();syncPanel();
  }
}
function selUp(e){
  if(!drag)return;
  if(drag.mode==='marquee'){
    const r=new P.Rectangle(drag.start,e.point);endMarquee();
    if(r.width>px(2)||r.height>px(2)){const found=allTop().filter(it=>AtelierTextFrame.groupOf(it)===it?r.intersects(AtelierTextFrame.box(it)):r.intersects(it.bounds)&&(r.contains(it.bounds)||it.intersects&&rectHits(it,r)));setSel(drag.add?Array.from(new Set(sel.concat(found))):found);}
  }else if(drag.moved||drag.mode==='scale'||drag.mode==='rot'){
    // applique la transformation aux tracés (pas de matrice résiduelle)
    commit();
  }else if(e.modifiers.alt){commit();}
  drag=null;
}
function rectHits(it,r){
  if(r.contains(it.bounds))return true;
  const box=new P.Path.Rectangle({rectangle:r,insert:false});
  const leafs=leafPaths(it);
  for(const p of leafs){if(p.intersects&&p.intersects(box))return true;if(p.contains&&p.contains(r.center))return true;if(r.contains(p.bounds))return true;}
  return false;
}

/* --- sélection directe --- */
let dirPath=null;
/* flèche blanche : poignées (taille / rotation) autour des éléments pris entiers, quand aucun point n'est pris */
/* points pris à la flèche blanche sur une partie seulement d'un tracé (sinon null) */
function dirPartialSegs(){const segs=selectedSegs();if(!segs.length)return null;const ps=new Set(segs.map(x=>x.path));for(const p of ps){if(p.segments.some(x=>!x.selected))return segs;}return null;}
function dirHandlesOn(){if(S.tool!=='direct')return false;if(drag&&drag.items)return true;return !drag&&movableSelection().length>0&&!dirPartialSegs();}
/* flèche blanche : un point, une poignée ou un trait d'une forme DÉJÀ sélectionnée est prioritaire sur une autre forme proche (même au-dessus) */
function isSelItem(it){return !!(it&&(it.selected||(it.children&&it.children.some(k=>k.selected))));}
function selFirstHit(pt,tol){
  return P.project.hitTest(pt,{segments:true,handles:true,stroke:true,tolerance:tol,match:h=>selectable(h.item)&&(h.item instanceof P.Path||h.item instanceof P.CompoundPath)&&isSelItem(h.item)})||null;
}
/* forme composée (dessin vectorisé…) : avant de déplacer un de ses contours, on règle le sens de chaque contour (extérieur / trou) puis on passe en remplissage « nonzero » :
   l'aspect ne change pas, mais deux contours que l'on superpose se fondent au lieu de se creuser (zone d'exclusion) */
function cpNormalize(cp){
  try{
    if(!(cp instanceof P.CompoundPath)||cp.fillRule!=='evenodd'||!cp.fillColor)return;
    const ch=cp.children.filter(c=>c.closed&&c.segments.length>2);if(ch.length<2)return;
    for(let i=0;i<ch.length;i++)for(let j=i+1;j<ch.length;j++)if(ch[i].getIntersections(ch[j]).length)return;
    const depth=ch.map(c=>{const pt=c.getPointAt(c.length/2);return ch.filter(o=>o!==c&&o.contains(pt)).length;});
    ch.forEach((c,i)=>{c.clockwise=depth[i]%2===0;});
    cp.fillRule='nonzero';
  }catch(err){}
}
function dirDown(e,dbl){
  if(dirHandlesOn()&&handles.length){const h=handleAt(e.point);if(h){const T=movableSelection(),b=selBounds();drag={mode:h==='rot'?'rot':'scale',h,b,start:e.point,center:b.center,psx:1,psy:1,pa:0,items:T};return;}}
  const r=selFirstHit(e.point,px(6))||P.project.hitTest(e.point,{segments:true,handles:true,fill:true,stroke:true,tolerance:px(6),match:h=>selectable(h.item)&&(h.item instanceof P.Path||h.item instanceof P.CompoundPath)});
  if(r&&r.item instanceof P.CompoundPath)cpNormalize(r.item);else if(r&&r.item&&r.item.parent instanceof P.CompoundPath)cpNormalize(r.item.parent);
  // forme composée (remplissage, dessin vectorisé) : on prend le contour qui entoure le clic
  if(r&&r.item instanceof P.CompoundPath){const cp=r.item;let c=r.location&&r.location.path;
    if(!c){const inn=cp.children.filter(k=>k.contains(e.point)).sort((a,b)=>Math.abs(a.area)-Math.abs(b.area));c=inn[0]||cp.children.slice().sort((a,b)=>a.getNearestPoint(e.point).getDistance(e.point)-b.getNearestPoint(e.point).getDistance(e.point))[0];}
    if(c){r.item=c;if(r.segment&&r.segment.path!==c)r.type='fill';}}
  if(r&&(r.type==='segment'||r.type==='handle-in'||r.type==='handle-out')&&r.item.selected){
    const seg=r.segment;
    if(dbl&&r.type==='segment'){
      if(seg.handleIn.isZero()&&seg.handleOut.isZero())seg.smooth({type:'catmull-rom'});else{seg.handleIn=null;seg.handleOut=null;}
      commit();return;
    }
    if(r.type==='segment'){
      if(!seg.selected){if(!e.modifiers.shift)P.project.selectedItems.forEach(it=>{if(it instanceof P.Path)it.segments.forEach(s=>s.selected=false);});seg.selected=true;}
      else if(e.modifiers.shift){seg.selected=false;return;}
      drag={mode:'pts',last:e.point,moved:false};
    }else drag={mode:'handle',seg,which:r.type==='handle-in'?'handleIn':'handleOut',moved:false};
    return;
  }
  if(r){
    const p=r.item;
    if(!e.modifiers.shift)clearDirect();
    p.selected=true;followLayer([p]);syncPanel();drawUI();
    if(e.modifiers.alt){const items=movableSelection();const copies=items.map(it=>{const c=it.clone();c.insertAbove(it);return c;});items.forEach(it=>{it.selected=false;if(it.children)it.children.forEach(k=>{k.selected=false;});});copies.forEach(c=>{c.selected=true;});drag={mode:'pathmove',last:e.point,moved:false,copied:true};return;}
    if(r.type==='stroke'&&dbl&&r.location){p.divideAt(r.location);commit();}
    drag={mode:'pathmove',last:e.point,moved:false,path:p};
    return;
  }
  if(!e.modifiers.shift)clearDirect();
  drag={mode:'marquee',start:e.point};
}
/* outil Courber : transformer un point anguleux en point courbe (et inversement), tirer ses poignées, courber un segment */
function curveHit(pt){const r=P.project.hitTest(pt,{segments:true,curves:true,stroke:true,tolerance:px(7),match:h=>selectable(h.item)&&(h.item instanceof P.Path||h.item instanceof P.CompoundPath)&&isSelItem(h.item)})||P.project.hitTest(pt,{segments:true,curves:true,stroke:true,fill:true,tolerance:px(7),match:h=>selectable(h.item)&&(h.item instanceof P.Path||h.item instanceof P.CompoundPath)});
  if(r&&r.item instanceof P.CompoundPath){const c=(r.location&&r.location.path)||(r.segment&&r.segment.path);if(c)r.item=c;}return r;}
function curveDown(e){
  const r=curveHit(e.point);if(!r){clearDirect();drawUI();drag=null;return;}
  const p=r.item;if(!p.selected){clearDirect();p.selected=true;p.segments.forEach(s=>s.selected=false);followLayer([p]);syncPanel();}
  if(r.type==='segment'){const s=r.segment;drag={mode:'cpt',seg:s,start:e.point,hi:s.handleIn.clone(),ho:s.handleOut.clone(),moved:false};return;}
  if((r.type==='stroke'||r.type==='curve')&&r.location&&r.location.curve){const c=r.location.curve,t=r.location.time;
    drag={mode:'cseg',curve:c,t:Math.min(0.9,Math.max(0.1,t)),start:e.point,h1:c.segment1.handleOut.clone(),h2:c.segment2.handleIn.clone(),moved:false};return;}
  drag=null;drawUI();
}
function curveDrag(e){
  if(!drag)return;const d=e.point.subtract(drag.start);if(!drag.moved&&d.length<px(3))return;drag.moved=true;
  if(drag.mode==='cpt'){const s=drag.seg,v=e.point.subtract(s.point);// on tire la poignée de sortie, l'autre suit en face (Alt : seulement celle-ci)
    s.handleOut=v;if(!e.modifiers.alt)s.handleIn=v.multiply(-1);}
  else if(drag.mode==='cseg'){const t=drag.t,k=3*t*(1-t),D=d.divide(k);// le point saisi suit la souris, les extrémités ne bougent pas
    drag.curve.segment1.handleOut=drag.h1.add(D);drag.curve.segment2.handleIn=drag.h2.add(D);}
  drawUI();
}
function curveUp(e){
  if(!drag)return;const g=drag;drag=null;
  if(g.mode==='cpt'&&!g.moved){const s=g.seg;if(s.handleIn.isZero()&&s.handleOut.isZero())s.smooth({type:'catmull-rom'});else{s.handleIn=null;s.handleOut=null;}commit();return;}
  if(g.moved)commit();
}
function selectedSegs(){const out=[];P.project.getItems({class:P.Path,match:p=>p.selected&&selectable(p)}).forEach(p=>p.segments.forEach(s=>{if(s.selected)out.push(s);}));return out;}
function dirDrag(e){
  if(!drag)return;
  if(drag.mode==='pts'){const d=e.point.subtract(drag.last);selectedSegs().forEach(s=>s.point=s.point.add(d));drag.last=e.point;drag.moved=true;return;}
  if(drag.mode==='handle'){
    const s=drag.seg,pt=e.point.subtract(s.point);
    s[drag.which]=pt;
    if(!e.modifiers.alt){const other=drag.which==='handleIn'?'handleOut':'handleIn';const len=s[other].length;if(len>0)s[other]=pt.normalize(-len);}
    drag.moved=true;return;
  }
  if(drag.mode==='pathmove'){const d=e.point.subtract(drag.last);[...new Set(P.project.getItems({class:P.Path,match:p=>p.selected&&selectable(p)}).map(p=>drag.copied&&p.parent instanceof P.CompoundPath?p.parent:p))].forEach(p=>p.position=p.position.add(d));drag.last=e.point;drag.moved=true;return;}
  if(drag.mode==='marquee'){drawMarquee(drag.start,e.point);}
}
function dirUp(e){
  if(!drag)return;
  if(drag.mode==='marquee'){
    const r=new P.Rectangle(drag.start,e.point);endMarquee();
    if(r.width>px(2)||r.height>px(2)){
      P.project.getItems({class:P.Path,match:p=>selectable(p)&&p.bounds.intersects(r)}).forEach(p=>{let any=false;p.segments.forEach(s=>{if(r.contains(s.point)){any=true;}});if(any){p.selected=true;p.segments.forEach(s=>s.selected=r.contains(s.point));}});
    }
    syncPanel();drawUI();
  }else if(drag.moved)commit();
  drag=null;
}
function deleteSegs(){
  const segs=selectedSegs();if(!segs.length)return false;
  const paths=new Set(segs.map(s=>s.path));
  segs.forEach(s=>s.remove());
  paths.forEach(p=>{if(p.segments.length<2){const par=p.parent;p.remove();if(par instanceof P.CompoundPath&&!par.children.length)par.remove();}});
  commit();return true;
}

/* --- plume --- */
/* plume sur un tracé sélectionné : clic sur la ligne = ajoute un point, clic sur un point = le supprime */
function penEditPts(e){
  if(penPath||e.modifiers.shift)return false;const tol=px(7);let best=null;
  sel.filter(it=>it&&it.parent).forEach(it=>leafPaths(it).forEach(p=>{if(!(p instanceof P.Path))return;const loc=p.getNearestLocation(e.point);if(!loc)return;const d=loc.point.getDistance(e.point);if(d<=tol&&(!best||d<best.d))best={p,loc,d};}));
  if(!best)return false;const {p,loc}=best;
  const seg=p.segments.find(s=>s.point.getDistance(e.point)<=tol);
  if(seg){if(p.segments.length<=2)return true;seg.remove();commit();return true;}
  p.divideAt(loc);penFlash={pt:loc.point.clone(),t:Date.now()};commit();drawPts();return true;
}
function penDown(e){
  if(penEditPts(e))return;
  ensureLayer(true);
  if(penPath&&penPath.segments.length>1&&e.point.getDistance(penPath.firstSegment.point)<px(7)){penPath.closed=true;finishPen();return;}
  if(!penPath){penPath=new P.Path(newPathStyle());if(!S.fill&&!S.stroke){penPath.strokeColor='#000';penPath.strokeWidth=S.strokeW||0.5;}if(S.fill&&!S.stroke){penPath.strokeColor=new P.Color(S.fill);penPath.strokeWidth=S.strokeW||0.5;penPath.data.penFill=S.fill;penPath.fillColor=null;}}
  penPath.add(e.point);penDrag=penPath.lastSegment;drawUI();
}
function penDragFn(e){if(!penDrag)return;const d=e.point.subtract(penDrag.point);penDrag.handleOut=d;penDrag.handleIn=d.multiply(-1);}
function penUp(){penDrag=null;}
function finishPen(){
  if(penPreview){penPreview.remove();penPreview=null;}
  if(!penPath)return;
  const p=penPath;penPath=null;penDrag=null;
  if(p.segments.length<2){p.remove();drawUI();return;}
  // un tracé fermé à la plume reste un trait (pour en faire une zone : le pot de peinture)
  delete p.data.penFill;
  sel=[p];commit();
}

/* ---------- pipette ---------- */
function styleOf(it){const l=leafPaths(it)[0]||it;return{fill:colorHex(l.fillColor),stroke:colorHex(l.strokeColor),strokeW:l.strokeWidth,cap:l.strokeCap,join:l.strokeJoin,opacity:l.opacity};}
function eyedropDown(e){
  const src=hitLeaf(e.point);if(!src){$('#hint').textContent='Rien sous la pipette.';return;}
  const st=styleOf(src);
  S.fill=st.fill;S.stroke=st.stroke;if(st.strokeW!=null)S.strokeW=f1(st.strokeW*100)/100;if(st.cap)S.cap=st.cap;
  const targets=sel.filter(s=>s!==src&&s.parent);
  if(targets.length){
    targets.forEach(t=>leafPaths(t).forEach(p=>{p.fillColor=st.fill?new P.Color(st.fill):null;p.strokeColor=st.stroke?new P.Color(st.stroke):null;p.strokeWidth=st.strokeW||0;if(st.cap)p.strokeCap=st.cap;if(st.join)p.strokeJoin=st.join;p.opacity=st.opacity??1;}));
    commit();
  }
  syncChips();
}

/* ---------- pot de peinture ---------- */
let bucketWorker=null,bucketId=0;
function isClosedFill(it){if(!it)return false;if(it instanceof P.CompoundPath)return true;return it instanceof P.Path&&it.closed;}
