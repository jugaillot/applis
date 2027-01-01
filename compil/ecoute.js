/* Mode Lecture de l'appli PDF : « Écouter » — lit le texte du PDF avec les voix de l'appareil, phrase par phrase */
(function(){
'use strict';
const $=s=>document.querySelector(s),SY=window.speechSynthesis,btn=$('#rdTts'),bar=$('#rdTtsBar');
if(!btn||!bar)return;
if(!SY){btn.hidden=true;return;}
const E={on:false,paused:false,p:0,s:0,list:[],tok:0,u:null};
const KEY='atelier.pdf.ecoute';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return{};}};
const store=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}};
const docKey=()=>tabBase()||'Document';
const setPref=(k,v)=>{const o=load();o['_'+k]=v;store(o);};

/* texte d'une page découpé en phrases ; a / b = position en caractères non blancs (pour retrouver les mots sur la page) */
async function sentences(i){
  const p=S.pages[i];if(!p||p.blank)return[];const f=S.files.get(p.fileId);if(!f||f.type!=='pdf')return[];
  const page=await f.doc.getPage(p.index+1),tc=await page.getTextContent();
  let raw='';for(const it of tc.items){if(typeof it.str!=='string')continue;raw+=it.str+(it.hasEOL?'\n':'');}
  const lines=raw.split('\n');let txt='',map=[],n=0;
  lines.forEach((l,li)=>{const t=l.trim(),skip=/^\d{1,4}$/.test(t);
    const cut=/\p{L}-$/u.test(t)&&/^\p{Ll}/u.test((lines[li+1]||'').trim());
    let k=0;const nb=l.replace(/\s/g,'').length;
    for(const c of l){const sp=/\s/.test(c);
      if(!skip&&!(cut&&!sp&&k===nb-1)){if(!sp){txt+=c;map.push(n);}else if(txt&&!/ $/.test(txt)){txt+=' ';map.push(n);}}
      if(!sp){n+=c.length;k++;}}
    if(!skip&&!cut&&txt&&!/ $/.test(txt)){txt+=' ';map.push(n);}});
  const out=[],push=(a,b)=>{while(a<b&&txt[a]===' ')a++;while(b>a&&txt[b-1]===' ')b--;if(b<=a)return;const t=txt.slice(a,b);if(!/[\p{L}\p{N}]/u.test(t))return;out.push({t,a:map[a],b:map[b-1]+1});};
  const cutLong=(a,b)=>{while(b-a>220){const s=txt.slice(a,a+220);let c=Math.max(s.lastIndexOf(', '),s.lastIndexOf('; '),s.lastIndexOf(': '));if(c<60)c=s.lastIndexOf(' ');if(c<1)c=219;push(a,a+c+1);a+=c+1;}push(a,b);};
  const re=/[.!?…]+[»")\]]*(?= |$)/g;let a=0,m;
  while((m=re.exec(txt))){const b=m.index+m[0].length;cutLong(a,b);a=b;}
  cutLong(a,txt.length);return out;
}

/* surbrillance de la phrase lue */
function unmark(){document.querySelectorAll('#rdr .tts').forEach(e=>e.remove());}
function mark(){
  unmark();if(!E.on)return;const R=window.__rdT.RD,wr=R.wl[E.p],s=E.list[E.s];if(!wr||!s||!wr._tl)return;
  const w=document.createTreeWalker(wr._tl,NodeFilter.SHOW_TEXT),rg=document.createRange();let node,n=0,st=false,en=false;
  while(!en&&(node=w.nextNode())){const d=node.data;for(let i=0;i<d.length;i++){if(/\s/.test(d[i]))continue;
    if(!st&&n>=s.a){rg.setStart(node,i);st=true;}n++;if(st&&n>=s.b){rg.setEnd(node,i+1);en=true;break;}}}
  if(!st||!en)return;const b=wr.getBoundingClientRect();let top=null,bot=0;
  for(const c of rg.getClientRects()){if(c.width<1||c.height<2||(c.width>b.width*.97&&c.height>b.height*.9))continue;
    const d=document.createElement('div');d.className='tts';d.style.cssText='left:'+(c.left-b.left)+'px;top:'+(c.top-b.top)+'px;width:'+c.width+'px;height:'+c.height+'px';wr.appendChild(d);
    if(top===null||c.top<top)top=c.top;if(c.bottom>bot)bot=c.bottom;}
  const sc=$('#rdScroll'),v=sc.getBoundingClientRect();if(top!==null&&(top<v.top+10||bot>v.bottom-30))sc.scrollTop+=top-v.top-80;
}

/* voix */
const score=v=>(/^fr/i.test(v.lang)?100:0)+(/fr[-_]FR/i.test(v.lang)?5:0)+(/natural/i.test(v.name)?30:/online|premium|enhanced/i.test(v.name)?20:/google/i.test(v.name)?10:0);
const voices=()=>{const all=SY.getVoices(),fr=all.filter(v=>/^fr/i.test(v.lang||'')||/fran[cç]ais|french/i.test(v.name||''));return (fr.length?fr:all).slice();};
const sortV=a=>a.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));
const voice=()=>{const v=sortV(voices()),n=load()._voix;return v.find(x=>x.name===n)||v[0]||null;};
/* voix embarquée (Piper, siwis) : téléchargée une fois (~60 Mo), gardée sur l'appareil, ne dépend pas des voix du téléphone */
const PV='fr_FR-siwis-medium',PVN='piper';
let PL=null,PS=null,PA=null,PC=new Map(),PBUSY=false;
const usePiper=()=>load()._voix===PVN;
function pstat(t){let e=$('#ttsPst');if(!e){e=document.createElement('span');e.id='ttsPst';e.style.cssText='font-size:12px;color:#77756f';$('#ttsVoice').parentNode.appendChild(e);}e.textContent=t||'';}
let PSTAGE='',PW=null,PN=0,PP=new Map(),PREADY=false;
function pworker(){
  if(PW)return PW;
  PW=new Worker('../lib/piper/worker.js',{type:'module'});
  PW.onmessage=e=>{const m=e.data;
    if(m.prog!==undefined){pstat('Téléchargement de la voix… '+m.prog+' %');return;}
    const q=PP.get(m.id);if(!q)return;PP.delete(m.id);m.err?q.rej(new Error(m.err)):q.res(m.buf||m.res);};
  PW.onerror=e=>{const er=new Error('le moteur de voix ne démarre pas ('+(e.message||'erreur inconnue')+')');PP.forEach(q=>q.rej(er));PP.clear();PW=null;};
  return PW;}
