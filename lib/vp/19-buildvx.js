'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : buildVx, vxColors */
function buildVx(shapes,whites,opts){
  const g=new P.Group({name:opts.name||'Dessin'});
  const black=new P.Color(opts.black||'#000000'),white=new P.Color(opts.white||'#ffffff');
  if(opts.blanc&&whites.length){
    const z=new P.Group({name:'Zones blanches'});
    if(opts.mode==='one')z.addChild(new P.CompoundPath({pathData:whites.map(s=>s.d).join(''),fillColor:white,insert:false}));
    else whites.forEach(s=>z.addChild(new P.Path({pathData:s.d,fillColor:white,insert:false})));
    g.addChild(z);
  }
  const t=new P.Group({name:'Traits'});
  if(opts.mode==='one')t.addChild(new P.CompoundPath({pathData:shapes.map(s=>s.d).join(''),fillRule:'evenodd',fillColor:black,insert:false}));
  else shapes.forEach(s=>{const cp=new P.CompoundPath({pathData:s.d,fillRule:'evenodd',fillColor:black,insert:false});t.addChild(cp.children.length===1?(()=>{const c=cp.firstChild;c.fillColor=black;c.fillRule='evenodd';return c;})():cp);});
  g.addChild(t);
  // pixels de calcul → pixels de l'image d'origine
  g.transform(new P.Matrix().scale(1/opts.scale,new P.Point(0,0)));
  g.data.vx={src:opts.src||null,params:opts.params,mode:opts.mode,m:[1,0,0,1,0,0]};
  return g;
}
function vxColors(item){
  const out={};
  const find=(name)=>{const sub=item.children&&item.children.find(c=>c.name===name);if(!sub)return null;const leaf=leafPaths(sub)[0];return leaf&&leaf.fillColor?colorHex(leaf.fillColor):null;};
  out.black=find('Traits');out.white=find('Zones blanches');
  if(!out.black){const l=leafPaths(item).find(p=>p.fillColor&&colorHex(p.fillColor)!=='#ffffff');if(l)out.black=colorHex(l.fillColor);}
  return out;
}
