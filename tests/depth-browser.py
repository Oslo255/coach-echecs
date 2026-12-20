"""Profondeur d'ouverture avec Stockfish local. Serveur sur le port 8765."""
import os
from playwright.sync_api import sync_playwright, expect
from auth_browser_fixture import attach

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'))
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block')
    attach(ctx)
    fixture = """if (!localStorage.getItem('cc_bundle_v2')) {
        localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo'}));
        localStorage.setItem('cc_state', JSON.stringify({lastSync:Date.now(),myRep:{w:{
            name:'Mon répertoire',n:5,side:'w',mine:1,lines:[['Ma ligne','b3 e5 Bb2 Nc6']],fixes:[]
        }}}));
    }"""
    ctx.add_init_script(fixture)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/#open')
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    el = page.locator
    target = el('#opDepthTarget')
    stage = el('#opDepthStage')
    el('#engDot.on').wait_for()
    target.select_option('50')
    el('#opLines button').first.click()
    target.select_option('12')
    expect(stage).to_contain_text('0 / 12 coups personnels', timeout=30000)
    saved = page.evaluate("JSON.parse(localStorage.getItem('cc_bundle_v2')).state.myRep.w.depthLines[0]")
    assert saved['base'] == 'b3 e5 Bb2 Nc6' and len(saved['extension'].split()) == 19
    page.reload()
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    expect(target).to_have_value('12')
    el('#opLines button').first.click()
    el('#treeShortcut').click()
    el('#opLast').click()
    expect(stage).to_contain_text('12 / 12 coups personnels')
    assert el('#opMoves [data-ply]').all_inner_texts()[4:] == saved['extension'].split()
    target.select_option('50')
    el('#opBackLibrary').click()
    el('#opRepSelect').select_option('w_e4')
    el('#opLines button').first.click()
    el('#opLast').click()
    expect(stage).to_contain_text('50 / 50 coups personnels')
    expect(el('#opProgress')).to_have_text('99 / 99 demi-coups')
    expect(el('#opTreeBody [aria-pressed=true]')).to_have_count(99)
    el('#opTreeBody [data-tree-ply="68"]').first.click()
    expect(stage).to_contain_text('34 / 50 coups personnels')
    target.select_option('40')
    expect(stage).to_contain_text('34 / 40 coups personnels')
    target.select_option('30')
    expect(stage).to_contain_text('30 / 30 coups personnels')
    el('#opTreeBody [data-tree-ply="2"]').last.click()
    el('#opLast').click()
    expect(stage).to_contain_text('30 / 30 coups personnels')
    target.select_option('50')
    el('#opSeg [data-k="be4"]').click()
    el('#opRepSelect').select_option('b_scan')
    el('#opLines button').first.click()
    el('#opLast').click()
    expect(el('#opProgress')).to_have_text('100 / 100 demi-coups')
    expect(stage).to_contain_text('50 / 50 coups personnels')
    for mode in ('train', 'exam'):
        el(f'#opModes [data-mode="{mode}"]').click()
        expect(target).to_be_hidden()
    el('#opModes [data-mode="depth"]').click()
    expect(stage).to_contain_text('0 / 50 coups personnels')
    expect(target).to_have_value('50')
    # Un calcul impossible laisse la courte ligne jouable sans valider l’objectif.
    ctx.close()
    ctx = browser.new_context(service_workers='block')
    attach(ctx)
    ctx.add_init_script(fixture)
    ctx.add_init_script("window.Worker = class {constructor() {throw Error('Indisponible')}};")
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/#open')
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    el = page.locator
    el('#opDepthTarget').select_option('30')
    el('#opLines button').first.click()
    expect(el('#opDepthStage')).to_contain_text('Calcul indisponible')
    el('#opDepthRetry').click()
    expect(el('#opDepthStage')).to_contain_text('0 / 2 coups personnels')
    for square in ['b2', 'b3']:
        el(f'#opBoard [data-sq="{square}"]').click()
    expect(el('#opShow')).to_be_enabled()
    for square in ['c1', 'b2']:
        el(f'#opBoard [data-sq="{square}"]').click()
    expect(el('#opFb')).to_contain_text('Relance le calcul')
    assert page.evaluate("JSON.parse(localStorage.getItem('cc_bundle_v2')).state.openingDepth.records") == {}
    assert not errors, errors
    browser.close()
    print('Profondeur personnelle sauvegardée, arbre et réglage des deux couleurs validés.')
