/* Voix embarquée Piper : tout le calcul se fait ici, hors de la page (sinon l'appli se fige) */
import * as T from './piper.js';
let S=null,busy=Promise.resolve();
const post=(m,t)=>postMessage(m,t||[]);
self.onmessage=e=>{const m=e.data;
  busy=busy.then(async()=>{
    try{
      if(m.type==='stored'){post({id:m.id,res:await T.stored().catch(()=>[])});}
      else if(m.type==='init'){
        if(!S)S=await T.TtsSession.create({voiceId:m.voice,progress:p=>{if(p&&p.total&&!/inference/i.test(p.url||''))post({prog:Math.round(p.loaded*100/p.total)});}});
        post({id:m.id,res:true});}
      else if(m.type==='predict'){
        const b=await S.predict(m.text),buf=await b.arrayBuffer();post({id:m.id,buf},[buf]);}
    }catch(err){post({id:m.id,err:String(err&&err.message||err)});}
  });};
post({ready:true});
