/* Dossiers : mode Diaporama — « ▶ Présenter » (plein écran) et « PDF diaporama ».
   Le document s'écrit comme d'habitude : le titre du document = 1re diapo, chaque titre (# ou ##) ouvre une diapo,
   un saut de page force une nouvelle diapo ; une diapo qui contient une image met le texte à gauche et l'image à droite.
   Les commentaires ne sont jamais montrés. Couleurs et polices = charte du document. */
(function(){
  const SIZE={'16:9':[1280,720],'4:3':[1280,960]};
  const KEY='atelierDossiers.diapo';
  let ratio='16:9';try{const v=localStorage.getItem(KEY);if(SIZE[v])ratio=v;}catch(e){}
  const setRatio=v=>{ratio=v;try{localStorage.setItem(KEY,v);}catch(e){}document.querySelectorAll('.selRat').forEach(s=>s.value=v);};

  /* ---------- découpage du document en diapos ---------- */
  async function build(slug){
    const r=docRec(slug);const {meta,body}=parseDoc(r.raw);const c=withCoul(S.charte,meta);
    const tmp=document.createElement('div');tmp.innerHTML=mdToHtml(body);
    for(const img of tmp.querySelectorAll('img')){
      const src=img.getAttribute('src')||'';const path=S.urlPath.get(src)||(src.startsWith('images/')?src:null);if(!path)continue;
      const u=await imgUrlFor(path);if(u)img.setAttribute('src',u);
    }
    const slides=[{kind:'title',title:meta.titre||'Sans titre',sous:meta.sous_titre||''}];
    let cur=null;const push=()=>{if(cur&&(cur.title||cur.nodes.length))slides.push(cur);cur=null;};
    for(const el of [...tmp.children]){
      const t=el.tagName;
      if(t==='H1'||t==='H2'){push();cur={kind:'body',title:el.innerHTML,nodes:[],sec:t==='H1'};continue;}
      if(el.classList&&el.classList.contains('pgb')){const keep=cur&&cur.title;push();if(keep)cur={kind:'body',title:'',nodes:[],suite:true};continue;}
      if(!cur)cur={kind:'body',title:'',nodes:[]};
      cur.nodes.push(el);
    }
    push();
    /* une section (#) sans contenu = diapo de titre de partie */
    slides.forEach(s=>{if(s.kind==='body'&&s.sec&&!s.nodes.length)s.kind='part';});
    return {slides,meta,c};
  }

  function logoOf(){return (S.logoUrl&&true)?S.logoUrl:'';}

  function slideHtml(s,i,n,deck){
    const T=esc(deck.meta.titre||'');
    const foot=`<div class="ft"><span>${T}</span><span>${i+1} / ${n}</span></div>`;
    if(s.kind==='title'){
      const lg=logoOf();
      return `<div class="sl ttl">${lg?`<img class="lg" src="${lg}" alt="">`:`<div class="nm">${esc(deck.c.nom||'')}</div>`}<div class="bandS"></div><h1>${esc(s.title)}</h1>${s.sous?`<p class="sous">${esc(s.sous)}</p>`:''}</div>`;
    }
    if(s.kind==='part')return `<div class="sl ttl part"><div class="bandS"></div><h1>${s.title}</h1></div>`;
    const box=document.createElement('div');s.nodes.forEach(e=>box.appendChild(e.cloneNode(true)));
    const imgs=[...box.querySelectorAll('img')];let im='';
    imgs.forEach(g=>{im+=g.outerHTML;const p=g.parentElement;g.remove();if(p&&p!==box&&!p.textContent.trim()&&!p.children.length)p.remove();});
    const txt=box.textContent.trim()?box.innerHTML.trim():'';
    const h=s.title?`<h2>${s.title}${s.suite?'':''}</h2>`:'';
    if(im&&txt)return `<div class="sl has-img">${h}<div class="main"><div class="bd">${txt}</div><div class="im">${im}</div></div>${foot}</div>`;
    if(im)return `<div class="sl img-only">${h}<div class="main"><div class="im">${im}</div></div>${foot}</div>`;
    return `<div class="sl">${h}<div class="main"><div class="bd">${txt}</div></div>${foot}</div>`;
  }

  function css(c,W,H){
    const P=c.couleur_principale,S2=c.couleur_secondaire;
    return `
.sl{position:relative;width:${W}px;height:${H}px;box-sizing:border-box;padding:64px 90px 84px 100px;background:#fff;color:${c.couleur_texte};font-family:'${c.police_texte}',system-ui,sans-serif;font-size:var(--fs,40px);line-height:1.35;overflow:hidden;text-align:left}
.sl::before{content:"";position:absolute;left:0;top:0;bottom:0;width:26px;background:${P}}
.sl::after{content:"";position:absolute;left:0;top:0;width:26px;height:30%;background:${S2}}
.sl h1,.sl h2{font-family:'${c.police_titres}',Georgia,serif;color:${P};line-height:1.12;margin:0}
.sl h2{font-size:1.55em;margin:0 0 .55em}
.sl h3{font-size:1.1em;margin:.6em 0 .2em;color:${P}}
.sl p{margin:.25em 0 .5em}
.sl ul,.sl ol{margin:.1em 0;padding-left:1.15em}.sl li{margin:.28em 0}.sl li>ul,.sl li>ol{font-size:.9em}
.sl a{color:${P}}.sl strong{color:${P}}
.sl blockquote{margin:.5em 0;padding:.1em .8em;border-left:6px solid ${S2}}
.sl table{border-collapse:collapse;font-size:.8em}.sl th,.sl td{border:1px solid #ccc;padding:4px 10px}.sl th{background:color-mix(in srgb,${P} 14%,#fff)}
.sl .main{display:block}
.sl.has-img .main{display:grid;grid-template-columns:.85fr 1.15fr;gap:50px;align-items:center}
.sl .im{display:flex;flex-direction:column;gap:18px;align-items:center;justify-content:center}
.sl .im img{max-width:100%;max-height:${H-300}px;object-fit:contain;border-radius:4px}
.sl.img-only .im img{max-height:${H-250}px}
.sl .ft{position:absolute;left:100px;right:60px;bottom:26px;font-size:20px;opacity:.5;display:flex;justify-content:space-between;font-family:'${c.police_texte}',sans-serif;line-height:1}
.sl.ttl{background:${P};color:#fff;padding:0 120px 0 130px;display:flex;flex-direction:column;justify-content:center}
.sl.ttl::before{background:${S2}}.sl.ttl::after{background:rgba(255,255,255,.18);height:100%;left:auto;right:0;width:22%}
.sl.ttl h1{color:#fff;font-size:${H>800?64:58}px;max-width:78%}
.sl.ttl .sous{font-size:34px;opacity:.88;margin:.7em 0 0;max-width:78%}
.sl.ttl .bandS{width:140px;height:10px;background:${S2};margin:0 0 36px}
.sl.ttl .lg{position:absolute;left:130px;top:56px;max-height:84px;max-width:260px;background:#fff;padding:8px;border-radius:6px;object-fit:contain}
.sl.ttl .nm{position:absolute;left:130px;top:64px;font:700 30px '${c.police_titres}',serif;opacity:.9}
.sl.part h1{font-size:72px}
${typeof LIST_CSS==='string'?LIST_CSS:''}`;
  }

  /* réduit la taille du texte d'une diapo jusqu'à ce que tout tienne */
  async function fit(htmls,cssText,W,H){
    const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px;height:'+H+'px;visibility:hidden;pointer-events:none';
    host.innerHTML=`<style>${cssText}</style><div id="fitS"></div>`;document.body.appendChild(host);
    const out=[];
    try{
      for(const h of htmls){
        const st=host.querySelector('#fitS');st.innerHTML=h;const sl=st.firstElementChild;
        await Promise.all([...sl.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;})));
        let fs=40;
        if(!sl.classList.contains('ttl')){
          const m=sl.querySelector('.main');
          const over=()=>{const mb=m.getBoundingClientRect().bottom,sb=sl.getBoundingClientRect().top+H-80;return mb>sb||m.scrollWidth>m.clientWidth+2;};
          while(fs>20){sl.style.setProperty('--fs',fs+'px');if(!over())break;fs-=2;}
        }
        sl.style.setProperty('--fs',fs+'px');out.push(sl.outerHTML);
      }
    }finally{host.remove();}
    return out;
  }

  async function deck(){
    await saveCur();
    const d=await build(S.cur);const [W,H]=SIZE[ratio];
    const cssText=css(d.c,W,H);
    const htmls=d.slides.map((s,i)=>slideHtml(s,i,d.slides.length,d));
    return {W,H,cssText,slides:await fit(htmls,cssText,W,H),d};
  }

  /* ---------- présentation plein écran ---------- */
  async function present(){
    if(!S.cur){toast('Ouvre d’abord un document');return;}
    await busy('Préparation des diapos…');
    let D;try{D=await deck();}catch(e){await busy();alert('Diaporama impossible : '+(e.message||e));return;}
    await busy();
    const ov=document.createElement('div');ov.id='pres';
    ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#111;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none';
    ov.innerHTML=`<style>${D.cssText}</style><div class="stage" style="width:${D.W}px;height:${D.H}px;transform-origin:center center;flex:none"></div>
<div class="pc" style="position:absolute;top:10px;right:12px;display:flex;gap:8px;align-items:center;transition:opacity .4s;font:14px system-ui,sans-serif;color:#ddd"><span class="cnt"></span><select class="selRat" style="background:#222;color:#ddd;border:1px solid #555;border-radius:6px;padding:4px"><option value="16:9">16:9</option><option value="4:3">4:3</option></select><button class="x" style="background:#222;color:#fff;border:1px solid #555;border-radius:50%;width:38px;height:38px;font-size:20px;cursor:pointer" title="Quitter (Échap)">✕</button></div>`;
    document.body.appendChild(ov);
    const stage=ov.querySelector('.stage'),cnt=ov.querySelector('.cnt'),pc=ov.querySelector('.pc'),sel=ov.querySelector('.selRat');
    let i=0,closed=false;sel.value=ratio;
    const scale=()=>{const k=Math.min(innerWidth/D.W,innerHeight/D.H);stage.style.transform=`scale(${k})`;};
    const show=n=>{i=Math.max(0,Math.min(D.slides.length-1,n));stage.innerHTML=D.slides[i];cnt.textContent=(i+1)+' / '+D.slides.length;};
    let hideT=0;const wake=()=>{pc.style.opacity=1;clearTimeout(hideT);hideT=setTimeout(()=>{pc.style.opacity=0;},2500);};
    const close=()=>{if(closed)return;closed=true;document.removeEventListener('keydown',key,true);removeEventListener('resize',scale);document.removeEventListener('fullscreenchange',fsc);
      try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}ov.remove();};
    const fsc=()=>{if(!document.fullscreenElement)close();};
    const key=e=>{
      const k=e.key;if(k==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
      if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k)){e.preventDefault();e.stopPropagation();show(i+1);}
      else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k)){e.preventDefault();e.stopPropagation();show(i-1);}
      else if(k==='Home'){e.preventDefault();show(0);}else if(k==='End'){e.preventDefault();show(D.slides.length-1);}
      wake();};
    document.addEventListener('keydown',key,true);addEventListener('resize',scale);
    ov.querySelector('.x').onclick=e=>{e.stopPropagation();close();};
    sel.onclick=e=>e.stopPropagation();
    sel.onchange=async e=>{e.stopPropagation();const at=i;setRatio(sel.value);await busy('Mise en page…');try{const N=await deck();Object.assign(D,N);stage.style.width=D.W+'px';stage.style.height=D.H+'px';ov.querySelector('style').textContent=D.cssText;scale();show(at);}finally{await busy();}};
    ov.addEventListener('click',e=>{if(e.target.closest('.pc'))return;const x=e.clientX/innerWidth;show(x<.3?i-1:i+1);wake();});
    ov.addEventListener('mousemove',wake);
    let t0=null;ov.addEventListener('touchstart',e=>{t0=e.touches[0];},{passive:true});
    ov.addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY;t0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();show(dx<0?i+1:i-1);}},{passive:false});
    scale();show(0);wake();
    try{await ov.requestFullscreen();document.addEventListener('fullscreenchange',fsc);}catch(e){}
  }

  /* ---------- export PDF (une diapo par page) ---------- */
  async function pdf(){
    if(!S.cur){toast('Ouvre d’abord un document');return;}
    const w=AtelierPrint.begin();
    await busy('Mise en page du diaporama…');
    try{
      const D=await deck();const fonts=await fontFaceCSS(false);
      const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(D.d.meta.titre||'Diaporama')}</title><style>${fonts}
@page{size:${D.W}px ${D.H}px;margin:0}
html,body{margin:0;padding:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sl{break-after:page;page-break-after:always;break-inside:avoid}.sl:last-child{break-after:auto;page-break-after:auto}
${D.cssText}</style></head><body>${D.slides.join('')}</body></html>`;
      await busy();await AtelierPrint.send(w,html);
    }catch(e){AtelierPrint.abort(w);await busy();alert('Export impossible : '+(e.message||e));}
  }

  /* ---------- export en images (une par diapo, dans un zip) ---------- */
  const toData=b=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b);});
  async function inlineImgs(html){
    const urls=[...new Set([...html.matchAll(/src="(blob:[^"]+)"/g)].map(m=>m[1]))];
    for(const u of urls){try{const d=await toData(await (await fetch(u)).blob());html=html.split(u).join(d);}catch(e){}}
    return html;
  }
  async function slideToJpg(html,fonts,cssText,W,H){
    const wrap=document.createElement('div');wrap.setAttribute('xmlns','http://www.w3.org/1999/xhtml');
    wrap.innerHTML=`<style>${fonts}\n${cssText}\nhtml,body{margin:0}</style>${html}`;
    const xml=new XMLSerializer().serializeToString(wrap);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
    const img=new Image();img.decoding='sync';
    await new Promise((ok,ko)=>{img.onload=ok;img.onerror=()=>ko(new Error('image impossible'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(img,0,0,W,H);
    const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));
    if(!blob)throw new Error('image impossible');
    return new Uint8Array(await blob.arrayBuffer());
  }
  async function images(){
    if(!S.cur){toast('Ouvre d’abord un document');return;}
    if(!window.fflate){alert('Export impossible : bibliothèque zip absente');return;}
    await busy('Création des images…');
    try{
      const D=await deck();const fonts=await fontFaceCSS(true);
      const files={};const n=D.slides.length,w=String(n).length<2?2:String(n).length;
      for(let i=0;i<n;i++){
        await busy('Image '+(i+1)+' / '+n+'…');
        const html=await inlineImgs(D.slides[i]);
        files['diapo-'+String(i+1).padStart(w,'0')+'.jpg']=await slideToJpg(html,fonts,D.cssText,D.W,D.H);
      }
      const zip=window.fflate.zipSync(files,{level:0});
      const nom=(S.cur||'diaporama').replace(/[^\w\-]+/g,'-');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([zip],{type:'application/zip'}));a.download=nom+'-diapos.zip';
      document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);
      await busy();toast('Images enregistrées : '+n+' diapos dans un zip');
    }catch(e){await busy();alert('Export impossible : '+(e.message||e));}
  }

  /* ---------- boutons ---------- */
  function init(){
    const bs=document.getElementById('bPdfS');if(!bs)return;
    if(!document.getElementById('presBtn')){
      const st=document.createElement('style');
      st.textContent='#presBtn{position:fixed;top:8px;right:146px;z-index:9000;width:38px;height:38px;border-radius:50%;border:1px solid rgba(0,0,0,.25);background:rgba(255,255,255,.94);color:#222;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.25)}#presBtn:hover{background:#fff}#presBtn svg{width:18px;height:18px}html:not(.has-fs) #presBtn{right:100px}html body>header{padding-right:196px!important}html:not(.has-fs) body>header{padding-right:150px!important}';
      document.head.appendChild(st);
      const b=document.createElement('button');b.id='presBtn';b.type='button';b.title='Présenter ce document en plein écran : chaque titre = une diapo (flèches, Échap pour quitter)';b.setAttribute('aria-label','Présenter');
      b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
      b.onclick=present;document.body.appendChild(b);
    }
    bs.onclick=pdf;const bi=document.getElementById('bImgS');if(bi)bi.onclick=images;
    document.querySelectorAll('.selRat').forEach(s=>{s.value=ratio;s.onchange=()=>setRatio(s.value);});
  }
  window.DossiersDiapo={present,pdf,images,init};
  init();
})();
