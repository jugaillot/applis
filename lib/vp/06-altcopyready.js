'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : altCopyReady, altCur, penPreview */
tool.onMouseDrag=function(e){
  if(S.tool==='text')return AtelierTextFrame.dragMove(e);
  if(drag&&drag.rotTool)return selDrag(e);
  if(drag&&drag.mode==='pan'){const z=view.zoom,[cx,cy]=evXY(e.event);if(!isFinite(cx)||!isFinite(cy))return;view.center=drag.c.subtract(new P.Point(cx-drag.start,cy-drag.sy).divide(z));afterView();return;}
  if(S.tool==='select'||(S.tool==='lasso'&&drag&&['move','scale','rot'].includes(drag.mode)))return selDrag(e);
  if(S.tool==='lasso'&&drag&&(drag.mode==='pts'||drag.mode==='handle'))return dirDrag(e);
  if(S.tool==='lasso')return lassoDrag(e);
  if(S.tool==='direct'&&drag&&drag.items)return selDrag(e);
  if(S.tool==='direct')return dirDrag(e);
  if(S.tool==='curve')return curveDrag(e);
  if(S.tool==='pen')return penDragFn(e);
  if((S.tool==='pencil'||S.tool==='blob'||S.tool==='brush')&&pencilPath){if(S.tool==='brush')erHover(null);pencilPath.add(e.point);return;}
  if(S.tool==='eraser')return erDrag(e);
  if(S.tool==='bucket'&&BK.limDraw){if(BK.limDraw.lastSegment.point.getDistance(e.point)>px(2))BK.limDraw.add(e.point);return;}
  if(drag&&drag.mode==='shape'){
    if(shapePath)shapePath.remove();
    let a=drag.from,b=e.point;if(window.RULES){a=RULES.snapPoint(a);b=RULES.snapPoint(b);}let d=b.subtract(a);
    if(e.modifiers.shift){const m=Math.max(Math.abs(d.x),Math.abs(d.y));d=new P.Point(Math.sign(d.x||1)*m,Math.sign(d.y||1)*m);b=a.add(d);}
    if(e.modifiers.alt)a=a.subtract(d);
    const r=new P.Rectangle(a,b);
    ensureLayer(true);
    const kind=S.opt.shape||'rect';
    shapePath=kind==='ellipse'?new P.Path.Ellipse(Object.assign({rectangle:r},newPathStyle())):kind==='round'?new P.Path.Rectangle(Object.assign({rectangle:r,radius:Math.min(Math.max(0,+S.opt.radius||0),r.width/2,r.height/2)},newPathStyle())):new P.Path.Rectangle(Object.assign({rectangle:r},newPathStyle()));
    if(!S.fill&&!S.stroke){shapePath.strokeColor='#000';shapePath.strokeWidth=S.strokeW||0.5;}
  }
};
tool.onMouseUp=function(e){
  if(S.tool==='text')return AtelierTextFrame.up(e);
  if(drag&&drag.rotTool){if(rotClick(e)){cv.style.cursor=ROT_CUR;return;}if(!drag.items.length){drag=null;return;}const T=drag.items;selUp(e);if(S.tool==='direct')T.forEach(i=>{if(i.parent)i.selected=true;});drawUI();syncPanel();cv.style.cursor=ROT_CUR;return;}
  if(drag&&drag.mode==='pan'){drag=null;cv.style.cursor=toolCursor();return;}
  if(S.tool==='select'||(S.tool==='lasso'&&drag&&['move','scale','rot'].includes(drag.mode)))return selUp(e);
  if(S.tool==='lasso'&&drag&&(drag.mode==='pts'||drag.mode==='handle')){const r=dirUp(e);drawUI();return r;}
  if(S.tool==='lasso')return lassoUp(e);
  if(S.tool==='direct'&&drag&&drag.items){const T=drag.items;selUp(e);T.forEach(i=>{if(i.parent)i.selected=true;});drawUI();return;}
  if(S.tool==='direct'){const r=dirUp(e);drawUI();return r;}
  if(S.tool==='curve'){curveUp(e);drawUI();return;}
  if(S.tool==='pen')return penUp(e);
  if(S.tool==='bucket'&&BK.limDraw){const d=BK.limDraw;BK.limDraw=null;BK.drawLimit=false;d.remove();if(d.segments.length<3||d.bounds.width<px(5)){renderToolBar(S.tool);return;}const lim=new P.Path({segments:d.segments.map(s=>s.point),closed:true,insert:false});lim.simplify(px(1));bkSetLimit(lim);return;}
  if(S.tool==='bucket'&&bkTap){const t=bkTap;bkTap=null;if(!pinch&&Date.now()-t.t<900&&t.p.getDistance(e.point)<px(12))bucketDown(t.e);return;}
  if(S.tool==='eraser')return erUp(e);
  if(S.tool==='brush'&&pencilPath){
    // pinceau : le trait devient une forme pleine, sans contour, de l'épaisseur choisie
    const p=pencilPath;pencilPath=null;
    if(S.opt.smooth>0&&p.segments.length>2)p.simplify(px(S.opt.smooth)*0.6);
    const o=AtelierBrush.outline(P,p,S.opt.brush);
    if(!o){p.remove();return;}
    o.fillColor=p.strokeColor;o.strokeColor=null;o.data=p.data;o.insertAbove(p);p.remove();
    o.name='Pinceau';sel=[o];commit();return;
  }
  if(S.tool==='blob'&&pencilPath){
    // forme libre : la zone dessinée est fermée et remplie, sans contour
    const p=pencilPath;pencilPath=null;p.opacity=1;
    if(p.segments.length<3){p.remove();return;}
    p.closed=true;if(S.opt.smooth>0)p.simplify(px(S.opt.smooth));
    let it=p;try{const r=p.unite(new P.Path({insert:false}),{insert:false});if(r&&Math.abs(r.area)>1e-6){r.fillColor=p.fillColor;r.strokeColor=null;r.data=p.data;r.insertAbove(p);p.remove();it=r;}}catch(err){}
    if(Math.abs(it.area||0)<px(2)*px(2)){it.remove();return;}
    it.name='Forme libre';sel=[it];commit();return;
  }
  if(S.tool==='pencil'&&pencilPath){
    if(pencilPath.segments.length<2){pencilPath.remove();pencilPath=null;return;}
    // revenu au point de départ : le trait se ferme (il reste un trait)
    if(pencilPath.segments.length>3&&pencilPath.firstSegment.point.getDistance(pencilPath.lastSegment.point)<px(10)){pencilPath.lastSegment.remove();pencilPath.closed=true;}
    if(S.opt.smooth>0)pencilPath.simplify(px(S.opt.smooth));
    const it=pencilPath;pencilPath=null;sel=[it];commit();return;
  }
  if(drag&&drag.mode==='shape'){drag=null;if(shapePath&&shapePath.bounds.width>px(2)){const it=shapePath;shapePath=null;sel=[it];commit();}else if(shapePath){shapePath.remove();shapePath=null;}}
};
function altCopyReady(){return ['select','direct','lasso'].includes(S.tool)&&(sel.length>0||P.project.selectedItems.length>0);}
let altCur=null;
document.addEventListener('keydown',e=>{if(e.key==='Alt'&&altCopyReady()&&!/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName||'')){e.preventDefault();if(altCur==null)altCur=cv.style.cursor;cv.style.cursor='copy';}});
document.addEventListener('keyup',e=>{if(e.key==='Alt'&&altCur!=null){cv.style.cursor=altCur;altCur=null;}});
addEventListener('blur',()=>{if(altCur!=null){cv.style.cursor=altCur;altCur=null;}});
tool.onMouseMove=function(e){
  if((S.tool==='eraser'||S.tool==='brush')&&cv.matches(':hover'))erHover(e.point);
  if(S.rotMode){if(!drag)cv.style.cursor=ROT_CUR;return;}
  if(e.modifiers.alt&&altCopyReady()){cv.style.cursor='copy';return;}
  if((S.tool==='select'||S.tool==='lasso'||S.tool==='direct')&&handles.length){const h=handleAt(e.point);cv.style.cursor=h?(h==='rot'?ROT_CUR:({tl:'nwse-resize',br:'nwse-resize',tr:'nesw-resize',bl:'nesw-resize',tc:'ns-resize',bc:'ns-resize',lc:'ew-resize',rc:'ew-resize'})[h]):(S.tool==='lasso'?'crosshair':'default');}
  if(S.tool==='pen'&&penPath&&penPath.segments.length&&!penDrag){
    if(penPreview)penPreview.remove();
    uiLayer.activate();penPreview=new P.Path({segments:[penPath.lastSegment.clone(),new P.Segment(e.point)],strokeColor:'#1e88ff',strokeWidth:px(1),dashArray:[px(3),px(3)]});ensureLayer();
  }
};
let penPreview=null;
