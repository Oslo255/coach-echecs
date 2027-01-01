// Four offline practice modes. The signed-in web app stays on its own origin.
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..');
const www=join(here,'www'),publicURL='https://oslo255.github.io/coach-echecs/';
const targets=process.argv.slice(2);
if(!targets.every(k=>['android','ios'].includes(k)))throw Error('Plateforme inconnue');
const configFile=join(here,'capacitor.config.json');
const appId=process.env.CHESS_COACH_APP_ID||'fr.oslo255.coachechecs';
if(!/^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z][A-Za-z0-9]*){2,}$/.test(appId))throw Error('Identifiant invalide');
if(existsSync(configFile)&&JSON.parse(readFileSync(configFile,'utf8')).appId!==appId)
 throw Error('Identifiant différent du projet existant. Crée un nouveau répertoire de génération.');
writeFileSync(configFile,JSON.stringify({appId,appName:'Chess Coach',webDir:'www',backgroundColor:'#111916'},null,2));
const assets=['chess.js','academy.js','parcours.js','voice-coach.js','dialogue.js','decouverte.js','decouverte.css','confidentialite.html','i18n.js','i18n.css','knights.svg','icon-192.png',
 ...['source','en','es','pt','ar','zh','id','hi','bn','ur'].map(s=>'i18n/'+s+'.json'),
 ...['worker.js','engine.js','espeak-ng.data','COPYING','README.md'].map(s=>'speech/'+s),
 ...['worker.js','ESpeak.js','index.js','mespeak_config.json','fr.json','COPYING','README.md'].map(s=>'voix-fr/'+s)];
for(const name of assets){
 const to=join(www,name);
 mkdirSync(dirname(to),{recursive:true});
 copyFileSync(join(root,name),to);
}
const home=readFileSync(join(root,'jouer.html'),'utf8');
if(!home.includes('id="goBack"')||!home.includes('<body>'))throw Error('Page de découverte incompatible');
const board=home.replace('<body>','<body data-offline-app="true">')
 .replace('href="./" id="goBack"','href="'+publicURL+'" id="goBack"')
 .replace('class="brand" href="./"','class="brand" href="index.html"');
writeFileSync(join(www,'index.html'),board);
const cap=(...args)=>execFileSync(process.execPath,[join(here,'node_modules/@capacitor/cli/bin/capacitor'),...args],{cwd:here,stdio:'inherit',env:{...process.env,CI:'1',CAPACITOR_TELEMETRY_DISABLED:'1'}});
for(const k of targets){
 if(!existsSync(join(here,k)))cap('add',k,...(k==='ios'?['--packagemanager','SPM']:[]));
 cap('sync',k);
 const web=join(here,k==='ios'?'ios/App/App/public':'android/app/src/main/assets/public');
 for(const name of ['index.html',...assets]){
  if(!readFileSync(join(web,name)).equals(readFileSync(join(www,name))))throw Error('Copie incomplète '+k+' '+name);
 }
 console.log(k+' OK · '+(assets.length+1)+' fichiers vérifiés');
}
