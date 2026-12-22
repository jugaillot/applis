'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : ctLater, ctFlush, ctDxy */
$('#ctType').addEventListener('click',e=>{const b=e.target.closest('[data-ct]');if(!b)return;S.ct.type=b.dataset.ct;ctSave();ctSyncPanel();});
$('#fillSec').addEventListener('click',e=>{const b=e.target.closest('.icos button');if(!b)return;const k=b.closest('[data-ctk]').dataset.ctk;S.ct[S.ct.type][k]=b.dataset.v;ctSave();
  const ol=ctCurrent();if(ol){ol.data.outline[k]=b.dataset.v;ctRebuild(ol);commit();}ctSyncPanel();});
/* temporisation : plusieurs clics de suite sur les flèches ne recalculent le contour qu'une fois, juste après le dernier */
function ctLater(fn){clearTimeout(ctLater.t);ctLater.f=fn;ctLater.t=setTimeout(()=>{ctLater.f=null;fn();},450);}
function ctFlush(){if(ctLater.f){clearTimeout(ctLater.t);const f=ctLater.f;ctLater.f=null;f();}}
function ctDxy(){const o=S.ct[S.ct.type];o.dx=parseFloat($('#ctDx').value)||0;o.dy=parseFloat($('#ctDy').value)||0;ctSave();const ol=ctCurrent();if(ol){ol.data.outline.dx=o.dx;ol.data.outline.dy=o.dy;ctRebuild(ol);commit();}}
['ctDx','ctDy'].forEach(id=>{$('#'+id).addEventListener('input',()=>ctLater(ctDxy));$('#'+id).addEventListener('change',()=>ctLater(ctDxy));$('#'+id).addEventListener('blur',ctFlush);});
['input','change'].forEach(ev=>$('#ctW').addEventListener(ev,()=>ctLater(ctApply)));$('#ctW').addEventListener('blur',ctFlush);
