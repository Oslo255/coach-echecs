"""Recette V21 avec serveur local sur le port 8765. Comptes, micro et API Lichess simulés."""
import os
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach
URL="http://127.0.0.1:8765/"
PGN="""[Event "Rapid"]
[Site "https://lichess.org/abcDEF01"]
[Date "2026.12.29"]
[White "Alice"]
[Black "Bob"]
[Result "0-1"]
[Variant "Standard"]
[Opening "Italian Game"]
[TimeControl "600+0"]

1. e4 { [%clk 0:10:00] } e5 2. Nf3 Nc6 3. Bc4 Bc5 0-1"""
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 def run(signed=False):
  c=b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True,locale='fr-FR',service_workers='block',permissions=['clipboard-write','clipboard-read'])
  c.add_init_script("""Object.defineProperty(window,'SpeechRecognition',{value:class{start(){window.listener=this}stop(){}abort(){}}})""")
  if signed:
   attach(c)
   c.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));}""")
  p=c.new_page();p.set_default_timeout(7000)
  p.on('dialog',lambda d:d.accept())
  p.on('pageerror',lambda e: errors.append(str(e)))
  return c,p
 def wait(expr):
  for _ in range(100):
   if p.evaluate(expr):return
   p.wait_for_timeout(70)
  raise AssertionError((expr,errors,p.locator('body').inner_text()[-400:]))
 def play(uci):
  for sq in [uci[:2],uci[2:4]]:p.click('#board [data-sq='+sq+']')
  if len(uci)>4:p.locator('#promote button').nth(p.evaluate("""s=>Array.from(document.querySelectorAll('#promote use')).findIndex(b=>b.getAttribute('href').endsWith(s))""",uci[-1])).click()
 c,p=run()
 p.goto(URL)
 p.click('.try-first')
 p.wait_for_selector('#board [data-sq=e2]')
 assert p.evaluate("!window.chessCoachLocalId&&!document.querySelector('script[src*=auth-gate]')")
 for lang in 'en zh ar es hi pt bn id ur fr'.split():
  p.evaluate("l=>CoachLang.choose(l)",lang)
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),lang
  assert p.locator('#board button').count()==64
  assert p.locator('#board [data-sq=a1]').bounding_box()['x']<p.locator('#board [data-sq=h1]').bounding_box()['x']
  assert (p.locator('#speak').inner_text()=='Parler au coach')==(lang=='fr')
 print('PASS 10 languages guest',flush=True)
 p.click('#speak');p.evaluate("listener.onresult({results:[[{transcript:'Montre-moi'}]]})")
 wait("document.querySelector('#voiceInfo').innerText.includes('Montre-moi')")
 wait("!document.querySelector('#arrows').hasAttribute('hidden')")
 moves=p.evaluate('CoachPath.first.map(id=>CoachAcademy.lessons.find(l=>l.id===id).study.line[0])')
 for i,move in enumerate(moves):
  play(move)
  assert p.locator('#advance').is_visible(),move
  if i<11:p.click('#advance')
 assert p.evaluate("JSON.parse(localStorage.cc_first_1).length===12")
 p.click('[data-mode=kids]')
 assert not p.locator('#speak').is_visible() and not p.locator('#share').is_visible()
 play('e2e4')
 assert p.evaluate("JSON.parse(localStorage.cc_junior_1).length===1")
 p.click('[data-mode=timer]')
 p.click('#pause')
 assert p.evaluate("document.querySelector('#board').inert")
 p.click('#pause')
 p.evaluate("() => {const now=performance.now.bind(performance);performance.now=()=>now()+300001;}")
 p.wait_for_selector('#advance')
 assert p.locator('#goal').inner_text()=='Séance terminée'
 print('PASS 12 missions, kids, simulated dictation, 5 minutes',flush=True)
 p.goto(URL+'jouer.html?defi=pion-double')
 play('e2e4')
 wait("!document.querySelector('#hint').hidden")
 play('d2d4')
 token=p.locator('#result').input_value()
 assert token=='CC1/pion-double/e2e4.d2d4/0'
 p.click('#share')
 assert p.evaluate('navigator.clipboard.readText()')==URL+'jouer.html?defi=pion-double'
 p.evaluate("Object.defineProperty(navigator,'share',{value:data=>{window.shared=data}})")
 p.click('#copyReport')
 assert p.evaluate('navigator.clipboard.readText()')==token and p.evaluate('!window.shared')
 p.click('#share')
 assert p.evaluate('window.shared.url')==URL+'jouer.html?defi=pion-double'
 c.close()
 c,p=run(True)
 calls=[]
 def lichess(route):
  calls.append(route.request.url)
  assert 'max=50' in calls[-1] and '/user/Alice?' in calls[-1]
  route.fulfill(status=200,body=PGN,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/x-chess-pgn'})
 c.route('https://lichess.org/**',lichess)
 p.goto(URL+'#account')
 p.click('#clubSettings')
 p.fill('#clAlias','Test');p.click('#clAdd')
 p.fill('#clCode',token);p.click('#clCheck')
 assert '1 / 103' in p.locator('#clRows').inner_text()
 p.keyboard.press('Escape');p.click('#liSettings')
 p.fill('#liName','Alice');p.click('#liSync')
 wait("document.querySelector('#liCount')?.textContent==='1'")
 assert len(calls)==1
 p.reload()
 p.wait_for_selector('#liSettings')
 p.click('#liSettings')
 wait("document.querySelector('#liMessage')?.textContent.includes('Aucune nouvelle partie')")
 assert len(calls)==2
 p.click('#liOff')
 p.set_input_files('#liFile',{'name':'check.pgn','mimeType':'text/plain','buffer':PGN.encode()})
 assert p.locator('#liMessage').inner_text()=='Vérifie ton pseudo Lichess.'
 p.fill('#liName','Alice')
 p.set_input_files('#liFile',{'name':'test.pgn','mimeType':'text/plain','buffer':PGN.replace('abcDEF01','abcDEF02').encode()})
 wait("document.querySelector('#liCount')?.textContent==='1'")
 p.reload()
 p.click('#clubSettings')
 assert '1 / 103' in p.locator('#clRows').inner_text()
 assert len(calls)==2
 print('PASS club, simulated Lichess, deduplication, sync on reload, unlink and PGN',flush=True)
 p.keyboard.press('Escape');p.click('#tabs [data-v=train]');p.click('#portalPlay')
 for style in ['defense','plan','attack','auto']:
  p.click('[data-rival='+style+']')
  assert p.locator('#vsStyle').input_value()==style
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 print('PASS four opponents',flush=True)
 b.close()
assert not errors,errors
