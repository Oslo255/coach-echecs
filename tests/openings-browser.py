"""Recette Chromium des ouvertures, serveur local sur le port 8765."""
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    ctx.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));}""")
    attach(ctx)
    page=ctx.new_page();errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/#open')
    from playwright.sync_api import expect
    expect(page.locator('#ogAction')).to_have_text('Joue ton pion en e4')
    expect(page.locator('#opLegacy')).to_be_hidden()
    expect(page.locator('#ogBoard .sq')).to_have_count(64)
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.set_viewport_size({'width':390,'height':844})
    square=lambda name: page.locator('#ogBoard [data-sq="'+name+'"]')
    square('e2').click()
    expect(page.locator('#ogBoard .mv')).to_have_count(1)
    square('e4').click()
    expect(page.locator('#ogAction')).to_have_text('Joue ton cavalier en f3')
    page.locator('#ogChange').click()
    square('c7').click()
    square('c5').click()
    expect(page.locator('#ogAction')).to_have_text('Joue ton pion en c3')
    expect(page.locator('#ogBoard .arrows line')).to_have_count(1)
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    page.locator('#ogBack').click()
    expect(page.locator('#ogAction')).to_have_text('Joue ton pion en c3')
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    page.locator('#opRepSelect').select_option('w_e4')
    page.locator('#opOptions > summary').click()
    page.locator('#olTreeOpen').click()
    assert page.locator('#opTree').is_visible()
    page.locator('#opTreeBody [data-tree-ply="1"]').first.click()
    assert 'e4' in page.locator('#opMoveExplain').inner_text()
    page.locator('#opTreeBody [data-tree-ply="2"]').last.click()
    assert page.locator('#opBoard .sq').count()==64
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.locator('#olExam').click()
    assert page.locator('#omPanel').is_visible()
    assert not page.locator('#omHint').is_visible()
    assert not page.locator('#opStandardLayout').is_visible()
    assert page.locator('#omBoard .sq').count()==64
    assert '0 / 3' in page.locator('#olScore').inner_text()
    page.locator('#omClose').click()
    assert page.locator('#opStandardLayout').is_visible()
    assert not errors,errors
    browser.close()
    print('Chromium V4.9 : arbre, coups, examen sans indice, 64 cases et largeurs 320/390/768/1280 px : OK.')