function pcall(type,data,ms){
  return new Promise((res,rej)=>{const id=++PN;PP.set(id,{res,rej});
    const t=ms?setTimeout(()=>{if(PP.delete(id))rej(new Error('pas de réponse après '+Math.round(ms/1000)+' s'));},ms):0;
    const w=pworker();w.postMessage(Object.assign({id,type},data||{}));
    const q=PP.get(id);if(q){const r0=q.res,j0=q.rej;q.res=v=>{clearTimeout(t);r0(v);};q.rej=x=>{clearTimeout(t);j0(x);};}});}
async function pready(){
  if(PREADY)return;
  PSTAGE='recherche de la voix sur l’appareil';
  const done=(await pcall('stored',{},20000).catch(()=>[])).includes(PV),asked=load()._pvok===1;
  if(!done&&!asked&&!confirm('Télécharger la voix embarquée (environ 60 Mo, une seule fois, puis gardée sur le téléphone) ?\n\nConnecte-toi en Wi-Fi si possible.'))throw new Error('annulé');
  setPref('pvok',1);
  PSTAGE='téléchargement / démarrage de la voix';
  pstat(done?'Démarrage de la voix…':'Téléchargement de la voix… 0 %');
  await pcall('init',{voice:PV},600000);
  PREADY=true;PSTAGE='';pstat('');}
