'use strict';
/* Code commun à Vecto et Paysage (une seule copie : modifier ici, pas dans les pages). Contient : DEFAULT_INKS, loadInks, IDB */
const DEFAULT_INKS=[
  {id:'noir',name:'Noir',hex:'#000000'},{id:'gold',name:'Or métallique',hex:'#ac936e'},{id:'bleuroi',name:'Bleu roi',hex:'#3255a4'},
  {id:'vert',name:'Vert',hex:'#00a95c'},{id:'rosefluo',name:'Rose fluo',hex:'#ff48b0'},{id:'orangefluo',name:'Orange fluo',hex:'#ff7477'},
  {id:'rouge',name:'Rouge',hex:'#ff665e'},{id:'jaune',name:'Jaune',hex:'#ffe800'},{id:'purple',name:'Purple',hex:'#765ba7'},
  {id:'burgundy',name:'Burgundy',hex:'#914e72'},{id:'teal',name:'Teal',hex:'#00838a'}
];
function loadInks(){try{const a=JSON.parse(localStorage.getItem('atelierRiso.inks')||'null');if(Array.isArray(a)&&a.length)return a;}catch(e){}return DEFAULT_INKS;}

/* ---------- petite base locale (autosauvegarde + transfert vers Riso) ---------- */
const IDB={
  db:null,
  open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{let r;try{r=indexedDB.open('atelier',1);}catch(e){return rej(e);}r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');};r.onsuccess=()=>{this.db=r.result;res(this.db);};r.onerror=()=>rej(r.error);});},
  async get(k){try{const d=await this.open();return await new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}catch(e){return undefined;}},
  async set(k,v){try{const d=await this.open();await new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error);});return true;}catch(e){return false;}},
  async del(k){try{const d=await this.open();await new Promise((res)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=res;t.onerror=res;});}catch(e){}}
};
