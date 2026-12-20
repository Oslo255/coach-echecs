"""Recette Chromium locale V4.8, serveur HTTP sur 8765."""
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    ctx.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));}""")
    attach(ctx)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/#puz')
    page.locator('#tcMenu > summary').click()
    page.locator('#tcMode').select_option('combo')
    page.locator('#tcStart').click()
    page.wait_for_function("document.querySelector('#pzFb').innerText.includes('coups à trouver')")
    assert page.locator('#tcActive').is_visible()
    assert page.locator('#pzBoard .sq').count()==64
    assert not page.locator('#pzFilters').is_visible()
    page.locator('#pzHint').click()
    assert 'Indice' in page.locator('#pzFb').inner_text()
    page.locator('#pzSol').click()
    assert 'Suite proposée' in page.locator('#pzFb').inner_text()
    assert '1 / 5' in page.locator('#tcProgress').inner_text()
    page.locator('#pzNext').click()
    page.wait_for_function("document.querySelector('#pzFb').innerText.includes('coups à trouver')")
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path='/tmp/coach48-mobile.png')
    page.locator('#tcStop').click()
    assert page.locator('#pzFilters').is_visible()
    page.locator('#tcMode').select_option('mix')
    page.locator('#tcTimed').check()
    page.locator('#tcStart').click()
    page.wait_for_function("document.querySelector('#tcClock').innerText.includes('s')")
    assert page.locator('#pzHint').is_disabled()
    assert page.locator('#pzSol').is_disabled()
    assert page.locator('#pzAna').is_disabled()
    page.locator('#pzNext').click()
    assert '1 / 5' in page.locator('#tcProgress').inner_text()
    page.locator('#tcStop').click()
    page.reload()
    page.locator('#tcMenu > summary').click()
    assert page.locator('#tcSetup').is_visible()
    state=page.evaluate("JSON.parse(localStorage.getItem('cc_bundle_v2')).state")
    assert len(state['tactical']['items'])==2
    assert state['pzElo']==1200
    assert not errors,errors
    print('Chromium V4.8 : séance longue, indice, solution, passage, mode chronométré sans aide, sauvegarde, 64 cases et largeur 320/390/768/1280 px : OK.')
    browser.close()
