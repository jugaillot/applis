'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : ABORT, tick, abortErr, stepCheck, BUSY, busyRevert, busy, f1, cv, view, pageLayer, pageRect… */
const ABORT={n:0};const tick=()=>new Promise(r=>setTimeout(r,0));
function abortErr(){const e=new Error('arrêté');e.abort=true;return e;}
async function stepCheck(tok){await tick();if(tok!=null&&tok!==ABORT.n)throw abortErr();}
/* Échap pendant un calcul : tout s'arrête et le document revient à son état d'avant */
const BUSY={on:false,undo:0,last:null,abort:false};
function busyRevert(){
  if(window.BK&&BK.pending)bkCancel();
  if((S.undo.length>BUSY.undo||BUSY.dirty)&&BUSY.last){restore(BUSY.last);lastSnap=BUSY.last;S.undo.length=BUSY.undo;S.redo=[];setSel([]);renderLayers();scheduleAutosave();}
  $('#hint').textContent='Arrêté : rien n’a été modifié';
}
const busy=msg=>{const b=$('#busy');
  if(msg){if(!BUSY.on){BUSY.on=true;BUSY.undo=S.undo.length;BUSY.last=lastSnap;BUSY.abort=false;BUSY.dirty=false;}b.textContent=BUSY.abort?'Arrêt…':msg+'   ·   Échap : arrêter';b.hidden=false;}
  else{b.hidden=true;if(BUSY.on){BUSY.on=false;if(BUSY.abort){BUSY.abort=false;try{busyRevert();}catch(e){console.error(e);}}BUSY.dirty=false;}}
  document.documentElement.classList.toggle('wait-busy',!!msg);return new Promise(r=>setTimeout(r,30));};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&BUSY.on){e.preventDefault();e.stopImmediatePropagation();BUSY.abort=true;ABORT.n++;$('#busy').textContent='Arrêt…';}},true);
const f1=v=>Math.round(v*10)/10;

/* ---------- paper ---------- */
const cv=$('#cv');
P.setup(cv);
const view=P.view;
const pageLayer=P.project.activeLayer;pageLayer.name='__page';
let pageRect=null;
const uiLayer=new P.Layer({name:'__ui'});
function isSys(l){return l===pageLayer||l===uiLayer||(!!l&&(l.name==='__prev'||l.name==='__pvmask'||l.name==='__canvas'));}
function userLayers(){return P.project.layers.filter(l=>!isSys(l));}
let activeLayer=null;
function newLayer(name){const l=new P.Layer({name:name||('Calque '+(userLayers().length+1))});l.insertBelow(uiLayer);activeLayer=l;return l;}
