'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : doOffset */
$('#bRevec').onclick=openRevec;
/* décaler : agrandit (+) ou réduit (−) les formes d'un nombre de mm */
function doOffset(){
  const d=parseFloat($('#ofsV').value);if(!d||!window.ClipperLib)return;
  const T=cmdTargets().filter(t=>t&&t.parent);const leaves=[...new Set(T.flatMap(t=>leafPaths(t)))].filter(p=>(p instanceof P.Path||p instanceof P.CompoundPath)&&!isOutline(p)&&!(p.data&&p.data.sys)&&p.parent);
  if(!leaves.length){alert('Sélectionne d’abord une forme.');return;}
  const C=ClipperLib,out=[];let skip=0;
  leaves.forEach(p=>{const L=cpLeaf(p);if(!L.closed.length){skip++;return;}
    const co=new C.ClipperOffset(4,10);co.AddPaths(cpRegion(L.closed,p.fillRule==='evenodd'),C.JoinType.jtRound,C.EndType.etClosedPolygon);const res=new C.Paths();co.Execute(res,d*CPK);
    const sh=cpToPaper(res);
    if(!sh){p.remove();return;}// réduit jusqu'à disparaître
    sh.style=p.style;sh.name=p.name;sh.data=Object.assign({},p.data||{});delete sh.data.cuid;delete sh.data.outline;
    sh.insertAbove(p);p.remove();out.push(sh);});
  if(out.length||leaves.length>skip){setSel(out);commit();}
  if(skip)$('#hint').textContent='Les tracés ouverts (lignes) ne sont pas décalés.';
}
$('#bOfs').onclick=doOffset;$('#ofsV').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doOffset();}});
$('#vxOk').onclick=()=>{$('#vxDlg').close();vxPlace();};
