import os,re,shutil
import sys
root=sys.argv[1].rstrip("/")+"/"
s=open(root+'espeak-ng.js').read()
d=open(root+'espeak-ng.data','rb').read()
rows=re.findall(r'\{filename:"/usr/share/espeak-ng-data/([^"]+)",start:(\d+),end:(\d+)\}',s)
files=[];pack=b''
for p,l,r in rows:
 if p not in ['intonations','phondata','phonindex','phontab']+[c+'_dict' for c in ('en','es','hi','fr','ur','pt','ar','cmn','id','bn')] and not re.fullmatch('lang/[^/]+/(en|en-US|es|fr|bn|hi|pt|pt-BR|ar|cmn|id|ur)',p):continue
 i=len(pack);pack+=d[int(l):int(r)]
 files.append('{filename:"/usr/share/espeak-ng-data/'+p+'",start:'+str(i)+',end:'+str(len(pack))+'}')
s=s[:s.index('loadPackage({files:[')]+'loadPackage({files:['+','.join(files)+'],remote_package_size:'+str(len(pack))+'})'+s[s.index('})})();var moduleOverrides')+2:]
# The memory image needs only the supported dictionaries.
open('speech/engine.js','w').write('/* eSpeak NG • @echogarden/espeak-ng-emscripten 0.3.5, GPL-3.0. Reduced the packaged voice data to 10 languages. See COPYING and README.md. */\n'+s)
open('speech/espeak-ng.data','wb').write(pack)
shutil.copyfile(root+'COPYING','speech/COPYING')
print(len(files),len(pack),len(s))
