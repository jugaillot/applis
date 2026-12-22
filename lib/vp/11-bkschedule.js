'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : bkSchedule, bkLayerChanged, bkCycleLayer, bkCancel */
function bkSchedule(){if(!BK.pending)return;clearTimeout(BK.timer);BK.timer=setTimeout(async()=>{await busy('Nouvel aperçu…');try{await bkShow();}catch(e){if(e&&e.abort){bkCancel();}else console.error(e);}await busy();},200);}
/* pot : changer le calque du remplissage (flèches ← →, ou clic sur un calque), même pendant l'aperçu */
function bkLayerChanged(){
  const name=typeof ROLE_NAME!=='undefined'?ROLE_NAME[activeRole]:(activeLayer&&activeLayer.name);
  const pd=BK.pending;
  if(pd){const c=bkColor();if(c)pd.col=c;}
  bkCursorUpd();
  $('#hint').textContent='Remplissage dans le calque « '+name+' »'+(pd?' · Valider (Entrée) pour l’appliquer':'')+' · ← → : changer de calque';
}
function bkCycleLayer(dir){
  if(typeof setRole==='function'){const order=['blanc','couleur','aqua'];let i=order.indexOf(activeRole);i=(i+dir+order.length)%order.length;setRole(order[i]);}
  else{const ls=userLayers();if(!ls.length)return;let i=ls.indexOf(activeLayer);i=(i+dir+ls.length)%ls.length;setActive(ls[i]);}
  ensureLayer();renderLayers();bkLayerChanged();
}
function bkCancel(){const pd=BK.pending;if(pd&&pd.edit&&pd.edit.parent){pd.edit.visible=true;fillCache=null;}BK.pending=null;bkClearPreview();renderToolBar(S.tool);P.view.update();}
