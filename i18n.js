/* French remains the source language. Bind translations to text and captions
   only. No account data, position or sentence is sent to a translation service. */
(function(host){
'use strict';
const languages={
 fr:['Français','fr-FR','Langue du texte et de la voix','Connecte-toi pour charger cette langue.'],
 en:['English','en-US','Text and voice language','Connect to the internet to load this language.'],
 zh:['简体中文','zh-CN','文字与语音语言','请联网下载此语言。'],
 hi:['हिन्दी','hi-IN','पाठ और आवाज़ की भाषा','भाषा डाउनलोड करने के लिए इंटरनेट से जुड़ें।'],
 es:['Español','es-ES','Idioma del texto y de la voz','Conéctate a Internet para descargar el idioma.'],
 ar:['العربية','ar-SA','لغة النص والصوت','اتصل بالإنترنت لتحميل اللغة.'],
 bn:['বাংলা','bn-IN','লেখা ও কণ্ঠের ভাষা','ভাষা ডাউনলোড করতে ইন্টারনেটে সংযোগ করুন।'],
 pt:['Português','pt-BR','Idioma do texto e da voz','Conecte-se à internet para baixar o idioma.'],
 id:['Bahasa Indonesia','id-ID','Bahasa teks dan suara','Hubungkan ke internet untuk memuat bahasa ini.'],
 ur:['اردو','ur-PK','تحریر اور آواز کی زبان','زبان ڈاؤن لوڈ کرنے کے لیے انٹرنیٹ سے جڑیں۔']
};
const valid=code=>Object.hasOwn(languages,code);
const direction=lang=>lang==='ar'||lang==='ur'?'rtl':'ltr';
const tag=lang=>languages[lang][1];
const normalize=s=>s.replace(/’/g,"'").replace(/‑/g,'-').replace(/\s+/gu,' ').trim();
const fold=s=>normalize(s).toLowerCase();
const word=/[\p{L}\p{M}\p{N}_]/u;
const symbols={C:'N',F:'B',T:'R',D:'Q',R:'K'};
const san=/\b([CFDTR])([a-h]?[1-8]?x?[a-h][1-8])([+#]?)(?![a-zA-Z0-9])/g;
function notation(s){
 return s.replace(san,(_,p,sq,end)=>symbols[p]+sq+end)
  .replace(/([a-h][18]=)([CFDT])\b/g,(_,sq,p)=>sq+symbols[p]);
}
function build(code,keys,pack){
 if(!valid(code)||!Array.isArray(keys)||!pack||pack.lang!==code||pack.values?.length!==keys.length||
    !pack.values.every(t=>typeof t==='string'&&t.trim()))throw Error('Catalogue invalide');
 const byKey=new Map(),index=new Map(),templates=[];
 for(let i=0;i<keys.length;i++){
  const src=normalize(keys[i]),key=src.toLowerCase(),val=pack.values[i];
  if(/(?:^| )@[a-z]+/.test(src)){templates.push([src,val]);continue;}
  byKey.set(src,val);
  if(!byKey.has(key))byKey.set(key,val);
  if(!key||key===val||!/\p{L}/u.test(key))continue;
  // A move, a user name, and a technical identifier are not sentence fragments.
  if(key.length<3&&!['à','en','de','du','le','la','un','au','et','ou'].includes(key))continue;
  const first=key[0];
  if(!index.has(first))index.set(first,[]);
  index.get(first).push([key,val]);
 }
 for(const rows of index.values())rows.sort((a,b)=>b[0].length-a[0].length);
 const memo=new Map();
 const term=s=>byKey.get(s)||byKey.get(fold(s))||s;
 const piece='pion|cavalier|fou|tour|dame|roi',side='blanc|blanche|noir|noire';
 const move=new RegExp('^(?:Le|La) ('+piece+') ('+side+') (?:quitte ([a-h][1-8]) pour aller en|avance en|prend (?:le|la) ('+piece+') en|prend en passant et arrive en) ([a-h][1-8])(?: et se transforme en ('+piece+'))?[.]?$','i');
 const pieceName=p=>term(p.toLowerCase());
 // Only the fields in this list can be interpolated. No executable expressions
 // are supplied by a catalogue. Every matching rule keeps the original SAN.
 const rules=[],square='[a-h][1-8]',moveCode='(?:[CFDTKQRNB]?[a-h]?[1-8]?x?'+square+'(?:=[DTFCQRBN])?|O-O(?:-O)?)[+#]?';
 const fields={p:piece,q:piece,x:square,y:square,z:square,u:moveCode,v:moveCode,
  s:'(?:les )?(?:Blancs|Noirs)',color:'blanc|noir',list:square+'(?:, '+square+'){0,6}(?: et '+square+')?',n:'[0-9]+',m:'[0-9]+'};
 for(const [src,value] of templates){
  const tokens=src.split(/(@[a-z]+)/g),args=[];
  let expr='';
  for(const token of tokens){
   if(token.startsWith('@')){
    const name=token.slice(1);
    if(!Object.hasOwn(fields,name))throw Error('Paramètre inconnu');
    expr+='('+fields[name]+')';args.push(name);
   }else expr+=token.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&').replace(/\b[Ll]e $/,'(?:le|la) ').replace(/ton $/,'(?:ta|ton) ');
  }
  rules.push([new RegExp('^'+expr+'$','i'),args,value]);
 }
 const capitalize=s=>s[0].toLocaleUpperCase(tag(code))+s.slice(1);
 function interpolate(s){
  for(const [re,args,value] of rules){
   const match=re.exec(s);
   if(!match)continue;
   const substitutions={};
   for(let i=0;i<args.length;i++){
    const name=args[i],data=match[i+1];
    substitutions[name]=name==='p'||name==='q'||name==='color'?pieceName(data):
     name==='s'?term(/blanc/i.test(data)?'Blancs':'Noirs'):
     name==='list'?data.replace(' et ',' '+term('et')+' '):data;
   }
   const text=value.replace(/@([a-z]+)/g,(_,name)=>substitutions[name]);
   return /^[a-h][1-8]/.test(text)?text:capitalize(text);
  }
  return '';
 }
 function action(s){
  const found=s.match(move);
  if(!found)return '';
  const [,who,color,from,captured,to,promo]=found;
  const sideName=term(/^blanc/i.test(color)?'Blancs':'Noirs');
  const template=from?'move':captured?'take':s.includes('en passant')?'ep':'advance';
  const values={side:sideName,p:pieceName(who),from,to,other:captured&&pieceName(captured),prom:promo&&pieceName(promo)};
  return capitalize((pack.moves[template]+(promo?pack.moves.prom:'')+pack.moves.stop).replace(/\{(\w+)\}/g,(_,k)=>values[k]));
 }
 // Match whole sentences first, then the longest authored fragments around
 // interpolations. The original punctuation, move numbers and squares survive.
 function render(input){
  if(!input||typeof input!=='string'||input.length>8000||!/[A-Za-zÀ-ž]/.test(input))return input;
  if(memo.has(input))return memo.get(input);
  const s=normalize(input);
  const hello=s.match(/^Bonjour (.+) !$/);
  if(hello)return term('Bonjour')+' '+hello[1]+' !';
  if(s==='Chess Coach'||s==='Chess.com'||s==='Stockfish'||s==='Google')return input;
  if(s==='ton@email.fr')return term(s);
  if(!s||/^(?:https?:|www\.|\[Event |(?:[prnbqk1-8]+\/){7}|[\w.+-]+@\S+\.|[a-f0-9]{24,})/i.test(s))return input;
  if(s.startsWith('Voix intégrée · '))return term('Voix intégrée')+' · '+render(s.slice('Voix intégrée · '.length));
  if(/^Chess Coach [\d.]+ est prêt$/.test(s))return s.replace('est prêt',term('est prêt'));
  const lower=s.toLowerCase();
  let output=action(s)||byKey.get(s)||byKey.get(lower)||interpolate(s);
  if(!output&&s.includes('. ')&&!/^\d+\./.test(s)){
   const parts=s.split(/(?<=[.!?]) (?=[A-ZÉÀÂÇÎ])/);
   if(parts.length>1)return parts.map(render).join(code==='zh'?'':' ');
  }
  if(!output){
   let result='';
   for(let i=0;i<s.length;){
    const c=lower[i];
    if(s.startsWith('Chess Coach',i)){result+='Chess Coach';i+=11;continue;}
    let best;
    if(!i||!word.test(s[i-1])||!word.test(c)){
     const candidates=index.get(c);
     if(candidates)best=candidates.find(([key])=>lower.startsWith(key,i)&&
       (!word.test(key.at(-1))||!word.test(s[i+key.length]||'')));
    }
    if(!best){result+=s[i++];continue;}
    result+=best[1];i+=best[0].length;
   }
   output=result;
  }
  output=notation(output);
  if(direction(code)==='rtl')output=output.replace(/(?<![a-zA-Z0-9])(?:[KQRNB]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRNB])?[+#]?|O-O(?:-O)?[+#]?)(?![a-zA-Z0-9])/g,'\u2066$&\u2069');
  const text=input.match(/^\s*/)[0]+output+input.match(/\s*$/)[0];
  if(memo.size>4000)memo.clear();memo.set(input,text);
  return text;
 }
 function spoken(s){
  const a=pack.sound,pcs={R:'tour',N:'cavalier',K:'roi',Q:'dame',B:'fou'};
  const tail=end=>end==='#'?', '+term('Échec et mat'):end==='+'?', '+term('Échec'):'';
  return s.replace(/[\u2066-\u2069]/g,'').replace(/\b(?:https?:\/\/|www\.)\S+/gi,'')
   .replace(/\b(?:[O0]-[O0])(-[O0])?([+#])?/g,(_,q,m)=>term(q?'grand roque':'petit roque')+tail(m))
   .replace(/\b([KQNBR])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#])?/g,(_,p,f,x,to,end)=>pieceName(pcs[p])+' '+f+' '+(x?a.capture+' ':'')+to+tail(end))
   .replace(/\b([a-h])x([a-h][1-8])/g,'$1 '+a.capture+' $2')
   .replace(/\b([a-h][18])=([QRNB])/g,(_,sq,p)=>sq+', '+term('promotion')+' '+pieceName(pcs[p]))
   .replace(/(?:^|(?<=[^a-zA-Z0-9]))([a-h])([1-8])([+#])?(?![a-zA-Z0-9])/g,(_,file,rank,end)=>' '+a.files[file.charCodeAt(0)-97]+' '+a.ranks[+rank-1]+tail(end)+' ')
   .replace(/[·•|→]/g,', ').replace(/\s+/g,' ').replace(/ +([.,!?。])/g,'$1').trim();
 }
 function question(s){
  let q=String(s).toLowerCase();
  for(const [intent,words] of pack.intents||[]){
   if(words.some(w=>q.includes(w)))return intent+' '+(q.match(/\b[a-h][1-8]\b/g)||[]).join(' ');
  }
  return s;
 }
 return {code,render,spoken,question,term};
}
const original={code:'fr',render:x=>x,question:x=>x,term:x=>x};
let active=original;
const api={languages,direction,tag,build,normalize,get lang(){return active.code;},get locale(){return tag(active.code);},
 t:s=>active.render(s),question:q=>active.question(q),spoken:s=>active.spoken?active.spoken(s):s};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
host.CoachLang=api;
const d=host.document,key='coach_language_v1',ver='20.0.0',records=new WeakMap(),originalKeys=new Map();
const attrs=['title','aria-label','alt','placeholder','aria-description','aria-valuetext'];
const skip='script,style,noscript,code,pre,textarea,[translate="no"],[contenteditable],#inviteCode,#myNickname,#profileInitial,.person h3,.cc-language,#hDate';
const root=d.documentElement;
const pickers='[data-language-slot]';
let request=0,loading='',failure='',sourcePromise;
// A spoken prompt must start with the original notation, even if its caption
// has already been translated. A page may also have replaced the caption.
api.sourceText=function sourceText(node){
 if(node.nodeType===3){
  const saved=records.get(node)?.[''];
  return saved&&saved.last===node.data?saved.source:node.data;
 }
 return Array.from(node.childNodes,sourceText).join('');
};
function update(node,attr){
 const value=attr?node.getAttribute(attr):node.data;
 if(!value||!value.trim())return;
 let row=records.get(node);
 const current=row?.[attr],source=current&&value===current.last?current.source:value;
 const result=active.render(source);
 if(value===result&&!current)return;
 if(!row){row=Object.create(null);records.set(node,row);}
 row[attr]={source,last:result};
 if(value===result)return;
 if(attr)node.setAttribute(attr,result);
 else {
  const parent=node.parentElement;
  if(parent?.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.value=parent.value;
  node.data=result;
 }
}
function scan(node){
 if(!node.isConnected)return;
 if(node.nodeType===3){if(!node.parentElement?.closest(skip))update(node,'');return;}
 if(node.nodeType!==1||node.closest(skip))return;
 for(const attr of attrs)if(node.hasAttribute(attr))update(node,attr);

 for(let child=node.firstChild;child;child=child.nextSibling)scan(child);
}
function picker(slot){
 let box=slot.querySelector('.cc-language');
 if(!box){
  box=d.createElement('label');box.className='cc-language';box.translate=false;
  const icon=d.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
  const path=d.createElementNS(icon.namespaceURI,'path');
  path.setAttribute('d','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.5 5.2-5.5 14.8 0 20 5.5-5.2 5.5-14.8 0-20Z');
  icon.append(path);
  const label=d.createElement('span'),select=d.createElement('select'),note=d.createElement('small');
  note.setAttribute('role','status');
  for(const [code,[name,locale]] of Object.entries(languages)){
   const option=new Option(name,code);option.lang=locale;option.dir=direction(code);select.add(option);
  }
  select.addEventListener('change',()=>choose(select.value,true));
  box.append(icon,label,select,note);slot.append(box);
 }
 const code=loading||active.code,select=box.querySelector('select');
 box.querySelector('span').textContent=languages[active.code][2];
 select.value=code;select.setAttribute('aria-label',languages[active.code][2]);
 select.setAttribute('aria-busy',loading?'true':'false');select.dir=direction(code);
 box.querySelector('small').textContent=failure;
}
function controls(){
 for(const slot of d.querySelectorAll(pickers))picker(slot);
}
const observer=new MutationObserver(changes=>{
 const nodes=new Set();
 for(const m of changes){
  if(m.target.parentElement?.closest('.cc-language')||m.target.closest?.('.cc-language'))continue;
  if(m.type==='attributes'){if(!m.target.closest(skip))update(m.target,m.attributeName);continue;}
  if(m.type==='characterData'){nodes.add(m.target);continue;}
  for(const n of m.addedNodes)nodes.add(n);
 }
 for(const n of nodes){
  if(n.nodeType===1){
   if(n.matches(pickers))picker(n);
   n.querySelectorAll(pickers).forEach(picker);
  }
  if(active!==original)scan(n);
 }
});
function watch(){observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});}
const load=async file=>{
 const r=await fetch('i18n/'+file+'.json?v='+ver,{mode:'same-origin',credentials:'omit'});
 if(!r.ok||r.redirected)throw Error('Pack');
 return r.json();
};
async function choose(code,save=false){
 if(!valid(code))return false;
 const serial=++request;
 loading=code;failure='';controls();
 try{
  let next=original;
  if(code!=='fr'){
   if(!originalKeys.has(code)){
    sourcePromise??=load('source').catch(e=>{sourcePromise=null;throw e;});
    const [keys,pack]=await Promise.all([sourcePromise,load(code)]);
    if(serial!==request)return false;
    originalKeys.set(code,build(code,keys,pack));
    if(originalKeys.size>2)originalKeys.delete(originalKeys.keys().next().value);
   }
   next=originalKeys.get(code);
  }
  if(serial!==request)return false;
  const changed=active!==next;
  if(changed)host.dispatchEvent(new Event('coachlanguagechanging'));
  observer.disconnect();active=next;loading='';
  root.lang=tag(code);root.dir=direction(code);
  if(save){
   try{localStorage.setItem(key,code);}catch{}
   const u=new URL(location.href);
   if(u.searchParams.has('lang')&&u.searchParams.get('lang')!==code){
    u.searchParams.set('lang',code);try{history.replaceState(history.state,'',u);}catch{}
   }
  }
  controls();
  if(changed){scan(d.body);if(d.querySelector('title'))scan(d.querySelector('title'));}
  watch();
  if(changed)host.dispatchEvent(new Event('coachlanguagechange'));
  return true;
 }catch{
  if(serial===request){loading='';failure=languages[code][3];controls();}
  return false;
 }finally{watch();}
}
api.choose=choose;
function init(){
 const param=new URL(location.href).searchParams.get('lang');
 let saved;try{saved=localStorage.getItem(key);}catch{}
 const device=String(navigator.language||'').split('-')[0].toLowerCase();
 const initial=valid(param)?param:valid(saved)?saved:valid(device)?device:'fr';
 watch();api.ready=choose(initial,valid(param));
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(globalThis);
