"""Serveur local sur le port 8765. Sessions, classements et copies en ligne simulés."""
import os, datetime, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from auth_browser_fixture import attach, ORIGIN, PROFILE

BASE='http://127.0.0.1:8765/'
out=Path(tempfile.gettempdir())
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True)
    ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block',has_touch=True,is_mobile=True)
    attach(ctx)
    ctx.add_init_script("""if(!localStorage.getItem('cc_bundle_v2')) {
        localStorage.setItem('cc_profile', JSON.stringify({user:'',time:30,goal:'elo',target:1600}));
        localStorage.setItem('cc_state',JSON.stringify({ccStats:{rapid:1380},lastSync:Date.now()}));
    }""")
    page=ctx.new_page()
    page.set_default_timeout(8500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    loc=page.locator
    def click(selector):
        loc(selector).click()
    def tab(view):
        click('#tabs [data-v='+view+']')
    def route(view):
        click('button[data-route="'+view+'"]')
    def shot(name):
        page.screenshot(path=str(out/('chess77-'+name+'.png')))
    page.goto(BASE)
    expect(loc('#eloGoalStatus')).to_contain_text('1380')
    page.wait_for_selector('#engDot.on')
    tab('progress')
    expect(loc('.cal-day')).to_have_count(30)
    loc('#statsPeriod').select_option('7')
    expect(loc('.cal-day')).to_have_count(7)
    loc('.cal-day').first.click()
    expect(loc('.cal-day').first).to_have_attribute('aria-pressed','true')
    route('progress/path')
    expect(loc('.path-item')).to_have_count(5)
    expect(loc('#pathSkills button')).to_have_count(6)
    expect(loc('#skillRadar circle')).to_have_count(0)
    expect(loc('#skillRadar text')).to_have_text(['Mat','Prises','Roi','Ouverture','Finales','Calcul'])
    click('[data-stage="0"]')
    expect(loc('#acLesson')).to_be_visible()
    title=loc('#acTitle').inner_text()
    tab('home')
    expect(loc('#dailyStart')).to_have_text('Reprendre')
    click('#dailyStart')
    expect(loc('#acTitle')).to_have_text(title)
    click('#acBack')
    tab('progress')
    route('progress/path')
    click('[data-stage="3"]')
    expect(loc('#egPlay')).to_be_visible()
    expect(loc('#efLevel')).to_have_value('2')
    click('#egBack')
    tab('progress')
    route('progress/path')
    click('#pathSkills [data-topic=mate]')
    expect(loc('#ciSessionFocus')).to_have_value('mate')
    loc('#ciSessionSize').select_option('3')
    click('#ciSessionStart')
    expect(loc('#ciHint')).to_be_enabled()
    click('#ciSessionSkip')
    tab('home')
    expect(loc('#dailyKicker')).to_have_text('Position 2 sur 3')
    shot('resume')
    page.reload()
    click('#dailyStart')
    expect(loc('#ciSessionCount')).to_contain_text('1 / 3')
    expect(loc('#ciBoard .sq')).to_have_count(64)
    click('[data-board-view=ci]')
    expect(loc('#tabs')).to_be_hidden()
    expect(loc('#ciHint')).to_be_visible()
    shot('focus')
    click('[data-board-view=ci]')
    expect(loc('#tabs')).to_be_visible()
    page.on('dialog',lambda dialog:dialog.accept())
    click('#ciSessionReset')
    tab('train')
    click('#v-train [data-v=open]')
    expect(loc('#dueOpening')).to_be_hidden()
    page.evaluate("""()=>{
        const bundle=JSON.parse(localStorage.getItem('cc_bundle_v2'));
        bundle.state.rep['w_e4:'+REP.w_e4.lines[1][1]]={b:1,due:Date.now()-1};
        localStorage.setItem('cc_bundle_v2',JSON.stringify(bundle));
    }""")
    page.reload()
    page.locator('#ogTools > summary').click()
    page.locator('#ogLibrary').click()
    expect(loc('#dueOpening')).to_have_text('Réviser · 1')
    click('#dueOpening')
    expect(loc('#opLineName')).to_contain_text('Deux cavaliers')
    click('#treeShortcut')
    expect(loc('#opTree')).to_be_visible()
    click('#v-open [data-back-practice]')
    click('#v-train [data-v=ana]')
    loc('#anaOn').uncheck()
    for square in ['f2','f3','e7','e5','g2','g4','d8','h4']:
        click('#anaBoard [data-sq='+square+']')
    expect(loc('#anaMoves')).to_contain_text('Qh4')
    if not loc('#anaReviewDepth').is_visible():
        click('#v-ana .analysis-tools summary')
    loc('#anaReviewDepth').select_option('12')
    click('#anaReview')
    expect(loc('#anaFocus [data-replay]').first).to_be_visible(timeout=50000)
    assert 1 <= loc('#anaFocus [data-replay]').count() <= 3
    loc('#anaFocus summary').first.click()
    expect(loc('#anaFocus details b').first).to_be_visible()
    loc('#anaFocus [data-replay]').first.click()
    expect(loc('#ciPractice')).to_be_visible()
    tab('home')
    expect(loc('#coachTip')).to_be_visible()
    tab('account')
    click('#deviceTransfer')
    expect(loc('#privateBackup')).to_be_hidden()
    with page.expect_download() as save:
        click('#deviceSave')
    loc('#deviceFile').set_input_files(save.value.path())
    click('[data-backup="0"]')
    expect(loc('#backupApply')).to_be_visible()
    click('#genClose')
    print("Parcours, reprise, concentration, analyse réelle, correction et transfert OK",flush=True)
    # Ces données fictives restent strictement dans le contexte isolé.
    profile={**PROFILE,'summary':{'active_days':2,'trophies':4},'shared_at':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    friends=[{**profile,'nickname':'Ami','status':'accepted','summary':{'active_days':3,'trophies':1}},
             {**profile,'nickname':'Invitation','status':'pending','incoming':True},
             {**profile,'nickname':'Privé','status':'accepted','summary':None}]
    def fetch_snapshot(r):
        if r.request.method=='OPTIONS':
            return r.fallback()
        r.fulfill(json={'profile':profile,'friends':friends},headers={'Access-Control-Allow-Origin':'*'})
    ctx.route(ORIGIN+'/**/coach_social_snapshot',fetch_snapshot)
    page.goto(BASE+'amis.html')
    expect(loc('#rankingList li')).to_have_count(2)
    expect(loc('#rankingList li').first).to_contain_text('Ami')
    loc('#rankingMetric').select_option('trophies')
    expect(loc('#rankingList li').first).to_contain_text('(toi)')
    print('Classement avec données partagées uniquement OK',flush=True)
    # Un serveur simulé permet de vérifier le parcours facultatif.
    requests=[]
    stored={}
    def configure(r):
        res=r.fetch()
        r.fulfill(response=res,body=res.text()+'\nwindow.CHESS_COACH_PRIVATE_BACKUPS=true;')
    def cloud(r):
        if r.request.method=='OPTIONS':
            return r.fallback()
        data=r.request.post_data_json
        action=data['p_action']
        requests.append(action)
        if action=='write':
            stored['payload']=data['p_payload']
        res={'nickname':'Test local','revision':'v1' if stored else None}
        if action=='read':
            res={'payload':stored['payload']}
        r.fulfill(json=res,headers={'Access-Control-Allow-Origin':'*'})
    ctx.route(BASE+'social-config.js',configure)
    ctx.route(ORIGIN+'/**/coach_social_backup',cloud)
    page.goto(BASE+'#account')
    click('#deviceTransfer')
    assert not requests
    click('#cloudCheck')
    expect(loc('#cloudStart')).to_be_visible()
    assert requests==['info']
    click('#cloudStart')
    expect(loc('#cloudStop')).to_be_visible()
    assert requests==['info','write']
    click('#genClose')
    click('#homeDisplay')
    page.wait_for_timeout(2300)
    assert requests==['info','write','write'],requests
    click('#deviceTransfer')
    click('#cloudStop')
    click('#cloudRead')
    expect(loc('[data-backup="0"]')).to_be_visible()
    assert not errors,errors
    print('Activation explicite, enregistrement et récupération simulés OK')
    browser.close()
