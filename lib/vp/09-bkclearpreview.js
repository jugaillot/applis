'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : bkClearPreview, bkLimitMask, bkApplyLimit, bkShowLimit, bkSetLimit, bkGap, bkPrepare, bkPrepare2, bkFloodFn, skeletonize, bkBarB, bkOne… */
function bkClearPreview(){if(prevLayer)prevLayer.children.filter(c=>!(c.data&&c.data.limit)).forEach(c=>c.remove());}
/* ---------- pot : limiter le remplissage à une zone entourée au lasso ---------- */
function bkLimitMask(C){
  if(!BK.limit)return null;
  const c=document.createElement('canvas');c.width=C.cw;c.height=C.ch;const x=c.getContext('2d');
  x.setTransform(C.ppm,0,0,C.ppm,-C.ox*C.ppm,-C.oy*C.ppm);x.fillStyle='#000';
  const segs=BK.limit.segments;x.beginPath();segs.forEach((s,i)=>i?x.lineTo(s.point.x,s.point.y):x.moveTo(s.point.x,s.point.y));x.closePath();x.fill();
  const d=x.getImageData(0,0,C.cw,C.ch).data,m=new Uint8Array(C.n);for(let p=0;p<C.n;p++)m[p]=d[p*4+3]>=128?0:1;return m;// 1 = dehors
}
/* les traits du calcul = l'objet + les zones déjà remplies + (s'il y en a une) le dehors de la limite */
function bkApplyLimit(C){
  if(!C||!C.bar0)return;const n=C.n,b=new Uint8Array(C.bar0);
  (C.marks||[]).forEach(m=>{for(let p=0;p<n;p++)if(m.mask[p])b[p]=1;});
  const out=bkLimitMask(C);if(out)for(let p=0;p<n;p++)if(out[p])b[p]=1;
  C.bar=b;C.dist=null;C.skel=null;C.barB=null;C.distB=null;C.limitKey=BK.limit?BK.limitKey:null;
}
function bkShowLimit(){
  const L=bkLayer();L.children.filter(c=>c.data&&c.data.limit).forEach(c=>c.remove());
  if(BK.limit){const s=BK.limit.clone({insert:false});s.fillColor=null;s.strokeColor=new P.Color('#e8457a');s.strokeWidth=px(1.5);s.dashArray=[px(6),px(4)];s.data={sys:true,limit:true};L.addChild(s);}
  P.view.update();
}
function bkSetLimit(path){
  BK.limit=path;BK.limitKey=path?('L'+Date.now()):null;
  if(fillCache)bkApplyLimit(fillCache);
  bkShowLimit();renderToolBar(S.tool);
  if(BK.pending)bkSchedule();
  $('#hint').textContent=path?'Le remplissage ne sortira pas de la zone entourée (en pointillés roses) · ✕ dans la barre : retirer la limite':'Limite retirée';
}

