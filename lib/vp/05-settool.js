'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : setTool, evXY, pinch,bkTap, tool, drag,penPath,penDrag,marquee,pencilPath,shapePath,lastDown, newPathStyle, drawMarquee, endMarquee */
function setTool(t){
  if(typeof PV!=='undefined'&&PV)setPreview(false);
  if(S.rotMode&&typeof setRotMode==='function')setRotMode(false);
  if(typeof BK!=='undefined'&&BK.pending&&t!=='bucket')bkValidate();
  if(S.tool==='pen'&&t!=='pen')finishPen();
  // en quittant la flèche blanche, les éléments pris restent la sélection (la gomme, le pot… n'agissent que sur eux)
  if(S.tool==='curve'&&t!=='curve')clearDirect();
  if(S.tool==='direct'&&t!=='direct'){const mv=movableSelection();clearDirect();if(mv.length&&mv.some(i=>!sel.includes(i)))setSel(mv);}
  S.tool=t;
  document.querySelectorAll('.tool[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));
  $('#hint').textContent=HINTS[t]||'';
  if(t!=='eraser'&&t!=='brush'&&typeof erHover==='function')erHover(null);
  cv.style.cursor=toolCursor(t);
  renderToolBar(t);
  if(t!=='bucket'&&window.BK){BK.limit=null;BK.drawLimit=false;if(BK.limDraw){BK.limDraw.remove();BK.limDraw=null;}P.project.layers.filter(l=>l.name==='__prev').forEach(l=>l.removeChildren());}
  if(t==='bucket'){bkWarm();if(matchMedia('(pointer:coarse)').matches)bkHistory();}
  drawUI();
}

/* position d'un événement souris ou doigt (sur mobile, le doigt n'a pas de clientX direct) */
function evXY(ev){const t=(ev.touches&&ev.touches[0])||(ev.changedTouches&&ev.changedTouches[0])||ev;return [t.clientX,t.clientY];}
/* deux doigts : déplacer et zoomer la vue, quel que soit l'outil */
let pinch=null,bkTap=null;
cv.addEventListener('touchstart',e=>{if(e.touches.length===2){bkTap=null;const [a,b]=[e.touches[0],e.touches[1]];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),mx:(a.clientX+b.clientX)/2,my:(a.clientY+b.clientY)/2,c:view.center,z:view.zoom};drag=null;e.preventDefault();}},{passive:false});
cv.addEventListener('touchmove',e=>{if(!pinch||e.touches.length!==2)return;e.preventDefault();const [a,b]=[e.touches[0],e.touches[1]];
  const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),mx=(a.clientX+b.clientX)/2,my=(a.clientY+b.clientY)/2;
  const z=Math.min(200,Math.max(0.05,pinch.z*d/Math.max(1,pinch.d)));const r=cv.getBoundingClientRect();
  view.zoom=pinch.z;view.center=pinch.c;const p0=view.viewToProject(new P.Point(pinch.mx-r.left,pinch.my-r.top));
  view.zoom=z;const p1=view.viewToProject(new P.Point(mx-r.left,my-r.top));view.center=view.center.add(p0.subtract(p1));afterView();},{passive:false});
cv.addEventListener('touchend',e=>{if(pinch&&e.touches.length<2)pinch=null;});
const tool=new P.Tool();
tool.minDistance=0;
let drag=null,penPath=null,penDrag=null,marquee=null,pencilPath=null,shapePath=null,lastDown={t:0,p:null};

function newPathStyle(o){
  const st={strokeColor:S.stroke?new P.Color(S.stroke):null,strokeWidth:S.strokeW,strokeCap:S.cap,strokeJoin:'round',fillColor:S.fill?new P.Color(S.fill):null};
  return Object.assign(st,o||{});
}
function drawMarquee(a,b){if(marquee)marquee.remove();uiLayer.activate();marquee=new P.Path.Rectangle({from:a,to:b,strokeColor:'#1e88ff',strokeWidth:px(1),dashArray:[px(3),px(3)],fillColor:new P.Color(0.12,0.53,1,0.06)});ensureLayer();}
function endMarquee(){if(marquee){marquee.remove();marquee=null;}}

/* curseur de l'outil choisi (aussi remis quand on relâche Espace ou la main temporaire) */
function toolCursor(t){t=t||S.tool;return t==='lasso'?'crosshair':t==='hand'?'grab':(t==='select'||t==='direct')?'default':t==='eyedrop'?'copy':t==='bucket'?bucketCursor():t==='eraser'?'crosshair':'crosshair';}
