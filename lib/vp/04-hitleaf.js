'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : hitLeaf, hitTop, handles, drawUI, handleAt, ROT_CUR, snapshot */
function hitLeaf(point){
  const r=P.project.hitTest(point,{fill:true,stroke:true,segments:false,tolerance:px(4),match:h=>selectable(h.item)});
  if(!r)return AtelierTextFrame.frameAt(point,g=>selectable(g));let it=r.item;
  if(it.parent instanceof P.CompoundPath)it=it.parent;
  return it;
}
function hitTop(point){
  const r=P.project.hitTest(point,{fill:true,stroke:true,segments:false,tolerance:px(5),match:h=>selectable(h.item)});
  return r?topOf(r.item):AtelierTextFrame.frameAt(point,g=>selectable(g));
}

/* ---------- interface de sélection (cadre + poignées) ---------- */
let handles=[];
function drawUI(){
  drawPts();
  const prev=P.project.activeLayer;
  uiLayer.removeChildren();uiLayer.activate();
  handles=[];
  const tool=S.tool;
  if((sel.length&&(tool==='select'||tool==='lasso'))||(tool==='direct'&&dirHandlesOn())){
    const b=selBounds();
    const frame=new P.Path.Rectangle({rectangle:b,strokeColor:'#1e88ff',strokeWidth:px(1),dashArray:[px(4),px(3)]});
    frame.data.ui=true;
    const hs=px(8);
    const pts={tl:b.topLeft,tc:b.topCenter,tr:b.topRight,rc:b.rightCenter,br:b.bottomRight,bc:b.bottomCenter,bl:b.bottomLeft,lc:b.leftCenter};
    for(const k in pts){
      const h=new P.Path.Rectangle({point:pts[k].subtract(hs/2),size:[hs,hs],fillColor:'white',strokeColor:'#1e88ff',strokeWidth:px(1)});
      h.data={ui:true,handle:k};handles.push(h);
    }
    const rp=b.topCenter.subtract(new P.Point(0,px(24)));
    new P.Path.Line({from:b.topCenter,to:rp,strokeColor:'#1e88ff',strokeWidth:px(1)});
    const rh=new P.Path.Circle({center:rp,radius:px(5),fillColor:'white',strokeColor:'#1e88ff',strokeWidth:px(1)});
    rh.data={ui:true,handle:'rot'};handles.push(rh);
  }
  if(penPath&&tool==='pen'&&penPath.segments.length){
    const s=penPath.firstSegment.point;
    new P.Path.Circle({center:s,radius:px(4),strokeColor:'#1e88ff',strokeWidth:px(1),fillColor:'white'});
  }
  if(S.rotMode&&typeof rotMark==='function')rotMark();
  if(prev&&prev!==uiLayer)prev.activate();else ensureLayer();
}
function handleAt(point){for(const h of handles){if(h.contains(point)||h.bounds.expand(px(4)).contains(point))return h.data.handle;}
  // juste à l'extérieur d'un coin : rotation (comme Illustrator)
  if(handles.length){const b=selBounds();if(b&&!b.expand(px(3)).contains(point))for(const c of [b.topLeft,b.topRight,b.bottomLeft,b.bottomRight]){if(point.getDistance(c)<=px(24))return 'rot';}}
  return null;}
const ROT_CUR='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14a7 7 0 0 1 12-7" stroke="#fff" stroke-width="4"/><path d="M14 4.5l3.2 2.6-3.6 2" stroke="#fff" stroke-width="4"/><path d="M19 10a7 7 0 0 1-12 7" stroke="#fff" stroke-width="4"/><path d="M10 19.5l-3.2-2.6 3.6-2" stroke="#fff" stroke-width="4"/><path d="M5 14a7 7 0 0 1 12-7" stroke="#000" stroke-width="1.6"/><path d="M14 4.5l3.2 2.6-3.6 2" stroke="#000" stroke-width="1.6"/><path d="M19 10a7 7 0 0 1-12 7" stroke="#000" stroke-width="1.6"/><path d="M10 19.5l-3.2-2.6 3.6-2" stroke="#000" stroke-width="1.6"/></g></svg>')+'") 12 12, alias';

/* ---------- historique ---------- */
function snapshot(){const _h=AtelierTextFrame.hidden();if(_h)_h.visible=true;try{return snapshot0();}finally{if(_h)_h.visible=false;}}