function bkGap(){return S.opt.gap>=61?Infinity:Math.max(0,S.opt.gap);}
/* rendu de la sélection en pixels (traits = tout ce qui n'est pas le fond blanc), gardé tant que l'objet reste sélectionné */
async function bkPrepare(scope){
  const key=scopeKey(scope);
  if(fillCache&&fillCache.key===key)return fillCache;
  if(BK.prep&&BK.prep.key===key)return BK.prep.p;
  const p=bkPrepare2(scope,key);BK.prep={key,p};
  try{return await p;}finally{if(BK.prep&&BK.prep.p===p)BK.prep=null;}
}
async function bkPrepare2(scope,key){
  BK.lock=true;
  try{
    const W=S.page.w,H=S.page.h,solo=true;
      // zone de travail : la sélection (ou tout le dessin) et un peu autour
      let A=new P.Rectangle(0,0,W,H);
      {A=null;scope.forEach(c=>{A=A?A.unite(c.strokeBounds):c.strokeBounds.clone();});}
      A=A.expand(40);
      const ox=A.x,oy=A.y,AW=A.width,AH=A.height;
      const ppm=Math.min(10,Math.sqrt((matchMedia('(pointer:coarse)').matches?3e6:5e6)/(AW*AH)));
      const cw=Math.round(AW*ppm),ch=Math.round(AH*ppm),n=cw*ch;
      // rendu direct des formes en pixels (bien plus rapide que de passer par un SVG, surtout sur téléphone)
      const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{willReadFrequently:true});
      x.fillStyle='#fff';x.fillRect(0,0,cw,ch);
      const items=scope.slice();
      userLayers().forEach(l=>{if(!l.visible)return;l.getItems({match:it=>it.name==='Remplissage'&&!(it.data&&it.data.sys)}).forEach(it=>{if(!scope.some(s=>s===it||s.isAncestor(it))&&it.bounds.intersects(A))items.push(it);});});
      // une zone déjà remplie, même en blanc, compte comme remplie : le blanc est rendu en noir le temps du calcul
      const recol=[];items.forEach(it=>leafPaths(it).forEach(p=>{const f=p.fillColor&&colorHex(p.fillColor)==='#ffffff',st=p.strokeColor&&colorHex(p.strokeColor)==='#ffffff';if(f||st){recol.push([p,p.fillColor,p.strokeColor]);if(f)p.fillColor=new P.Color('#000000');if(st)p.strokeColor=new P.Color('#000000');}}));
      try{
        const tok=ABORT.n;let kk=0;
        for(const it of items){if(++kk%20===0)await stepCheck(tok);if(!it.visible||!it.parent)continue;let r;try{r=it.rasterize({resolution:ppm*72,insert:false});}catch(err){continue;}
          if(!r||!r.canvas||!r.width)continue;const rb=r.bounds;x.drawImage(r.canvas,(rb.x-ox)*ppm,(rb.y-oy)*ppm,rb.width*ppm,rb.height*ppm);}
      }finally{recol.forEach(([p,f,st])=>{p.fillColor=f;p.strokeColor=st;});}
      const d=x.getImageData(0,0,cw,ch).data;
      // les traits : tout ce qui n'est pas le fond blanc
      const bar=new Uint8Array(n);for(let i=0;i<n;i++){const j=i*4;bar[i]=(765-d[j]-d[j+1]-d[j+2])>30?1:0;}
      const C={key,ox,oy,ppm,cw,ch,n,bar,bar0:new Uint8Array(bar),marks:[],dist:null};if(BK.limit)bkApplyLimit(C);
      fillCache=C;

    return C;
  }finally{BK.lock=false;}
}
function bkFloodFn(C){const {n,cw,ch}=C;return (ok,seed)=>{const mask=new Uint8Array(n),stack=new Int32Array(n);let sp=0,touches=false,count=0;mask[seed]=1;stack[sp++]=seed;
      while(sp){const p=stack[--sp];count++;const px_=p%cw,py_=(p-px_)/cw;if(px_===0||py_===0||px_===cw-1||py_===ch-1)touches=true;
        if(px_>0&&!mask[p-1]&&ok(p-1)){mask[p-1]=1;stack[sp++]=p-1;}if(px_<cw-1&&!mask[p+1]&&ok(p+1)){mask[p+1]=1;stack[sp++]=p+1;}
        if(py_>0&&!mask[p-cw]&&ok(p-cw)){mask[p-cw]=1;stack[sp++]=p-cw;}if(py_<ch-1&&!mask[p+cw]&&ok(p+cw)){mask[p+cw]=1;stack[sp++]=p+cw;}}
      return {mask,leak:touches,count};};}
/* ---------- prolonger les bouts de traits : chaque trait qui s'arrête est prolongé jusqu'au trait le plus proche devant lui
   (dans la limite du réglage) — ferme les zones ouvertes même étroites, comme la détection des écarts d'Illustrator ---------- */
