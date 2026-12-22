'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : strokeToShape, align0, setGeo0, VX */
function strokeToShape(p,fine){
  if(!p.strokeColor||!p.strokeWidth)return null;
  // rapide : forme du trait calculée en polygones (ClipperLib)
  if(window.ClipperLib&&typeof cpLeaf==='function'){try{const L=cpLeaf(p),C=ClipperLib,hw=p.strokeWidth/2;
    const out=cpOff(L.closed,hw,p.strokeJoin,C.EndType.etClosedLine).concat(cpOff(L.open,hw,p.strokeJoin,cpEnd(p.strokeCap)));
    const u=out.length>1?cpBool(C.ClipType.ctUnion,out,null):out;const r=cpToPaper(u);if(r){if(r.children.length===1){const c=r.children[0];c.remove();return c;}return r;}}catch(e){console.error(e);}}
  const paths=p instanceof P.CompoundPath?p.children:[p];
  let acc=null;const hw=p.strokeWidth/2;
  for(const path of paths){
    const L=path.length;if(!L)continue;
    const n=Math.max(8,Math.ceil(L/(fine?Math.min(0.08,Math.max(0.02,hw*0.2)):Math.max(0.15,hw*0.5))));
    const left=[],right=[];
    for(let i=0;i<=n;i++){
      const off=path.closed?(i%n)*L/n:i*L/n;
      const pt=path.getPointAt(Math.min(off,L-1e-6)),nm=path.getNormalAt(Math.min(off,L-1e-6));
      if(!pt||!nm)continue;left.push(pt.add(nm.multiply(hw)));right.push(pt.subtract(nm.multiply(hw)));
    }
    let shape;
    if(path.closed){const a=new P.Path({segments:left,closed:true,insert:false}),b=new P.Path({segments:right,closed:true,insert:false});shape=a.area*b.area<0?a.unite(b,{insert:false}):(Math.abs(a.area)>Math.abs(b.area)?a.subtract(b,{insert:false}):b.subtract(a,{insert:false}));}
    else{
      const pts=left.concat(right.reverse());shape=new P.Path({segments:pts,closed:true,insert:false});
      if(p.strokeCap==='round'){const c1=new P.Path.Circle({center:path.firstSegment.point,radius:hw,insert:false}),c2=new P.Path.Circle({center:path.lastSegment.point,radius:hw,insert:false});shape=shape.unite(c1,{insert:false}).unite(c2,{insert:false});}
    }
    try{shape=shape.unite(new P.Path({insert:false}),{insert:false});}catch(e){}
    if(!fine)shape.simplify&&shape.simplify(Math.max(0.02,hw*0.15));
    acc=acc?acc.unite(shape,{insert:false}):shape;
  }
  if(!acc)return null;
  acc.fillColor=p.strokeColor;acc.strokeColor=null;
  return acc;
}
function align0(kind){
  if(!sel.length)return;
  const ref=($('#alignTo')&&$('#alignTo').value==='page')||sel.length===1?new P.Rectangle(0,0,S.page.w,S.page.h):selBounds();
  sel.forEach(s=>{const b=s.bounds;let dx=0,dy=0;
    if(kind==='left')dx=ref.left-b.left;if(kind==='right')dx=ref.right-b.right;if(kind==='hcenter')dx=ref.center.x-b.center.x;
    if(kind==='top')dy=ref.top-b.top;if(kind==='bottom')dy=ref.bottom-b.bottom;if(kind==='vcenter')dy=ref.center.y-b.center.y;
    moveIt(s,new P.Point(dx,dy));});
  commit();
}
function setGeo0(k,v){
  const b=selBounds();if(!b||isNaN(v))return;
  if(k==='x'){sel.forEach(s=>moveIt(s,new P.Point(v-b.x,0)));}
  else if(k==='y'){sel.forEach(s=>moveIt(s,new P.Point(0,v-b.y)));}
  else{
    v=Math.max(0.1,v);let sx=1,sy=1;
    if(k==='w')sx=v/b.width;else sy=v/b.height;
    if(!$('#keepRatio')||$('#keepRatio').checked){if(k==='w')sy=sx;else sx=sy;}
    sel.forEach(s=>xf(s,new P.Matrix().scale(sx,sy,b.topLeft)));
  }
  commit();
}

/* ---------- vectorisation ---------- */
const VX={img:null,bits:null,w:0,h:0,shapes:null,id:0,worker:null,place:'fit',mode:'sep',show:'trace',origW:0,timer:0};
