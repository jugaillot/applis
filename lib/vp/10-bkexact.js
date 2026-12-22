'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : bkExact */
async function bkExact(cp,pd,mask,tok){
  const C=pd.C,fb=cp.bounds,pts=[];
  // quelques points de la zone, pour reconnaître une forme qui l'entoure (fond, grande zone blanche) : celle-là, on ne la retire pas
  for(let k=0,p=0;k<C.n&&pts.length<12;k+=Math.max(1,Math.floor(C.n/4000))){if(mask[k]){const x=k%C.cw,y=(k-x)/C.cw;pts.push(new P.Point(C.ox+(x+.5)/C.ppm,C.oy+(y+.5)/C.ppm));k+=Math.floor(C.n/12);}}
  const leaves=[];const add=p=>{if(!(p instanceof P.Path||p instanceof P.CompoundPath))return;if(typeof isOutline==='function'&&isOutline(p))return;if(!p.visible||!p.parent)return;if(!p.strokeBounds.intersects(fb))return;leaves.push(p);};
  pd.scope.forEach(it=>leafPaths(it).forEach(add));
  userLayers().forEach(l=>l.getItems({match:it=>it.name==='Remplissage'&&!(it.data&&it.data.sys)}).forEach(it=>{if(!pd.scope.some(s=>s===it||s.isAncestor(it)))add(it);}));
  let res=cp;
  let kk=0;
  for(const p of leaves){if(++kk%10===0)await stepCheck(tok);
    const filled=p.fillColor&&(p.closed||p instanceof P.CompoundPath);
    if(filled&&p.bounds.contains(fb)&&pts.some(q=>p.contains(q)))continue;
    const shapes=[];if(filled)shapes.push(p);
    if(p.strokeColor&&p.strokeWidth>0){const s=strokeToShape(p,true);if(s){if(s.parent)s.remove();shapes.push(s);}}
    for(const sh of shapes){try{const r=res.subtract(sh,{insert:false});if(r)res=r;}catch(e){}}
  }
  // on ne garde que les morceaux qui sont bien dans la zone (pas les miettes passées de l'autre côté d'un trait fin)
  const parts=bkSplit(res).filter(z=>{const ip=z.firstChild&&z.firstChild.interiorPoint;if(!ip)return false;const x=Math.floor((ip.x-C.ox)*C.ppm),y=Math.floor((ip.y-C.oy)*C.ppm);
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<C.cw&&yy<C.ch&&mask[yy*C.cw+xx])return true;}return false;});
  if(!parts.length)return cp;
  return new P.CompoundPath({insert:false,fillRule:'evenodd',children:parts.flatMap(z=>z.removeChildren())});
}
