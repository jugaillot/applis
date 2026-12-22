'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : chamfer, outsideHull, fillCache, ipath, fromPath, scopeKey, hullMask, prevLayer */
function chamfer(src,w,h){
  const n=w*h,d=new Float32Array(n),INF=1e9,a=1,b=1.4142;
  for(let i=0;i<n;i++)d[i]=src[i]?0:INF;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(!v)continue;
    if(x>0&&d[i-1]+a<v)v=d[i-1]+a;if(y>0){if(d[i-w]+a<v)v=d[i-w]+a;if(x>0&&d[i-w-1]+b<v)v=d[i-w-1]+b;if(x<w-1&&d[i-w+1]+b<v)v=d[i-w+1]+b;}d[i]=v;}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(!v)continue;
    if(x<w-1&&d[i+1]+a<v)v=d[i+1]+a;if(y<h-1){if(d[i+w]+a<v)v=d[i+w]+a;if(x<w-1&&d[i+w+1]+b<v)v=d[i+w+1]+b;if(x>0&&d[i+w-1]+b<v)v=d[i+w-1]+b;}d[i]=v;}
  return d;
}
/* tout ce qui est hors de l'enveloppe des traits (contour extérieur du dessin) */
function outsideHull(bar,cw,ch){
  const pts=[];
  for(let y=0;y<ch;y++){let a=-1,b=-1;for(let x=0;x<cw;x++)if(bar[y*cw+x]){if(a<0)a=x;b=x;}if(a>=0){pts.push([a,y]);if(b!==a)pts.push([b,y]);}}
  if(pts.length<3)return null;
  pts.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[];for(const q of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
  for(let i=pts.length-1;i>=0;i--){const q=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}
  const hull=lo.slice(0,-1).concat(up.slice(0,-1));if(hull.length<3)return null;
  const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.fillStyle='#000';
  x.beginPath();hull.forEach((q,i)=>i?x.lineTo(q[0]+.5,q[1]+.5):x.moveTo(q[0]+.5,q[1]+.5));x.closePath();x.fill();
  const d=x.getImageData(0,0,cw,ch).data,out=new Uint8Array(cw*ch);for(let p=0;p<cw*ch;p++)out[p]=d[p*4+3]<128?1:0;return out;
}
/* mémoire du rendu de la sélection : les remplissages suivants dans le même objet sont immédiats ; oubliée quand on désélectionne */
var fillCache=null;
function ipath(it){const r=[];while(it&&it.parent){r.unshift(it.index);it=it.parent;}r.unshift(userLayers().indexOf(it));return r;}
function fromPath(r){let it=userLayers()[r[0]];for(let i=1;i<r.length&&it;i++)it=it.children&&it.children[r[i]];return it||null;}
function scopeKey(scope){return scope.map(c=>ipath(c).join('.')+':'+[c.strokeBounds.x,c.strokeBounds.y,c.strokeBounds.width,c.strokeBounds.height].map(v=>Math.round(v*100)).join(',')).join('|');}
/* enveloppe convexe de points [x,y] → masque (1 = dedans) */
function hullMask(pts,cw,ch){
  if(pts.length<3)return null;
  pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[];for(const q of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
  for(let i=pts.length-1;i>=0;i--){const q=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}
  const hull=lo.slice(0,-1).concat(up.slice(0,-1));if(hull.length<3)return null;
  const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.fillStyle='#000';x.strokeStyle='#000';x.lineWidth=2;
  x.beginPath();hull.forEach((q,i)=>i?x.lineTo(q[0]+.5,q[1]+.5):x.moveTo(q[0]+.5,q[1]+.5));x.closePath();x.fill();x.stroke();
  const d=x.getImageData(0,0,cw,ch).data,n=cw*ch,m=new Uint8Array(n);for(let p=0;p<n;p++)m[p]=d[p*4+3]>=128?1:0;m.hull=hull;return m;
}
/* ---------- pot : contours mémorisés, aperçu provisoire, « Remplir toutes les zones » ---------- */
let prevLayer=null;
