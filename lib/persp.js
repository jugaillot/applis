/* Redressement de perspective, commun à Photo, Vecto, Paysage, Cahier et Envoyer.
   AtelierPersp.warp(img, q, Wo, Ho, marge)  : image redressée (q = 4 coins en pixels : haut-gauche, haut-droite, bas-droite, bas-gauche)
   AtelierPersp.size(q, maxPx)              : taille [L, H] du résultat
   AtelierPersp.picker(PH, options)         : les 4 poignées sur une image (canvas) — même comportement partout :
     • un doigt / la souris près d'un coin le déplace ; ailleurs, le coin le plus proche vient sous le doigt (sauf si on a zoomé : on se déplace)
     • une loupe suit le coin pendant qu'on le déplace
     • molette ou deux doigts = zoom ; DOUBLE-CLIC (ou double-tap) = valider le redressement (si on a zoomé : revenir au zoom normal)
   PH = { img (canvas), q (4 points), drag, k, ox, oy } : l'appli garde cet objet, le picker le met à jour. */
const AtelierPersp=(function(){
  function size(q,maxPx){
    const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    let W=Math.max(d(q[0],q[1]),d(q[3],q[2])),H=Math.max(d(q[0],q[3]),d(q[1],q[2]));
    const k=Math.min(1,Math.sqrt((maxPx||12e6)/(W*H)));
    return [Math.max(8,Math.round(W*k)),Math.max(8,Math.round(H*k))];
  }
  /* mi = marge (px) laissée autour : la feuille occupe Wo-2·mi × Ho-2·mi */
  function warp(img,q,Wo,Ho,mi){
    mi=mi||0;
    const [p0,p1,p2,p3]=q;
    const x0=p0[0],y0=p0[1],x1=p1[0],y1=p1[1],x2=p2[0],y2=p2[1],x3=p3[0],y3=p3[1];
    const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;
    let g=0,h=0;
    if(Math.abs(dx3)>1e-9||Math.abs(dy3)>1e-9){const den=dx1*dy2-dx2*dy1;g=(dx3*dy2-dx2*dy3)/den;h=(dx1*dy3-dx3*dy1)/den;}
    const a=x1-x0+g*x1,b=x3-x0+h*x3,c=x0,d=y1-y0+g*y1,e=y3-y0+h*y3,f=y0;
    const sw=img.width,sh=img.height,src=img.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sw,sh).data;
    const out=document.createElement('canvas');out.width=Wo;out.height=Ho;
    const ox=out.getContext('2d'),od=ox.createImageData(Wo,Ho),o=od.data;
    const iw=Wo-2*mi,ih=Ho-2*mi;
    for(let j=0;j<Ho;j++){const v=(j+0.5-mi)/ih;
      for(let i=0;i<Wo;i++){const u=(i+0.5-mi)/iw,z=g*u+h*v+1;
        let sx=(a*u+b*v+c)/z-0.5,sy=(d*u+e*v+f)/z-0.5;
        if(sx<0)sx=0;if(sy<0)sy=0;if(sx>sw-1.001)sx=sw-1.001;if(sy>sh-1.001)sy=sh-1.001;
        const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,qq=(iy*sw+ix)*4,q2=qq+sw*4,t=(j*Wo+i)*4;
        for(let ch=0;ch<4;ch++){const tp=src[qq+ch]+(src[qq+4+ch]-src[qq+ch])*fx,bt=src[q2+ch]+(src[q2+4+ch]-src[q2+ch])*fx;o[t+ch]=tp+(bt-tp)*fy;}}}
    ox.putImageData(od,0,0);return out;
  }

  function picker(PH,o){
    o=o||{};const cv=o.canvas,boxEl=o.box,col=o.color||'#ff48b0',pad=o.pad||26;
    const Z={s:1,x:0,y:0};let lastImg=null;
    const rel=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
    function draw(){
      const box=boxEl.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
      if(!box.width||!box.height)return;
      cv.width=Math.round(box.width*dpr);cv.height=Math.round(box.height*dpr);
      const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,box.width,box.height);
      if(!PH.img)return;
      if(PH.img!==lastImg){lastImg=PH.img;Z.s=1;Z.x=Z.y=0;}
      const k0=Math.min((box.width-2*pad)/PH.img.width,(box.height-2*pad)/PH.img.height),cx=box.width/2,cy=box.height/2,k=k0*Z.s;
      PH.k=k;PH.ox=cx+((box.width-PH.img.width*k0)/2-cx)*Z.s+Z.x;PH.oy=cy+((box.height-PH.img.height*k0)/2-cy)*Z.s+Z.y;
      x.imageSmoothingQuality='high';
      x.drawImage(PH.img,PH.ox,PH.oy,PH.img.width*k,PH.img.height*k);
      const P=PH.q.map(([a,b])=>[PH.ox+a*k,PH.oy+b*k]);
      x.save();x.beginPath();x.rect(0,0,box.width,box.height);x.moveTo(P[0][0],P[0][1]);for(let i=3;i>=0;i--)x.lineTo(P[i][0],P[i][1]);x.closePath();x.fillStyle='rgba(0,0,0,.5)';x.fill('evenodd');x.restore();
      x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.strokeStyle=col;x.lineWidth=2;x.stroke();
      P.forEach((p,i)=>{x.beginPath();x.arc(p[0],p[1],i?14:17,0,Math.PI*2);x.fillStyle='rgba(255,255,255,.9)';x.fill();x.lineWidth=2.5;x.strokeStyle=col;x.stroke();x.beginPath();x.arc(p[0],p[1],3,0,Math.PI*2);x.fillStyle=col;x.fill();});
      if(PH.drag>=0){ /* loupe */
        const q=PH.q[PH.drag],R=52,z=3,lx=P[PH.drag][0]<box.width/2?box.width-R-10:R+10,ly=R+10;
        x.save();x.beginPath();x.arc(lx,ly,R,0,Math.PI*2);x.clip();x.fillStyle='#fff';x.fillRect(lx-R,ly-R,2*R,2*R);
        x.drawImage(PH.img,q[0]-R/z/k,q[1]-R/z/k,2*R/z/k,2*R/z/k,lx-R,ly-R,2*R,2*R);x.restore();
        x.beginPath();x.arc(lx,ly,R,0,Math.PI*2);x.lineWidth=3;x.strokeStyle=col;x.stroke();
        x.beginPath();x.moveTo(lx-12,ly);x.lineTo(lx+12,ly);x.moveTo(lx,ly-12);x.lineTo(lx,ly+12);x.lineWidth=1.5;x.stroke();
      }
      if(o.onDraw)o.onDraw();
    }
    const toImg=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left-PH.ox)/PH.k,(e.clientY-r.top-PH.oy)/PH.k];};
    function moveTo(e){
      if(PH.drag<0||!PH.img)return;const p=toImg(e);
      PH.q[PH.drag]=[Math.max(0,Math.min(PH.img.width,p[0])),Math.max(0,Math.min(PH.img.height,p[1]))];draw();
    }
    function zoom(f,m){
      const r=cv.getBoundingClientRect(),c=[r.width/2,r.height/2];
      const s=Math.max(1,Math.min(25,Z.s*f));f=s/Z.s;
      Z.x=(m[0]-c[0])-((m[0]-c[0])-Z.x)*f;Z.y=(m[1]-c[1])-((m[1]-c[1])-Z.y)*f;Z.s=s;if(s===1)Z.x=Z.y=0;draw();
    }
    const pts=new Map();let last=null,tapT=0,tapQ=null,panning=false,start=null,moved=0;
    cv.addEventListener('pointerdown',e=>{
      if(!PH.img)return;
      try{cv.setPointerCapture(e.pointerId);}catch(_){}
      pts.set(e.pointerId,rel(e));last=null;
      if(pts.size>=2){PH.drag=-1;panning=false;tapT=0;return;}
      const now=Date.now();
      if(tapQ&&now-tapT<350){          /* 2e appui rapide = double-clic / double-tap */
        PH.q=tapQ;tapT=0;tapQ=null;PH.drag=-1;panning=false;
        if(Z.s>1){Z.s=1;Z.x=Z.y=0;draw();}else if(o.onValidate){o.onValidate();}else draw();
        return;
      }
      tapT=now;tapQ=PH.q.map(p=>p.slice());start=rel(e);moved=0;
      const p=toImg(e);let bi=0,bb=Infinity;
      PH.q.forEach((q,i)=>{const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bb){bb=d;bi=i;}});
      const near=bb<=(40/PH.k)**2;
      if(!near&&Z.s>1){panning=true;PH.drag=-1;return;}
      panning=false;PH.drag=bi;if(!near)moveTo(e);else draw();
    });
    cv.addEventListener('pointermove',e=>{
      if(!pts.has(e.pointerId))return;
      const prev=pts.get(e.pointerId),cur=rel(e);pts.set(e.pointerId,cur);
      if(start)moved=Math.max(moved,Math.hypot(cur[0]-start[0],cur[1]-start[1]));
      if(pts.size>=2){
        const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
        if(last){Z.x+=m[0]-last.m[0];Z.y+=m[1]-last.m[1];if(last.d>0)zoom(d/last.d,m);else draw();}
        last={d,m};return;
      }
      if(panning){if(Z.s>1){Z.x+=cur[0]-prev[0];Z.y+=cur[1]-prev[1];draw();}return;}
      moveTo(e);
    });
    const up=e=>{pts.delete(e.pointerId);last=null;if(!pts.size){panning=false;if(PH.drag>=0){PH.drag=-1;draw();}if(moved>6){tapT=0;tapQ=null;}}};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,rel(e));},{passive:false});
    cv.addEventListener('dblclick',e=>e.preventDefault());

    function reset(m){const w=PH.img.width,h=PH.img.height;PH.q=[[w*m,h*m],[w*(1-m),h*m],[w*(1-m),h*(1-m)],[w*m,h*(1-m)]];}
    /* dir > 0 : quart de tour à droite ; dir < 0 : à gauche. L'ordre des coins reste haut-gauche, haut-droite, bas-droite, bas-gauche. */
    function rotate(dir){
      dir=dir||1;const s=PH.img,c=document.createElement('canvas');c.width=s.height;c.height=s.width;const x=c.getContext('2d');
      if(dir>0){x.translate(c.width,0);x.rotate(Math.PI/2);}else{x.translate(0,c.height);x.rotate(-Math.PI/2);}
      x.drawImage(s,0,0);const W=s.width,H=s.height;
      PH.q=PH.q.map(([px,py])=>dir>0?[H-py,px]:[py,W-px]);
      PH.q=dir>0?[PH.q[3],PH.q[0],PH.q[1],PH.q[2]]:[PH.q[1],PH.q[2],PH.q[3],PH.q[0]];
      PH.img=c;draw();
    }
    window.addEventListener('resize',()=>{if(PH.img&&boxEl.getBoundingClientRect().width)draw();});
    return {draw,reset,rotate,resetZoom(){Z.s=1;Z.x=Z.y=0;}};
  }
  return {warp,size,picker};
})();