function skeletonize(bar,cw,ch){
  const n=cw*ch,im=new Uint8Array(n);let list=[];
  for(let p=0;p<n;p++)if(bar[p]){const x=p%cw,y=(p-x)/cw;if(x>0&&y>0&&x<cw-1&&y<ch-1){im[p]=1;list.push(p);}}
  list=Int32Array.from(list);const del=new Int32Array(list.length);
  for(let it=0;it<400;it++){let changed=false;
    for(let step=0;step<2;step++){let nd=0;
      for(let k=0;k<list.length;k++){const p=list[k];if(!im[p])continue;
        const P2=im[p-cw],P3=im[p-cw+1],P4=im[p+1],P5=im[p+cw+1],P6=im[p+cw],P7=im[p+cw-1],P8=im[p-1],P9=im[p-cw-1];
        const B=P2+P3+P4+P5+P6+P7+P8+P9;if(B<2||B>6)continue;
        const A=(P2===0&&P3===1)+(P3===0&&P4===1)+(P4===0&&P5===1)+(P5===0&&P6===1)+(P6===0&&P7===1)+(P7===0&&P8===1)+(P8===0&&P9===1)+(P9===0&&P2===1);if(A!==1)continue;
        if(step===0){if(P2*P4*P6||P4*P6*P8)continue;}else{if(P2*P4*P8||P2*P6*P8)continue;}
        del[nd++]=p;}
      if(nd){changed=true;for(let k=0;k<nd;k++)im[del[k]]=0;}}
    if(!changed)break;
    let m=0;for(let k=0;k<list.length;k++)if(im[list[k]])list[m++]=list[k];list=list.subarray(0,m);
  }
  return {im,list};
}
function bkBarB(C,gapMax){
  const key=String(gapMax);if(C.barB&&C.barB.key===key)return C.barB.b;
  const {cw,ch,n,bar,ppm}=C;
  if(!C.skel)C.skel=skeletonize(bar,cw,ch);
  const {im,list}=C.skel,b=new Uint8Array(bar);
  const Dpx=isFinite(gapMax)?gapMax*ppm:60*ppm,K=Math.max(4,Math.round(1.2*ppm));
  const NB=[-cw-1,-cw,-cw+1,-1,1,cw-1,cw,cw+1];
  const nbs=p=>{const r=[];for(const d of NB)if(im[p+d])r.push(p+d);return r;};
  const line=(x0,y0,x1,y1)=>{const L=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=L;i++){const x=Math.round(x0+(x1-x0)*i/Math.max(1,L)),y=Math.round(y0+(y1-y0)*i/Math.max(1,L));
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<cw&&yy<ch)b[yy*cw+xx]=1;}}};
  for(let k=0;k<list.length;k++){const e=list[k];if(nbs(e).length!==1)continue;
    // on remonte le trait pour connaître sa direction
    let prev=-1,cur=e,steps=0;
    while(steps<K){const nx=nbs(cur).filter(q=>q!==prev);if(nx.length!==1)break;prev=cur;cur=nx[0];steps++;}
    if(steps<3)continue;// petite bosse : ce n'est pas un bout de trait
    const ex=e%cw,ey=(e-ex)/cw,qx=cur%cw,qy=(cur-qx)/cw;let dx=ex-qx,dy=ey-qy;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
    let best=null;
    for(let a=-55;a<=55;a+=5){const t=a*Math.PI/180,rx=dx*Math.cos(t)-dy*Math.sin(t),ry=dx*Math.sin(t)+dy*Math.cos(t);
      let x=ex+.5,y=ey+.5,s=0,out=null;
      // on sort d'abord du trait lui-même
      while(s<Dpx*2){x+=rx;y+=ry;s++;const xi=x|0,yi=y|0;if(xi<0||yi<0||xi>=cw||yi>=ch)break;const q=yi*cw+xi;
        if(!out){if(!bar[q])out=[xi,yi,s];continue;}
        if(bar[q]){const len=s-out[2],sc=len*(1+Math.abs(a)/55);// on préfère prolonger tout droit
          if(len<=Dpx&&(!best||sc<best.sc))best={len,sc,x0:out[0],y0:out[1],x1:xi,y1:yi};break;}
        if(s-out[2]>Dpx)break;}}
    if(best)line(best.x0,best.y0,best.x1,best.y1);
  }
  C.barB={key,b};return b;
}
/* la zone autour d'un clic → {mask,how} ou {msg}/{hint} */
function bkOne(C,pt){
  const gapMax=bkGap();
    const {ox,oy,ppm,cw,ch,n,bar}=C;
    const sx=Math.floor((pt.x-ox)*ppm),sy=Math.floor((pt.y-oy)*ppm);
    if(sx<1||sy<1||sx>=cw-1||sy>=ch-1)return {msg:'Clique à l’intérieur de l’objet sélectionné.'};
    const seed0=sy*cw+sx;
    if(bar[seed0])return {hint:'C’est un trait : clique dans la zone à côté.'};
    const flood=bkFloodFn(C);const _unused=(ok,seed)=>{const mask=new Uint8Array(n),stack=new Int32Array(n);let sp=0,touches=false,count=0;mask[seed]=1;stack[sp++]=seed;
      while(sp){const p=stack[--sp];count++;const px_=p%cw,py_=(p-px_)/cw;if(px_===0||py_===0||px_===cw-1||py_===ch-1)touches=true;
        if(px_>0&&!mask[p-1]&&ok(p-1)){mask[p-1]=1;stack[sp++]=p-1;}if(px_<cw-1&&!mask[p+1]&&ok(p+1)){mask[p+1]=1;stack[sp++]=p+1;}
        if(py_>0&&!mask[p-cw]&&ok(p-cw)){mask[p-cw]=1;stack[sp++]=p-cw;}if(py_<ch-1&&!mask[p+cw]&&ok(p+cw)){mask[p+cw]=1;stack[sp++]=p+cw;}}
      return {mask,leak:touches,count};};
    // 1. zone fermée : remplissage classique
    let reg=flood(p=>!bar[p],seed0),how='';
    const cands=[];
    if(reg.leak){
      // 2a. petites ouvertures : on épaissit les traits juste assez pour isoler la zone, puis elle reprend sa taille sans passer par-dessus les traits
      if(!C.dist)C.dist=chamfer(bar,cw,ch);
      const dist=C.dist;
      const rMax=Math.min(isFinite(gapMax)?Math.round(gapMax/2*ppm):Math.round(25*ppm),Math.round(Math.min(cw,ch)/4));
      const tryR=r=>{let s=seed0;if(dist[s]<=r){let best=-1,bd=1e9;const R=Math.ceil(r)+3;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const x=sx+dx,y=sy+dy;if(x<0||y<0||x>=cw||y>=ch)continue;const q=y*cw+x;if(dist[q]>r&&dx*dx+dy*dy<bd){bd=dx*dx+dy*dy;best=q;}}if(best<0)return null;s=best;}
        return flood(p=>dist[p]>r,s);};
      for(let r=1;rMax>0&&r<=rMax;r=Math.max(r+1,Math.round(r*1.25))){
        const t=tryR(r);if(!t)break;// la zone elle-même disparaît : l'ouverture est plus large qu'elle
        if(!t.leak){
          // regonfle la zone de r pixels, uniquement à travers le vide (jamais par-dessus un trait)
          const g=new Uint8Array(t.mask),q=new Int32Array(n),dd=new Uint16Array(n);let qh=0,qt=0;
          for(let p=0;p<n;p++)if(g[p])q[qt++]=p;
          const lim=r+2;
          while(qh<qt){const p=q[qh++];const dp=dd[p];if(dp>=lim)continue;const x=p%cw;
            const nb=[x>0?p-1:-1,x<cw-1?p+1:-1,p>=cw?p-cw:-1,p<n-cw?p+cw:-1];
            for(const k of nb){if(k<0||g[k]||bar[k])continue;g[k]=1;dd[k]=dp+1;q[qt++]=k;}}
          // ce qui sort par l'ouverture est coupé en ligne droite (enveloppe des traits qui bordent la zone)
          // (enveloppe des traits proches du cœur de la zone : pas ceux qu'on atteint en sortant par l'ouverture)
          const pts=[];{const seen=new Uint8Array(t.mask),qq=new Int32Array(n),d2=new Uint16Array(n);let h=0,e=0;for(let p=0;p<n;p++)if(seen[p])qq[e++]=p;
            const L2=r+3;while(h<e){const p=qq[h++];if(d2[p]>=L2)continue;const x=p%cw;const nb=[x>0?p-1:-1,x<cw-1?p+1:-1,p>=cw?p-cw:-1,p<n-cw?p+cw:-1];
              for(const k of nb){if(k<0||seen[k])continue;seen[k]=1;d2[k]=d2[p]+1;if(bar[k])pts.push([k%cw,(k-k%cw)/cw]);qq[e++]=k;}}}
          const hm=hullMask(pts,cw,ch);if(hm)for(let p=0;p<n;p++)if(g[p]&&!hm[p])g[p]=0;
          let cnt=0;for(let p=0;p<n;p++)cnt+=g[p];
          cands.push({mask:g,count:cnt,how:'l’ouverture (environ '+(Math.round(r*2/ppm*10)/10)+' mm) a été refermée'});
          break;
        }
      }
    }
    // 2b. grandes ouvertures (feuille ouverte…) : on regarde autour du clic ; l'ouverture est fermée en ligne droite entre ses bords
    if(gapMax>0){
        const K=720,L=Math.hypot(cw,ch),D=new Float32Array(K).fill(Infinity),HX=new Int32Array(K),HY=new Int32Array(K);
        for(let k=0;k<K;k++){const a=k*2*Math.PI/K,dx=Math.cos(a),dy=Math.sin(a);let x=sx+.5,y=sy+.5;
          for(let t=1;t<L;t++){x+=dx;y+=dy;const xi=x|0,yi=y|0;if(xi<0||yi<0||xi>=cw||yi>=ch)break;if(bar[yi*cw+xi]){D[k]=t;HX[k]=xi;HY[k]=yi;break;}}}
        // les rayons qui filent par l'ouverture : la distance saute brusquement au bord de l'ouverture, puis retombe de l'autre côté
        let k0=0;for(let k=1;k<K;k++)if(D[k]<D[k0])k0=k;
        const far=new Uint8Array(K);let inFar=false,ref=D[k0],kStart=-1,widest=0;
        for(let m=1;m<=K;m++){const k=(k0+m)%K,prev=(k0+m-1)%K;
          if(!inFar){if(D[k]>D[prev]*1.5+2){inFar=true;ref=D[prev];far[k]=1;kStart=prev;}}
          else{if(D[k]<=ref*1.5+2){inFar=false;widest=Math.max(widest,Math.hypot(HX[k]-HX[kStart],HY[k]-HY[kStart])/ppm);}else far[k]=1;}}
        if(inFar)widest=Infinity;
        const okD=[];for(let k=0;k<K;k++)if(!far[k]&&isFinite(D[k]))okD.push(D[k]);
        if(okD.length>=K*0.4&&widest<=gapMax){
          okD.sort((a,b)=>a-b);const med=okD[okD.length>>1];
          const keep=[];for(let k=0;k<K;k++)if(!far[k]&&D[k]<=med*3)keep.push([HX[k],HY[k]]);
          const hm=hullMask(keep,cw,ch);let rayOk=true;
          // la vraie largeur des ouvertures : les côtés de l'enveloppe qui passent dans le vide
          if(hm&&hm.hull){let w2=0;const H=hm.hull;for(let i=0;i<H.length;i++){const a=H[i],b2=H[(i+1)%H.length];const L=Math.hypot(b2[0]-a[0],b2[1]-a[1]);if(L<3)continue;let open=0,tot=0;for(let t=0.15;t<=0.85;t+=0.05){const xx=Math.round(a[0]+(b2[0]-a[0])*t),yy=Math.round(a[1]+(b2[1]-a[1])*t);tot++;if(!bar[yy*cw+xx])open++;}if(open>tot*0.3)w2=Math.max(w2,L/ppm);}
            if(w2>gapMax)rayOk=false;}
          if(hm&&rayOk&&hm[seed0]){const t=flood(p=>!bar[p]&&hm[p],seed0);if(!t.leak)cands.push({mask:t.mask,count:t.count,ray:true,how:'l’ouverture a été fermée en ligne droite'});}
        }
    }
    if(reg.leak&&gapMax>0){const B=bkBarB(C,gapMax);if(!B[seed0]){const t=flood(p=>!B[p],seed0);if(!t.leak)cands.push({mask:t.mask,count:t.count,tips:true,how:'les bouts de traits ont été prolongés'});}}
    if(!reg.leak){
      // zone fermée : on ne la coupe que si une ouverture assez petite isole une zone bien plus petite autour du clic (feuille ouverte dans un cadre)
      const ray=cands.find(c=>c.ray);if(ray&&ray.count*3<reg.count){reg={mask:ray.mask};how=ray.how;}
    }else{
      // la plus petite zone qui entoure le clic
      cands.sort((a,b)=>(b.tips?1:0)-(a.tips?1:0)||a.count-b.count);
      if(cands.length){reg={mask:cands[0].mask};how=cands[0].how;}
      else if(isFinite(gapMax))return {msg:gapMax>0?'Cette zone a une ouverture de plus de '+gapMax+' mm.\nAugmente « Fermeture des ouvertures » dans la barre du haut, ou ferme-la avec la plume ou le crayon.':'Cette zone n’est pas fermée.\nAugmente « Fermeture des ouvertures » dans la barre du haut pour que le pot la ferme tout seul.'};
      else{
        // 2c. sans limite : jusqu'au contour extérieur de la sélection
        const oh=outsideHull(bar,cw,ch);
        if(!oh||oh[seed0])return {msg:'Ce point est en dehors de l’objet sélectionné : il n’y a rien autour pour délimiter la zone.'};
        reg=flood(p=>!bar[p]&&!oh[p],seed0);how='zone très ouverte : remplie jusqu’au contour extérieur de la sélection';
      }
    }

  return {mask:reg.mask,how};
}
/* toutes les zones encore blanches de la sélection : zones fermées, et zones dont les ouvertures sont plus petites que le réglage
   (les ouvertures sont refermées, puis chaque zone et l'extérieur se partagent le vide : la limite passe au milieu de l'ouverture) */
