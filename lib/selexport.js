/* « Transférer vers… » : si des objets sont sélectionnés, seuls ces objets partent (Vecto, Paysage ; CAD a son option onlySel).
   AtelierSelExport.only(sel, layers, fn) : retire un instant du document tout ce qui n'est pas la sélection (ni un groupe qui la contient),
   exécute fn() (qui fabrique le SVG), puis remet chaque objet à sa place exacte. */
const AtelierSelExport=(function(){
  function only(sel,layers,fn){
    const keep=new Set(),mine=new Set(sel||[]);
    (sel||[]).forEach(it=>{for(let n=it;n;n=n.parent)keep.add(n);});
    const out=[];
    /* un groupe qui contient la sélection mais n'est pas lui-même sélectionné : on n'y garde que ce qui est sélectionné (ou la contient) */
    const walk=(parent)=>{parent.children.slice().forEach((c,i)=>{
      if(!keep.has(c))out.push({c,parent,i});
      else if(!mine.has(c)&&c.children&&c.children.length&&!(c.data&&c.data.tf))walk(c);});};
    layers.forEach(walk);
    out.forEach(o=>o.c.remove());
    try{return fn();}
    finally{out.sort((a,b)=>a.i-b.i).forEach(o=>o.parent.insertChild(Math.min(o.i,o.parent.children.length),o.c));}
  }
  return {only};
})();
