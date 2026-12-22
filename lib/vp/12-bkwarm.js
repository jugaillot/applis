'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : bkWarm, BK_SVG, bkSqCol, bucketCursor, bkCursorUpd, soloScope, placeFill, ungTops, ungIslands, ungSplit */
function bkWarm(){if(S.tool!=='bucket'||BK.lock||BK.prep||!sel.length)return;clearTimeout(BK.warm);BK.warm=setTimeout(async()=>{
  if(BK.lock||BK.prep||S.tool!=='bucket')return;
  const scope=sel.filter(it=>it&&it.parent&&!(it.data&&it.data.sys));if(!scope.length||BK.pending)return;
  if(fillCache&&fillCache.key===scopeKey(scope))return;
  await busy('Mémorisation des contours de l’objet…');try{await bkPrepare(scope);}catch(e){console.error(e);}await busy();},120);}
/* ---------- pot de peinture : zone limitée à la sélection ---------- */
const BK_SVG=decodeURIComponent('%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22 viewBox=%220 0 24 24%22%3E%3Cg transform=%22translate%281.5 -1.2%29 rotate%28-38 12 13%29 scale%281.08%29 translate%28-1 -1%29%22%3E%3Cpath fill=%22%23fff%22 stroke=%22%23fff%22 stroke-linejoin=%22round%22 stroke-width=%224%22 d=%22M6 8.5h12l-1.4 11a1.6 1.6 0 01-1.6 1.4H9a1.6 1.6 0 01-1.6-1.4z%22/%3E%3Cpath fill=%22%23fff%22 stroke=%22%23fff%22 stroke-linejoin=%22round%22 stroke-width=%222.4%22 d=%22M6.8 14.2h10.4l-.65 5.3a1.6 1.6 0 01-1.6 1.4H9a1.6 1.6 0 01-1.6-1.4z%22/%3E%3Cpath fill=%22%23fff%22 stroke=%22%23fff%22 stroke-linejoin=%22round%22 stroke-width=%223.8%22 d=%22M8.3 8.5a3.7 3.7 0 017.4 0%22/%3E%3C/g%3E%3Cpath fill=%22%23fff%22 stroke=%22%23fff%22 stroke-linejoin=%22round%22 stroke-width=%222.4%22 d=%22M6.6 9.2C4.6 9.6 3.3 11 3 12.8c-.3 2 .1 5 .7 8.4.5-2.9 1.3-5.5 2.6-7.3.6-.8.7-1.5.6-2.2z%22/%3E%3Cg transform=%22translate%281.5 -1.2%29 rotate%28-38 12 13%29 scale%281.08%29 translate%28-1 -1%29%22%3E%3Cpath d=%22M6 8.5h12l-1.4 11a1.6 1.6 0 01-1.6 1.4H9a1.6 1.6 0 01-1.6-1.4z%22 fill=%22none%22 stroke=%22%23000%22 stroke-width=%221.6%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M6.8 14.2h10.4l-.65 5.3a1.6 1.6 0 01-1.6 1.4H9a1.6 1.6 0 01-1.6-1.4z%22 fill=%22%23000%22/%3E%3Cpath d=%22M8.3 8.5a3.7 3.7 0 017.4 0%22 fill=%22none%22 stroke=%22%23000%22 stroke-width=%221.4%22/%3E%3C/g%3E%3Cpath d=%22M6.6 9.2C4.6 9.6 3.3 11 3 12.8c-.3 2 .1 5 .7 8.4.5-2.9 1.3-5.5 2.6-7.3.6-.8.7-1.5.6-2.2z%22 fill=%22%23000%22/%3E%3C/svg%3E');
/* couleur du calque où le pot va remplir (petit carré à côté du curseur) */
function bkSqCol(){if(typeof roleColor==='function'&&typeof activeRole!=='undefined')return activeRole==='aqua'?'#e7b04f':roleColor(activeRole);return S.pickFill||S.fill||S.lastFill||null;}
function bucketCursor(){
  const inner=BK_SVG.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  if(window.BK&&BK.drawLimit){// lasso de la limite du remplissage
    const L='<g transform="translate(-2 2)"><path d="M12 5c-4.4 0-8 2.2-8 5s3.6 5 8 5 8-2.2 8-5-3.6-5-8-5z" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M8.5 14.3c-.8 1.6-.4 3.3 1 4.2 1.2.8 1 2.3-.2 2.9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M12 5c-4.4 0-8 2.2-8 5s3.6 5 8 5 8-2.2 8-5-3.6-5-8-5z" fill="none" stroke="#000" stroke-width="1.5" stroke-dasharray="3 2.2"/><path d="M8.5 14.3c-.8 1.6-.4 3.3 1 4.2 1.2.8 1 2.3-.2 2.9" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></g>';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">'+L+'<svg x="13" y="0" width="11" height="11" viewBox="0 0 24 24">'+inner+'</svg></svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 10 31, crosshair';
  }
  const c=bkSqCol();
  const sq=c?'<rect x="17.2" y=".9" width="6" height="6" rx="1.2" fill="#fff"/><rect x="18" y="1.7" width="4.4" height="4.4" rx=".8" fill="'+c+'" stroke="#000" stroke-width=".8"/>':'';
  const svg=BK_SVG.replace(/<\/svg>$/,sq+'</svg>');
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 5 28, crosshair';
}
function bkCursorUpd(){if(S.tool==='bucket'&&typeof cv!=='undefined'&&cv)cv.style.cursor=bucketCursor();}
/* cache tout sauf la sélection le temps du rendu ; renvoie de quoi tout réafficher */
function soloScope(scope){
  const keep=new Set(scope),hidden=[];
  const walk=c=>{if(keep.has(c)||(c.name==='Remplissage'&&!(c.data&&c.data.sys)))return;if(c.children&&scope.some(s=>c.isAncestor(s))){c.children.forEach(walk);return;}if(c.visible){c.visible=false;hidden.push(c);}};
  userLayers().forEach(l=>l.children.forEach(walk));
  return ()=>hidden.forEach(c=>{c.visible=true;});
}
/* place le remplissage : dans l'objet sélectionné (partie du calque actif), sous ses traits */
function placeFill(fill,pt,scope){
  if(!scope||!scope.length){
    const under=P.project.hitTest(pt,{fill:true,stroke:true,tolerance:px(40),match:h=>selectable(h.item)&&h.item.layer===activeLayer&&h.item!==fill});
    const top=under?topOf(under.item):null;
    if(top&&top!==fill)fill.insertBelow(top);else activeLayer.insertChild(0,fill);
    setSel([]);return;
  }
  const obj=topOf(scope[0]);const linked=typeof linkedTops==='function';
  let part=null,newSel=scope.slice();
  if(obj&&obj.layer===activeLayer)part=obj;
  else if(obj&&linked){
    if(!obj.data.link)obj.data.link=newLink();
    part=linkedTops(obj.data.link).find(x=>x.layer===activeLayer)||null;
    if(!part){part=new P.Group({name:obj.name||'Objet'});part.data.link=obj.data.link;activeLayer.addChild(part);}
  }
  if(!part)activeLayer.insertChild(0,fill);
  else{
    if(!(part instanceof P.Group)){const g=new P.Group({name:'Objet'});g.insertAbove(part);if(part.data&&part.data.link){g.data.link=part.data.link;delete part.data.link;}g.addChild(part);newSel=newSel.map(s=>s===part?g:s);part=g;}
    // au-dessus des zones blanches de l'objet (sinon elles le cacheraient), sous les traits
    const isW=c=>{const lv=leafPaths(c);return lv.length&&lv.every(p=>p.fillColor&&colorHex(p.fillColor)==='#ffffff'&&!(p.strokeColor&&colorHex(p.strokeColor)!=='#ffffff'));};
    let idx=0;part.children.forEach((c,i)=>{if(c!==fill&&isW(c)&&c.bounds.intersects(fill.bounds))idx=i+1;});
    part.insertChild(idx,fill);
  }
  if(typeof aquaRaster!=='undefined'&&aquaRaster&&aquaRaster.parent)aquaRaster.bringToFront();
  setSel(newSel);
}

