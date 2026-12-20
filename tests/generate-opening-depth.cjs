const fs=require('fs'),vm=require('vm'),{spawn}=require('child_process'),{Chess}=require(process.cwd()+'/chess.js');
const {REP:R,OPENING_DEPTH_LINES:previous}=vm.runInNewContext(fs.readFileSync('data.js','utf8')+';({REP,OPENING_DEPTH_LINES})');
// Le plafond est exprimé en coups du joueur, soit deux demi-coups par tour complet.
const maxPlies=2*Math.max(...require(process.cwd()+'/core.js').openingDepthTargets);
let jobs=Object.entries(R).flatMap(([rep,r])=>r.lines.map((l,i)=>({rep,i,l}))),done=0;const rows={};
function engine(){
 const p=spawn(process.execPath,['stockfish-18-lite-single.js'],{stdio:['pipe','pipe','inherit']});
 let buf='',handler; p.stdout.on('data',d=>{buf+=d.toString();let i;while((i=buf.indexOf('\n'))>=0){let l=buf.slice(0,i).trim();buf=buf.slice(i+1);handler?.(l);}});
 function req(cmd,onLine){return new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('timeout '+cmd)),30000);handler=l=>{let r=onLine(l);if(r!==undefined){clearTimeout(t);handler=null;resolve(r)}};p.stdin.write(cmd+'\n');});}
 return {init:async()=>{await req('uci',l=>l==='uciok'?true:undefined);await req('setoption name Hash value 16\nisready',l=>l==='readyok'?true:undefined)},pv:async(c)=>{let pv=[],depth=0;return req('position startpos moves '+c.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')).join(' ')+'\ngo depth 15',l=>{let m=l.match(/^info depth (\d+) .*? pv (.+)$/);if(m&&+m[1]>=depth){depth=+m[1];pv=m[2].split(' ')}if(l.startsWith('bestmove '))return {pv:pv[0]===l.split(' ')[1]?pv:[l.split(' ')[1]],depth};});},quit:()=>p.kill()};
}
async function run(){let e=engine();try{await e.init();while(jobs.length){
 let {rep,i,l}=jobs.shift(),c=new Chess();for(let san of l[1].split(' '))if(!c.move(san))throw Error(rep+i+san);
 const prior=previous[rep]?.[i];if(prior?.base!==l[1])throw Error('Préfixe incompatible '+rep+i);
 let extension=prior.extension.split(' ').filter(Boolean),depths=[prior.minDepth];for(const san of extension)if(c.game_over()||!c.move(san))throw Error('Ancienne suite illégale '+rep+i);
 while(c.history().length<maxPlies&&!c.game_over()){
  const {pv,depth}=await e.pv(c);if(depth<15)throw Error('depth '+depth);
  let before=extension.length;for(let u of pv){if(c.history().length>=maxPlies||c.game_over())break;let m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)throw Error('illegal '+u);extension.push(m.san)}
  if(extension.length===before)throw Error('empty PV '+rep+i);
  depths.push(depth);
 }
 (rows[rep]??={})[i]={base:l[1],extension:extension.join(' '),minDepth:depths.length?Math.min(...depths):null};console.log(++done,rep,i,c.history().length);
 }}finally{e.quit()}}
Promise.all([run(),run(),run()]).then(()=>{let result=Object.fromEntries(Object.keys(R).map(k=>[k,rows[k]]));fs.writeFileSync(process.argv[2]||'opening-depth-generated.json',JSON.stringify(result,null,2));console.log('DONE',done)}).catch(e=>{console.error(e);process.exit(1)});
