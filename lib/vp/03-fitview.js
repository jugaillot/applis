'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : fitView, resizeView, showPts,ptsRaf, penFlash, drawPts, _drawPts */
function fitView(){
  const vs=view.viewSize;if(!vs.width||!vs.height)return;
  const z=Math.min((vs.width-60)/S.page.w,(vs.height-60)/S.page.h);
  view.zoom=Math.max(0.05,z);view.center=new P.Point(S.page.w/2,S.page.h/2);
  afterView();
}
function resizeView(){const r=$('#stage').getBoundingClientRect(),tb=$('#toolBar'),h=0;$('#stage').style.setProperty('--tbh','0px');view.viewSize=new P.Size(Math.max(10,r.width),Math.max(10,r.height-h));afterView();}
/* la bande des réglages de l'outil réduit la zone de travail au lieu de la recouvrir */
(function(){let last=-1;const chk=()=>{const tb=$('#toolBar');const h=0;if(h!==last){last=h;try{resizeView();}catch(e){}}};
  addEventListener('DOMContentLoaded',()=>{const tb=$('#toolBar');if(!tb)return;new ResizeObserver(chk).observe(tb);new MutationObserver(chk).observe(tb,{attributes:true,attributeFilter:['hidden']});});
  if(document.readyState!=='loading')setTimeout(()=>{const tb=$('#toolBar');if(tb){new ResizeObserver(chk).observe(tb);new MutationObserver(chk).observe(tb,{attributes:true,attributeFilter:['hidden']});}},0);})();
let showPts=false,ptsRaf=0;
let penFlash=null;
function drawPts(){if(ptsRaf)return;ptsRaf=requestAnimationFrame(()=>{ptsRaf=0;_drawPts();});}
function _drawPts(){
  const c=$('#pts'),dpr=window.devicePixelRatio||1,r=c.getBoundingClientRect();
  if(c.width!==Math.round(r.width*dpr)||c.height!==Math.round(r.height*dpr)){c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr);}
  const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);
  if(!showPts&&S.tool!=='pen'&&!penFlash)return;
  x.setTransform(dpr,0,0,dpr,0,0);
  const vb=view.bounds,s=S.tool==='pen'?6:3;
  x.fillStyle='#fff';x.strokeStyle='#ff2d9b';x.lineWidth=1;
  userLayers().forEach(l=>{if(!l.visible)return;l.getItems({class:P.Path,match:p=>p.bounds.intersects(vb)}).forEach(p=>{
    if(showPts||(S.tool==='pen'&&(!sel.length||sel.some(it=>it===p||p.isDescendant(it)))))p.segments.forEach(sg=>{const v=view.projectToView(sg.point);if(v.x<-5||v.y<-5||v.x>r.width+5||v.y>r.height+5)return;x.fillRect(v.x-s/2,v.y-s/2,s,s);x.strokeRect(v.x-s/2,v.y-s/2,s,s);});
  });});
  if(penFlash){if(Date.now()-penFlash.t<1800&&S.tool==='pen'){const v=view.projectToView(penFlash.pt);x.beginPath();x.arc(v.x,v.y,6,0,7);x.fillStyle='#ff2d9b';x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();setTimeout(drawPts,1900);}else penFlash=null;}
}
