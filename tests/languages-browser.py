"""Recette mobile sur http://127.0.0.1:8765 avec Playwright, Chromium et une session simulée."""
from playwright.sync_api import sync_playwright
import os
from auth_browser_fixture import attach
URL="http://127.0.0.1:8765/"
codes='en es zh ar hi bn id pt ur fr'.split()
errors=[]
def wait(pg,expr,arg=None):
 for _ in range(120):
  if pg.evaluate(expr,arg):return
  pg.wait_for_timeout(80)
 raise Exception(expr,pg.url)
def choose(pg,lang,selector='.cc-language select'):
 pg.locator(selector).first.select_option(lang)
 wait(pg,'l=>CoachLang.lang===l && !document.querySelector(".cc-language [aria-busy=true]")',arg=lang)
 assert pg.evaluate("document.documentElement.dir") == ('rtl' if lang in ['ar','ur'] else 'ltr')
 assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(lang,pg.url)
def page(c):
 pg=c.new_page();pg.set_default_timeout(10000)
 pg.on('pageerror',lambda e: errors.append(str(e)))
 pg.on('console',lambda msg:print('Console',msg.text[:150],flush=True) if msg.type=='error' else None)
 return pg
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 def ctx(locale='fr-FR',workers='block'):
  return b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True,locale=locale,service_workers=workers)
 c=ctx('es-MX')
 c.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:undefined})")
 pg=page(c)
 pg.goto(URL)
 pg.wait_for_selector('#entryModeNew')
 wait(pg,"CoachLang.lang==='es'")
 assert pg.locator('#entryGoogle').inner_text()=='Continuar con Google'
 pg.fill('#entryEmail','test@example.org')
 pg.fill('#entryPassword','placeholder-01')
 for code in codes:
  choose(pg,code,'#entryGate select')
  assert pg.locator('#entryEmail').input_value()=='test@example.org'
  assert pg.locator('#entryPassword').input_value()=='placeholder-01'
  assert pg.locator('#entryGate h1').inner_text()=='Chess Coach'
  pg.click('#entryModeNew')
  assert pg.locator('#entrySignUp').inner_text()==pg.evaluate("CoachLang.t('Créer mon compte')")
  pg.click('#entryModeLogin')
 pg.reload()
 pg.wait_for_selector('#entryModeNew')
 assert pg.evaluate('CoachLang.lang')=='fr'
 print('PASS login and signup, saved preference, fields and 360 px',flush=True)
 pg.goto(URL+'mise-a-jour.html?v=20.0.0#ana')
 pg.wait_for_selector('#check[data-state=ready]')
 pg.evaluate("""() => {window.plays=0; const fn=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){if(this.buffer.duration>0.3)++plays;return fn.apply(this,arguments)};}""")
 for i,code in enumerate(codes):
  choose(pg,code)
  assert not pg.locator('#demoStatus').inner_text(),code
  assert pg.locator('#demoVoice').inner_text()==pg.evaluate("CoachLang.t('Écouter l’exemple')"),code
  pg.click('#demoVoice')
  wait(pg,'i=>window.plays>i',arg=i)
  line=pg.locator('#demoStatus').inner_text()
  assert 'f3' in line and 'g1' in line
  print('PASS demo',code,line,flush=True)
 choose(pg,'es')
 pg.reload()
 wait(pg,"CoachLang.lang==='es'")
 assert pg.locator('#demoVoice').inner_text()=='Escuchar el ejemplo'
 for fragment in ['amis.html','confidentialite.html']:
  pg.goto(URL+fragment)
  wait(pg,"CoachLang.lang==='es'")
  assert pg.locator('.cc-language select').first.input_value()=='es'
 print('PASS persisted language on standalone pages',flush=True)
 c.close()
 c=ctx('fr-FR')
 attach(c)
 c.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));}""")
 pg=page(c)
 pg.goto(URL+'#account')
 pg.wait_for_selector('#v-account')
 choose(pg,'ar','[data-language-slot=account] select')
 pg.locator('#tabs [data-v=train]').click()
 pg.locator('#v-train [data-v=ana]').first.click()
 pg.wait_for_selector('#anaBoard [data-sq=e2]')
 for code in codes:
  pg.evaluate('l=>CoachLang.choose(l)',code)
  assert pg.locator('#anaBoard .sq').count()==64
  assert pg.locator('#anaBoard [data-sq=a1]').bounding_box()['x']<pg.locator('#anaBoard [data-sq=h1]').bounding_box()['x'],code
  assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),code
 print('PASS 10 board orientations',flush=True)
 pg.evaluate("CoachLang.choose('ar')")
 pg.locator('#anaBoard [data-sq=e2]').click()
 pg.locator('#anaBoard [data-sq=e4]').click()
 pg.locator('#anaTalkListen').click()
 wait(pg,"document.getElementById('anaTalkLine').textContent.includes('e4')")
 print('Arabic move',pg.locator('#anaTalkLine').inner_text(),flush=True)
 pg.evaluate("CoachLang.choose('en')")
 pg.wait_for_selector('#anaTalkListen')
 assert 'e4' in pg.locator('#anaMoves').inner_text()
 pg.evaluate("CoachLang.choose('fr')")
 assert 'e4' in pg.locator('#anaMoves').inner_text()
 print('PASS live board, speech change and replay',flush=True)
 for name in ['home','progress','academy','coach/prof','open','puz','end','train','coach','account']:
  pg.goto(URL+'?v=20.0.0&lang=en#'+name)
  pg.evaluate("CoachLang.choose('en')")
  wait(pg,"CoachLang.lang==='en' && document.documentElement.dataset.coachEntry==='ready'")
  pg.wait_for_timeout(330)
  for lang in ['en','ar','es','hi','fr']:
   pg.evaluate('l=>CoachLang.choose(l)',lang)
   assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(lang,name)
   s=pg.locator('body').inner_text()
   if lang=='en':
    print('PASS',name,flush=True)
    if name=='coach/prof':
     assert pg.evaluate("CoachLang.sourceText(document.querySelector('#profTitle'))") != pg.locator('#profTitle').inner_text()
     pg.click('#coachTalkListen')
     wait(pg,"document.querySelector('#coachTalkLine').textContent.length>0")
     assert 'fourchette' not in pg.locator('#coachTalkLine').inner_text().lower()
    if name=='open':assert 'Move your pawn to e4' in s
    if name=='academy':assert 'White pawns advance' in s
    if name=='home':assert 'JANVIER' not in s
 assert not errors,errors
 print('PASS mobile routes, no page errors',flush=True)
 b.close()
