/* « Transférer vers… » : si des objets sont sélectionnés, seuls ces objets partent (Vecto, Paysage ; CAD a son option onlySel).
   AtelierSelExport.only(sel, layers, fn) : retire un instant du document tout ce qui n'est pas la sélection (ni un groupe qui la contient),
   exécute fn() (qui fabrique le SVG), puis remet chaque objet à sa place exacte. */
const AtelierSelExport=(function(){
  function only(sel,layers,fn){
    const keep=new Set();
    (sel||[]).forEach(it=>{for(let n=it;n;n=n.parent)keep.add(n);});
    const out=[];
    layers.forEach(l=>{l.children.slice().forEach((c,i)=>{if(!keep.has(c))out.push({c,parent:l,i});});});
    out.forEach(o=>o.c.remove());
    try{return fn();}
    finally{out.sort((a,b)=>a.i-b.i).forEach(o=>o.parent.insertChild(Math.min(o.i,o.parent.children.length),o.c));}
  }
  return {only};
})();
