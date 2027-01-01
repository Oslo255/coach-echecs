"""Recette Chromium locale : serveur HTTP sur 8765, CHROMIUM_PATH facultatif."""
from playwright.sync_api import sync_playwright,expect
from auth_browser_fixture import attach
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(locale='fr-FR',viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    ctx.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));localStorage.setItem('cc_state',JSON.stringify({lastSync:Date.now()}));}""")
    attach(ctx)
    ctx.add_init_script("""Object.defineProperty(window,'SpeechRecognition',{value:class{start(){window.listener=this}stop(){}abort(){}}})""")
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/#coach')
    page.locator('[data-route="coach/report"]').click()
    assert page.locator('#ciDiagnostic').is_visible()
    assert page.locator('#ciDiagEvidence').inner_text()
    page.locator('#ciDiagnostic summary').nth(1).click()
    assert page.locator('#ciWeekNow').is_visible()
    page.locator('#ciDiagnostic summary').nth(1).click()
    page.locator('#ciDiagnostic summary').nth(2).click()
    assert page.locator('#ciSkills button').count()==6
    page.locator('#ciSkills button').first.click()
    assert page.locator('#ciSessionFocus').input_value()!='auto'
    assert page.locator('#ciSessionFocus').is_visible()
    page.locator('#ciSessionFocus').select_option('mate')
    page.locator('#ciSessionSize').select_option('3')
    page.locator('#ciSessionStart').click()
    page.locator('#ciHint:enabled').wait_for()
    assert page.locator('#ciSessionItems li').count()==3
    page.reload()
    page.locator('#ciSessionResume').click()
    page.locator('#ciHint:enabled').wait_for()
    page.locator('#ciSessionSkip').click()
    assert '1 / 3' in page.locator('#ciSessionCount').inner_text()
    page.on('dialog',lambda dialog:dialog.accept())
    page.locator('#ciSessionReset').click()
    page.locator('#ciTrain').click()
    page.locator('#ciHint:enabled').wait_for()
    for step in range(4): page.locator('#ciHint').click()
    assert 'Solution' in page.locator('#ciFeedback').inner_text()
    assert page.locator('#ciBoard .sq').count()==64
    page.locator('#ciAskShow').click()
    page.locator('[data-ci-q=trade]').click()
    assert 'dame' in page.locator('#ciAnswer').inner_text()
    before=page.locator('#ciAnswer').inner_text()
    page.locator('#ciPractice .mc-form .cc-mic').click()
    page.evaluate("listener.onresult({results:[[{transcript:'Pourquoi ce coup ?'}]]})")
    expect(page.locator('#ciAnswer')).not_to_have_text(before)
    assert page.locator('#ciAnswer').inner_text()
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.locator('#ciAnalysis').click()
    assert page.locator('#v-ana').is_visible()
    page.locator('#anaBoard [data-sq=e2]').click()
    page.locator('#anaBoard [data-sq=e4]').click()
    page.locator('#anaCoachOpen').click()
    page.locator('#coachAiForm').wait_for(timeout=4000)
    page.locator('#coachAiReply h4').first.wait_for(timeout=17000)
    expect(page.locator('#coachAiReply')).to_contain_text('e4')
    page.locator('#coachAiForm .cc-mic').click()
    page.evaluate("listener.onresult({results:[[{transcript:'Quel est le meilleur coup ?'}]]})")
    expect(page.locator('#coachAiForm .cc-heard')).to_contain_text('meilleur coup')
    expect(page.locator('#coachAiReply h4').first).to_contain_text('Coup conseillé',timeout=20000)
    assert not errors
    page.locator('#tabs [data-v=train]').click()
    page.locator('#v-train [data-v=open]').click()
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    page.locator('#opOptions > summary').click()
    page.locator('#omStart').click()
    assert page.locator('#omPanel').is_visible()
    assert page.locator('#omBoard .sq').count()==64
    page.locator('#omHint').click()
    assert page.locator('#omFeedback').inner_text()
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.locator('#omClose').click()
    page.locator('#opAdvanced details').last.locator('summary').click()
    page.locator('#opStyle').select_option('solid')
    assert page.locator('#opStylePlan .ci-row').count()==3
    page.locator('button[data-v=coach]').last.click()
    page.locator('[data-route="coach/strategy"]').click()
    assert page.locator('#stStats [data-st-theme]').count()==4
    assert page.locator('#stDiagram > span').count()==64
    recommended=page.locator('#stPlan').inner_text()
    page.locator('#stStart').click()
    assert page.locator('#stTitle').inner_text()==recommended
    page.locator('#stClose').click()
    assert page.locator('#stStart').evaluate('el=>el===document.activeElement')
    page.locator('[data-st-theme="attack"]').click()
    assert 'Attaque et initiative' in page.locator('#stTurn').inner_text()
    assert page.locator('#stBoard .sq').count()==64
    assert page.locator('#stChoices button').count()==3
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.locator('#stClose').click()
    page.locator('#tabs [data-v=train]').click()
    page.locator('#v-train [data-v=puz]').click()
    assert page.locator('#v-puz .activity-links [data-v=end]').is_visible()
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#v-puz [data-workshops]').click()
    assert page.locator('#genB [data-workshop=puz]').get_attribute('aria-current')=='page'
    page.locator('#genB [data-workshop=end]').click()
    page.locator('#efLevel').select_option('1')
    page.locator('[data-ef-id=fin-1-mate]').click()
    assert page.locator('#egBoard .sq').count()==64
    assert page.locator('#efQuestion').is_visible()
    page.locator('[data-ef-choice="0"]').click()
    page.locator('#efNextQuestion').click()
    page.locator('[data-ef-choice="1"]').click()
    page.locator('#efNextQuestion').click()
    assert not page.locator('#efQuiz').is_visible()
    for width in [320,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    page.locator('#egBack').click()
    page.locator('#efExamStart').click()
    assert page.locator('#efExamTrack').is_visible()
    assert not page.locator('#egHint').is_visible()
    page.locator('#egBack').click()
    assert not errors,errors
    print('Chromium: navigation, 4 indices, dictée simulée, 64 cases, réponse du coach en analyse, absence de débordement à 320/390/768/1280 px; aucune erreur JS.')
    browser.close()