async function psynth(t){
  await pready();PSTAGE='synthèse d’une phrase';
  const buf=await pcall('predict',{text:t},90000);PSTAGE='';
  return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));}
function pstop(){try{if(PA){PA.onended=null;PA.onerror=null;PA.pause();PA=null;}}catch(e){}}
function pfallback(msg){setPref('voix','');try{if(PW){PW.terminate();PW=null;}PREADY=false;PP.clear();}catch(e){}pstat('');fillVoices();toast&&toast(msg);}
async function speakPiper(tok){
  const s=E.list[E.s];lastSpeak=Date.now();ui();remember();mark();PBUSY=true;
  try{
    let url=PC.get(s.t);PC.delete(s.t);
    if(!url)url=await psynth(s.t);
    if(tok!==E.tok){URL.revokeObjectURL(url);PBUSY=false;return;}
    const a=new Audio(url);PA=a;a.playbackRate=+$('#ttsRate').value||1;
    a.onended=()=>{URL.revokeObjectURL(url);if(tok!==E.tok)return;PBUSY=false;E.s++;speak();};
    a.onerror=()=>{PBUSY=false;if(tok!==E.tok)return;lastSpeak=0;};
    await a.play();lastSpeak=Date.now();PBUSY=false;
    /* on prépare la phrase suivante pendant que celle-ci est lue */
    const nx=E.list[E.s+1];if(nx&&!PC.has(nx.t)){PC.set(nx.t,null);psynth(nx.t).then(u=>{if(tok===E.tok)PC.set(nx.t,u);else URL.revokeObjectURL(u);}).catch(()=>PC.delete(nx.t));}
  }catch(e){
    PBUSY=false;if(tok!==E.tok)return;
    if(String(e&&e.message)==='annulé'){pfallback('Voix embarquée non téléchargée : voix du téléphone remise.');}
    else{console.error(e);const m=String(e&&(e.message||e)).slice(0,300);pfallback('La voix embarquée n’a pas pu démarrer. Voix du téléphone remise.');alert('Voix embarquée — échec à l’étape : '+PSTAGE+'\n\n'+m+'\n\n(Envoie-moi une capture de ce message.)');}
    E.tok++;speak();}
}
function fillVoices(){const sel=$('#ttsVoice'),v=sortV(voices()),cur=voice();sel.innerHTML='';
  {const o=document.createElement('option');o.value=PVN;o.textContent='★ Voix embarquée · Siwis (téléchargement ~60 Mo)';o.selected=usePiper();sel.appendChild(o);}
  v.forEach(x=>{const o=document.createElement('option');o.value=x.name;o.textContent=x.name.replace(/^Microsoft /,'').replace(/ Online \(Natural\)/,' (naturelle)')+' · '+x.lang;o.selected=!usePiper()&&cur&&x.name===cur.name;sel.appendChild(o);});
  sel.hidden=false;}
if(SY.addEventListener)SY.addEventListener('voiceschanged',fillVoices);

/* lecture en arrière-plan / écran éteint : un son silencieux en boucle garde la page « en lecture » pour le téléphone,
   et les commandes de la notification (pause, phrase précédente / suivante) passent par Media Session */
let KA=null;
function silentWav(){const sr=8000,n=sr,b=new ArrayBuffer(44+n*2),d=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i));};
  w(0,'RIFF');d.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)d.setInt16(44+i*2,(i%2?3:-3),true);   /* bruit inaudible : un silence parfait est ignoré par certains téléphones */
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}));}
function keepAlive(on){
  try{if(on){if(!KA){KA=new Audio(silentWav());KA.loop=true;KA.volume=.05;}KA.play().catch(()=>{});}else if(KA)KA.pause();}catch(e){}
  const ms=navigator.mediaSession;if(!ms)return;
  try{if(on){ms.metadata=new MediaMetadata({title:docKey(),artist:'Lecture — page '+(E.p+1),album:'Atelier PDF'});}ms.playbackState=on?'playing':(E.on?'paused':'none');}catch(e){}}
