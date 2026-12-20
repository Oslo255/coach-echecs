"""Recette V5.4 : serveur HTTP local port 8765, Playwright et Chromium requis."""
import os
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), headless=True, args=['--no-sandbox'])
    ctx = browser.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    ctx.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo'}));""")
    attach(ctx)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.locator('#v-home').wait_for()
    assert page.locator('#tabs button:visible').count() == 5
    assert page.locator('#dailyStart').is_visible()
    assert not page.locator('#dashSections').is_visible()
    page.locator('#homeTrain').click()
    assert page.locator('#v-train').is_visible()
    for dest in ['open','academy','puz','end','ana']:
        page.locator('#v-train [data-v='+dest+']').click()
        assert page.locator('#v-'+dest).is_visible()
        assert page.locator('#tabs [data-v=train]').get_attribute('aria-current') == 'location'
        page.locator('#tabs [data-v=train]').click()
    page.locator('#tabs [data-v=account]').click()
    assert page.locator('#homeImport').is_visible()
    page.locator('#accountSettings').click()
    assert page.locator('#genClose').is_visible()
    page.locator('#genClose').click()
    page.locator('#tabs [data-v=progress]').click()
    page.locator('#progressPlan').click()
    assert page.locator('#weekPanel').is_visible()
    for width in [320,360,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        for dest in ['home','train','coach','progress','account','open','puz','end','ana','academy']:
            page.goto('http://127.0.0.1:8765/#'+dest)
            page.locator('#v-'+dest).wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (width,dest)
    assert not errors, errors
    browser.close()
    print('Navigation V5.4 : cinq onglets, dix destinations, retours, détails et cinq largeurs : OK.')
