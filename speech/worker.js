/* eSpeak NG worker, GNU GPL v3. See COPYING. One offline voice at a time. */
import makeModule from './engine.js';
const codes={en:'en-US',zh:'cmn',hi:'hi',es:'es',ar:'ar',fr:'fr',bn:'bn',pt:'pt-BR',id:'id',ur:'ur'};
let ready;
function wave(chunks,count,rate){
 const out=new ArrayBuffer(44+2*count),header=new DataView(out);
 const str=(i,s)=>{for(const c of s)header.setUint8(i++,c.charCodeAt(0));};
 const u16=(i,n)=>header.setUint16(i,n,true),u32=(i,n)=>header.setUint32(i,n,true);
 str(0,'RIFF');u32(4,36+count*2);str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
 u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);str(36,'data');u32(40,count*2);
 const samples=new Int16Array(out,44);
 let p=0;for(const chunk of chunks){samples.set(chunk,p);p+=chunk.length;}
 return out;
}
export async function synth({lang,text,rate}){
 if(!Object.hasOwn(codes,lang)||typeof text!=='string'||text.length>1000||!text.trim())throw Error();
 const speaker=await (ready??=makeModule().then(m=>new m.eSpeakNGWorker()));
 if(speaker.set_voice(codes[lang])!==0)throw Error();
 speaker.set_rate(Math.round(164*Math.max(.7,Math.min(1.2,Number(rate)||1))));
 const chunks=[];let n=0;
 const line=text.replace(/[\x00-\x1f<>\[\]]/g,' ');
 speaker.synthesize(line,pcm=>{if(pcm.length){n+=pcm.length;chunks.push(pcm);}return n>22050*55?1:0;});
 if(n<100)throw Error();
 return wave(chunks,n,speaker.get_samplerate());
}
if(typeof self!=='undefined')self.onmessage=async({data})=>{
 const {id}=data;
 try{const wav=await synth(data);self.postMessage({id,wav},[wav]);}
 catch{self.postMessage({id,failed:true});}
};