function mediaKeys(){const ms=navigator.mediaSession;if(!ms)return;
  const set=(a,f)=>{try{ms.setActionHandler(a,f);}catch(e){}};
  set('play',()=>{if(E.on&&E.paused)$('#ttsPlay').click();});set('pause',()=>{if(E.on&&!E.paused)$('#ttsPlay').click();});
  set('previoustrack',()=>step(-1));set('nexttrack',()=>step(1));set('stop',()=>stop());}
/* si le téléphone a coupé la voix en arrière-plan : on relance la phrase en cours (au retour sur l'appli, et toutes les 3 s) */
let lastSpeak=0;
function watchdog(){if(!E.on||E.paused)return;
  if(usePiper()){if(PBUSY)return;if(PA&&!PA.paused&&!PA.ended){lastSpeak=Date.now();return;}if(Date.now()-lastSpeak>6000)speak();return;}
  if(SY.paused)SY.resume();
  if(!SY.speaking&&!SY.pending&&Date.now()-lastSpeak>4000)speak();}
setInterval(watchdog,2000);
document.addEventListener('visibilitychange',()=>{remember();if(!document.hidden)watchdog();});
function remember(){const o=load();o[docKey()]={p:E.p,s:E.s};store(o);}
function ui(){$('#ttsPlay').textContent=E.paused?'▶ Lecture':'⏸ Pause';btn.classList.toggle('primary',E.on);keepAlive(E.on&&!E.paused);}
function hush(){E.tok++;E.u=null;SY.cancel();pstop();PBUSY=false;PC.forEach(u=>{if(u)URL.revokeObjectURL(u);});PC.clear();}
async function speak(){
  hush();if(!E.on||E.paused){ui();return;}const tok=E.tok;lastSpeak=Date.now();
  /* page suivante quand la page est finie (les pages sans texte sont sautées) */
  while(E.s>=E.list.length){if(E.p>=S.pages.length-1){stop();toast&&toast('Fin du document.');return;}
    E.p++;E.s=0;const l=await sentences(E.p);if(tok!==E.tok)return;E.list=l;if(l.length)window.__rdT.go(E.p);}
  if(usePiper()){speakPiper(tok);return;}
  const s=E.list[E.s],u=new SpeechSynthesisUtterance(s.t),v=voice();if(v){u.voice=v;u.lang=v.lang;}else u.lang='fr-FR';
  u.rate=+$('#ttsRate').value||1;
  u.onend=()=>{if(tok!==E.tok)return;E.s++;speak();};
  u.onerror=e=>{if(tok!==E.tok||e.error==='interrupted'||e.error==='canceled')return;if(document.hidden){lastSpeak=0;return;}stop();toast&&toast('La voix ne répond pas sur cet appareil.');};
  E.u=u;lastSpeak=Date.now();ui();remember();mark();setTimeout(()=>{if(tok===E.tok){lastSpeak=Date.now();SY.speak(u);setTimeout(()=>{if(tok===E.tok)mark();},600);}},60);
}
async function from(p,s){
  hush();E.on=true;E.paused=false;const tok=E.tok;E.p=p;E.s=s;const l=await sentences(p);if(tok!==E.tok)return;E.list=l;
  if(!l.length){let q=p+1,l2=[];while(q<S.pages.length){l2=await sentences(q);if(tok!==E.tok)return;if(l2.length)break;q++;}
    if(!l2.length){stop();alert('Aucun texte à lire à partir de cette page. Un PDF scanné doit d’abord être passé en reconnaissance de texte (OCR).');return;}
    E.p=q;E.s=0;E.list=l2;}
  window.__rdT.go(E.p);setTimeout(()=>{if(tok===E.tok)speak();},250);
}
function stop(){remember();hush();E.on=false;E.paused=false;bar.hidden=true;unmark();ui();}
function start(){
  if(E.on){stop();return;}
  bar.hidden=false;fillVoices();$('#ttsRate').value=String(load()._vitesse||1);
  const cur=window.__rdT.curPage(),last=load()[docKey()],res=$('#ttsResume');
  /* on repart là où la lecture s'était arrêtée (même après fermeture de l'appli) ; le bouton propose la page affichée */
  const ok=last&&last.p<S.pages.length,same=ok&&last.p===cur;res.hidden=!(ok&&!same);
  if(!res.hidden){res.textContent='↪ Depuis la page affichée (p. '+(cur+1)+')';res.onclick=()=>{res.hidden=true;from(cur,0);};}
  if(ok)from(last.p,last.s);else from(cur,0);
}
function step(d){if(!E.on)return;E.s=Math.max(0,E.s+d);E.paused=false;speak();}
btn.onclick=start;
$('#ttsPlay').onclick=()=>{if(!E.on)return;E.paused=!E.paused;if(E.paused){hush();ui();}else speak();};
$('#ttsPrev').onclick=()=>step(-1);$('#ttsNext').onclick=()=>step(1);
$('#ttsStop').onclick=stop;
$('#ttsRate').onchange=e=>{setPref('vitesse',+e.target.value);if(E.on&&!E.paused)speak();};
$('#ttsVoice').onchange=e=>{setPref('voix',e.target.value);if(E.on&&!E.paused)speak();};
$('#ttsRate').addEventListener('change',()=>{if(PA)PA.playbackRate=+$('#ttsRate').value||1;});
/* essayer la voix choisie + aide pour en installer d'autres (un site ne peut pas en ajouter : ce sont les voix de l'appareil) */
$('#ttsTry').onclick=async()=>{if(usePiper()){try{pstop();const u=await psynth('Bonjour, voici un exemple de lecture avec cette voix.');const a=new Audio(u);PA=a;a.play();}catch(e){const m=String(e&&(e.message||e)).slice(0,300);pfallback('La voix embarquée n’a pas pu démarrer.');alert('Voix embarquée — échec à l’étape : '+PSTAGE+'\n\n'+m);}return;}try{SY.cancel();const u=new SpeechSynthesisUtterance('Bonjour, voici un exemple de lecture avec cette voix.'),v=voice();if(v){u.voice=v;u.lang=v.lang}else u.lang='fr-FR';u.rate=+($('#ttsRate').value||1);SY.speak(u)}catch(e){}};
$('#ttsMore').onclick=()=>{const d=document.createElement('dialog');d.style.cssText='max-width:440px;border:0;border-radius:14px;padding:18px 20px;line-height:1.5;font:14px system-ui,sans-serif';
  d.innerHTML='<b style="font-size:16px">Avoir d’autres voix françaises</b><p>Les voix viennent de ton appareil : La Suite affiche toutes celles qui sont installées (' +voices().length+' en ce moment).</p><p><b>Sur ordinateur Windows</b> : ouvre La Suite dans <b>Microsoft Edge</b>. Il propose gratuitement plusieurs voix françaises « naturelles » (France, Belgique, Suisse, Canada), bien moins robotiques.</p><p><b>Sur Android</b> : Paramètres › Système › Langues et saisie › Synthèse vocale › moteur <b>Google</b> › Installer les données vocales › Français : plusieurs voix (I, II, III…) apparaissent ensuite ici.</p><p style="font-size:12px;color:#55534d"><b>Voix vues par ton navigateur</b> ('+SY.getVoices().length+' au total) : '+(SY.getVoices().map(v=>v.name.replace(/</g,'')+' · '+v.lang).join(' ; ')||'aucune')+'</p><p style="color:#77756f">Après l’installation, recharge l’appli : les nouvelles voix s’ajoutent à la liste.</p><div style="text-align:right"><button class="btn" id="vmOk">Fermer</button></div>';
  document.body.appendChild(d);d.querySelector('#vmOk').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.showModal();};
mediaKeys();
window.addEventListener('pagehide',remember);
window.__ecoute={stop,E,sentences};
})();
