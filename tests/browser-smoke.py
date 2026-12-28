# Optional: start python3 -m http.server 8765, install Playwright + Chromium.
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach
from pathlib import Path
import os
import tempfile
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True)
 c=b.new_context(viewport={'width':390,'height':844},color_scheme='light',device_scale_factor=1,is_mobile=True,has_touch=True)
 c.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'Test-local',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now(),ccStats:{rapid:1516}}));}""")
 attach(c)
 c.route('https://api.chess.com/**',lambda route:route.abort())
 page=c.new_page(); errors=[]; logs=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.on('console',lambda msg: logs.append(msg.text) if msg.type=='error' else None)
 page.goto('http://127.0.0.1:8765/',wait_until='load')
 page.wait_for_timeout(800)
 print('URL',page.url,'errors',errors,'logs',logs)
 print('Home',page.locator('#hHello').inner_text(),'nav',page.locator('#tabs button:visible').all_inner_texts())
 assert not page.locator('#mOnb').is_visible()
 page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-home.png'))
 def nav(v):
  if v in ['open','puz','end','ana','academy']:
   page.locator('#tabs [data-v=train]').click();page.locator('#v-train [data-v="'+v+'"]').click()
  else: page.locator('#tabs [data-v="'+v+'"]').click()
  page.wait_for_timeout(250)
 nav('open');page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-open.png'));page.locator('#ogTools > summary').click();page.locator('#ogLibrary').click();page.locator('#opLines button').first.click();page.wait_for_timeout(300);page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-open-selected.png'))
 print('library open',page.locator('#opLibrary').get_attribute('open'))
 page.locator('#opBackLibrary').click();assert page.locator('#opLibrary').get_attribute('open') is not None
 page.locator('#v-open [data-back-practice]').click();page.locator('#v-train [data-v=academy]').click();assert page.locator('#v-academy').is_visible()
 nav('puz');page.wait_for_timeout(800);page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-puz.png'))
 page.locator('#pzFilters summary').click();assert page.locator('#pzThemes').is_visible()
 nav('end');assert page.locator('#v-end').is_visible()
 page.locator('#endClassics').click();page.locator('#egList button').first.click();page.wait_for_timeout(300)
 nav('ana');page.wait_for_timeout(1200);page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-ana.png'))
 page.locator('#v-ana .board-size-toggle').click();print('expanded',page.locator('html').get_attribute('class'))
 page.locator('#v-ana .board-size-toggle').click()
 page.locator('#anaBoard [data-sq=e2]').focus();page.keyboard.press('Enter');page.keyboard.press('ArrowUp');page.keyboard.press('ArrowUp');page.keyboard.press('Enter');page.wait_for_timeout(500);print('moves',page.locator('#anaMoves').inner_text());assert 'e4' in page.locator('#anaMoves').inner_text()
 nav('progress');page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-progress.png'))
 page.locator('#profChip').click();page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-settings.png'));page.locator('details.settings-group').filter(has=page.locator('[data-k=largeText]')).locator('summary').first.click();page.locator('[data-k=largeText] [data-v=true]').click();page.locator('#genClose').click()
 nav('home');page.screenshot(path=str(Path(tempfile.gettempdir())/'coach31-home-dark-large.png'))
 print('errors',errors,'logs',logs[:10])
 assert not errors,errors
 for width in [320,360,412,768,1280]:
  page.set_viewport_size({'width':width,'height':844})
  for v in ['home','train','open','puz','end','ana','academy','coach','progress','account']:
   page.goto('http://127.0.0.1:8765/#'+v);page.wait_for_timeout(100)
   overflow=page.evaluate('document.documentElement.scrollWidth > innerWidth+1')
   if overflow: print('OVERFLOW',width,v,page.evaluate('document.documentElement.scrollWidth'))
   assert not overflow,(width,v)
  print('width OK',width)
 b.close()
