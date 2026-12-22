'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : pfSync, cmdTargets, onTargets, cmd, align, setGeo, runHeavy */
PF.islands=function(c){
  const kids=c.children.slice();if(kids.length<2)return[c];
  const big=kids.reduce((a,b)=>Math.abs(b.area)>Math.abs(a.area)?b:a);const outer=kids.filter(k=>k.clockwise===big.clockwise);
  if(outer.length<2)return[c];
  const groups=outer.map(o=>({o,h:[]}));
  kids.filter(k=>!outer.includes(k)).forEach(h=>{const pt=h.interiorPoint;const own=groups.filter(g=>g.o.contains(pt)).sort((a,b)=>Math.abs(a.o.area)-Math.abs(b.o.area))[0];if(own)own.h.push(h);});
  return groups.map(g=>{const cp=new P.CompoundPath({insert:false});cp.addChildren([g.o.clone({insert:false}),...g.h.map(h=>h.clone({insert:false}))]);cp.style=c.style;return cp;});
};
function pfSync(){const box=document.getElementById('pfBox');if(!box)return;const n=new Set(cmdTargets().map(topOf).filter(Boolean)).size;box.hidden=n<2;}
document.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{try{pathfinder(b.dataset.pf);}catch(e){console.error(e);alert('Opération impossible : '+(e.message||e));}});

function cmdTargets(){if(S.tool==='direct'&&typeof movableSelection==='function'){const t=movableSelection();if(t.length)return t;}return sel;}
function onTargets(fn){const T=cmdTargets();if(T===sel)return fn();const keep=sel;sel=T;try{return fn();}finally{if(sel===T){sel=keep;}syncPanel();drawUI();if(S.tool==='direct')T.forEach(i=>{if(i.parent)i.selected=true;});}}
function cmd(name){return onTargets(()=>cmd0(name));}
function align(kind){return onTargets(()=>align0(kind));}
function setGeo(k,v){return onTargets(()=>setGeo0(k,v));}
/* opération lourde : sablier, Échap pour l'arrêter (tout revient comme avant) */
async function runHeavy(msg,fn){await busy(msg);BUSY.dirty=true;const tok=ABORT.n;try{await fn(tok);}catch(e){if(!(e&&e.abort)){console.error(e);alert('Opération impossible : '+(e.message||e));}}finally{await busy();}}
