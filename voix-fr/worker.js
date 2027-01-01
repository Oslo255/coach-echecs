/* Passerelle autonome pour meSpeak 2.0.2, GPL v3. Voir COPYING et README.md.
   Reçoit une phrase et renvoie un fichier WAV. Aucun texte dans les URL. */
var module={exports:{}};
importScripts('./ESpeak.js');
const Synth=module.exports;
function require(id){
 if(id==='./ESpeak.js')return Synth;
 throw Error('Module inconnu');
}
module={exports:{}};
importScripts('./index.js');
const voiceFR=module.exports;
async function data(path){
 const r=await fetch(path,{mode:'same-origin',credentials:'omit'});
 if(!r.ok||r.redirected)throw Error('Données vocales indisponibles');
 return r.json();
}
const ready=Promise.all([data('./mespeak_config.json'),data('./fr.json')]).then(([config,voice])=>{
 voiceFR.loadConfig(config);
 voiceFR.loadVoice(voice);
 return voiceFR.isConfigLoaded()&&voiceFR.isVoiceLoaded('fr');
}).catch(()=>false);
self.onmessage=async({data:{id,text,rate}})=>{
 try{
  if(typeof text!=='string'||!text.trim()||text.length>900||!(await ready))throw Error();
  // Une phrase de parole simple, sans balisage ni option fournie par le texte.
  const plain=text.replace(/[\x00-\x1f]/g,' ').replace(/\[\[/g,' ').trim().replace(/^-+/,'');
  const speed=Math.round(162*Math.max(.7,Math.min(1.2,Number(rate)||1)));
  const wav=voiceFR.speak(' '+plain,{voice:'fr',rawdata:'arraybuffer',amplitude:95,pitch:49,speed});
  if(!wav||wav.byteLength<=44)throw Error();
  self.postMessage({id,wav},[wav]);
 }catch{self.postMessage({id,failed:true});}
};