/* ---------- dissocier : par calque, par sous-objet, par élément ---------- */
function ungTops(){const tops=[...new Set(sel.map(s=>topOf(s)).filter(t=>t&&t.parent))];return typeof expandLinks==='function'?expandLinks(tops):tops;}
/* zones disjointes d'une forme composée : chaque zone garde ses trous (profondeur d'emboîtement pair = zone, impair = trou) */
function ungIslands(c){
  const kids=c.children.filter(k=>k.segments&&k.segments.length>1);if(kids.length<2)return[c];
  const info=kids.map(k=>({k,a:Math.abs(k.area),pt:k.interiorPoint}));
  info.forEach(a=>{a.depth=info.filter(b=>b!==a&&b.a>a.a&&b.k.contains(a.pt)).length;});
  const outers=info.filter(a=>a.depth%2===0);if(outers.length<2)return[c];
  outers.forEach(o=>{o.h=[];});
  info.filter(a=>a.depth%2===1).forEach(h=>{const o=outers.filter(o=>o.a>h.a&&o.k.contains(h.pt)).sort((x,y)=>x.a-y.a)[0];if(o)o.h.push(h);});
  return outers.map(o=>{const ch=[o.k.clone({insert:false}),...o.h.map(h=>h.k.clone({insert:false}))];
    const it=ch.length===1?ch[0]:new P.CompoundPath({insert:false,children:ch});
    it.style=c.style;if(ch.length>1)it.fillRule=c.fillRule;it.name=c.name;
    it.data=Object.assign({},c.data||{});delete it.data.cuid;delete it.data.outline;return it;});
}
/* remplace une forme composée par ses zones (renvoie les nouveaux éléments), sinon null */
function ungSplit(c){if(!(c instanceof P.CompoundPath))return null;const isl=ungIslands(c);if(isl.length<2)return null;isl.forEach(i=>i.insertBelow(c));c.remove();return isl;}