async function bkAll(C,tok){
  const {cw,ch,n,ppm}=C;const gapMax=bkGap();const bar=gapMax>0?bkBarB(C,gapMax):C.bar;
  const R=gapMax>0?Math.min(Math.round((isFinite(gapMax)?gapMax:50)/2*ppm),Math.round(Math.min(cw,ch)/4)):0;
  // plusieurs échelles : zones fermées, puis zones isolées en refermant des ouvertures de plus en plus larges (jusqu'au réglage)
  const scales=[0];if(R>0){for(let r=Math.max(1,Math.round(0.4*ppm));r<R;r=Math.max(r+1,Math.round(r*1.6)))scales.push(r);scales.push(R);}
  const dist=R>0?(C.distB&&C.distB.key===String(gapMax)?C.distB.d:(C.distB={key:String(gapMax),d:chamfer(bar,cw,ch)}).d):null;
  const lab=new Int32Array(n),q=new Int32Array(n);let L=1;// 1 = l'extérieur
  const minA=Math.max(4,Math.round(0.8*ppm*ppm));
  for(let si=0;si<scales.length;si++){const r=scales[si];await stepCheck(tok);
    let free;
    if(r>0){const far=new Uint8Array(n);for(let p=0;p<n;p++)far[p]=dist[p]>r?1:0;const d2=chamfer(far,cw,ch);free=new Uint8Array(n);for(let p=0;p<n;p++)free[p]=(!bar[p]&&d2[p]<=r)?1:0;}
    else{free=new Uint8Array(n);for(let p=0;p<n;p++)free[p]=bar[p]?0:1;}
    const seen=new Uint8Array(n),last=si===scales.length-1;
    for(let s=0;s<n;s++){if(!free[s]||seen[s])continue;let qh=0,qt=0,touch=false,taken=false;seen[s]=1;q[qt++]=s;
      while(qh<qt){const p=q[qh++];if(lab[p])taken=true;const x=p%cw,y=(p-x)/cw;if(x===0||y===0||x===cw-1||y===ch-1)touch=true;
        if(x>0&&free[p-1]&&!seen[p-1]){seen[p-1]=1;q[qt++]=p-1;}if(x<cw-1&&free[p+1]&&!seen[p+1]){seen[p+1]=1;q[qt++]=p+1;}
        if(y>0&&free[p-cw]&&!seen[p-cw]){seen[p-cw]=1;q[qt++]=p-cw;}if(y<ch-1&&free[p+cw]&&!seen[p+cw]){seen[p+cw]=1;q[qt++]=p+cw;}}
      if(touch){if(last)for(let i=0;i<qt;i++)if(!lab[q[i]])lab[q[i]]=1;continue;}
      if(taken||qt<minA)continue;
      L++;for(let i=0;i<qt;i++)lab[q[i]]=L;
    }
  }
  // le vide restant (pointes, ouvertures) va à la zone la plus proche, en contournant les traits
  {let qh=0,qt=0;for(let p=0;p<n;p++)if(lab[p])q[qt++]=p;
    while(qh<qt){const p=q[qh++];const l=lab[p],x=p%cw;
      if(x>0&&!bar[p-1]&&!lab[p-1]){lab[p-1]=l;q[qt++]=p-1;}if(x<cw-1&&!bar[p+1]&&!lab[p+1]){lab[p+1]=l;q[qt++]=p+1;}
      if(p>=cw&&!bar[p-cw]&&!lab[p-cw]){lab[p-cw]=l;q[qt++]=p-cw;}if(p<n-cw&&!bar[p+cw]&&!lab[p+cw]){lab[p+cw]=l;q[qt++]=p+cw;}}}
  const mask=new Uint8Array(n);let cnt=0;for(let p=0;p<n;p++)if(lab[p]>1){mask[p]=1;cnt++;}
  return {mask,zones:L-1,count:cnt,lab};
}
