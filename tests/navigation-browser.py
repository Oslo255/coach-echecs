"""Recette de navigation : serveur HTTP local port 8765, Playwright et Chromium requis."""
import os, datetime
from playwright.sync_api import sync_playwright, expect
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
    page.set_default_timeout(7000)
    # Retour et suivant conservent le bon panneau et son onglet principal.
    def check_route(route):
        section = '#v-'+route.split('/')[0]
        page.locator(section).wait_for()
        assert page.url.endswith('#'+route), page.url
        assert page.locator('.view:visible').count() == 1
        assert page.locator('#tabs [aria-current]:not([aria-current=false])').count() == 1
        if page.locator(section+' .subnav').count():
            selected = page.locator(section+' .subnav [aria-current=page]')
            expect(selected).to_have_attribute('data-route', route)
            panels = page.locator('[data-pane]:visible').evaluate_all('els => els.map(el => el.dataset.pane)')
            assert set(panels) == {route}, (route, panels)
        if page.locator(section+' .section-nav').count():
            selected = page.locator(section+' .section-nav [aria-current=page]')
            expect(selected).to_have_attribute('data-v', route)
            assert page.locator(section+' .activity-links button').count() == 5
            expect(page.locator(section+' [data-toggle-sound]')).to_be_visible()
            expect(page.locator(section+' [data-settings-board]')).to_be_visible()
    check_route('home/week')
    page.go_back()
    check_route('progress')
    page.go_forward()
    check_route('home/week')
    page.locator('button[data-route="home/week"]').press('ArrowRight')
    expect(page.locator('button[data-route="home/dashboard"]')).to_be_focused()
    page.keyboard.press('Enter')
    check_route('home/dashboard')
    assert page.locator('#dashSections').is_visible()
    page.locator('button[data-route=home]').click()
    for dest in ['open','puz','academy','ana','end']:
        page.locator('.quick-grid [data-route='+dest+']').click()
        check_route(dest)
        page.go_back()
        check_route('home')

    page.locator('#uiSearch').click()
    expect(page.locator('#findInput')).to_be_focused()
    page.locator('#findInput').fill('roque')
    expect(page.locator('#findResults button').first).to_contain_text('roque')
    page.locator('#findInput').press('Enter')
    check_route('academy')
    expect(page.locator('#acTitle')).to_contain_text('roque')
    page.locator('#acBack').click()
    page.locator('#v-academy [data-back-practice]').click()
    check_route('train')
    page.locator('#v-train [data-v=end]').click()
    page.locator('#endClassics').click()
    expect(page.locator('#egList')).to_be_visible()
    expect(page.locator('#efHome')).to_be_hidden()
    page.locator('#endGuided').click()
    expect(page.locator('#efHome')).to_be_visible()
    page.locator('#v-end [data-toggle-sound]').click()
    expect(page.locator('#v-end [data-toggle-sound]')).to_have_attribute('aria-pressed','false')
    page.locator('#v-end [data-toggle-sound]').click()
    page.locator('#v-end [data-settings-board]').click()
    expect(page.locator('#pref-board')).to_be_visible()
    page.locator('#dialogClose').click()
    page.locator('#tabs [data-v=home]').click()

    # Le raccourci de jeu doit reprendre la partie, sans ouvrir "Arrêter".
    page.locator('#engDot.on').wait_for()
    page.locator('#quickPlay').click()
    page.locator('#vsColor').select_option('w')
    page.locator('#vsGo').click()
    expect(page.locator('#vsStatus')).to_have_text('À toi de jouer')
    for tab, shortcut in [('home','quickPlay'),('train','portalPlay')]:
        page.locator('#tabs [data-v='+tab+']').click()
        expect(page.locator('#'+shortcut)).to_contain_text('Reprendre')
        page.locator('#'+shortcut).click()
        check_route('ana')
        assert not page.locator('#mGen').is_visible()
        expect(page.locator('#vsAdvice')).to_have_text('Entraînement repris.')
        expect(page.locator('#vsPause')).to_have_text('Pause')

    page.locator('#tabs [data-v=progress]').click()
    page.locator('button[data-route="progress/games"]').click()
    expect(page.locator('#trainingPlay')).to_have_text('Reprendre la partie')
    assert not page.locator('#trainingReview').is_visible()
    page.locator('#trainingPlay').click()
    page.locator('#vsResign').click()
    page.locator('#vsConfirmResign').click()
    page.locator('#tabs [data-v=progress]').click()
    page.locator('button[data-route="progress/games"]').click()
    expect(page.locator('#trainingStatus')).to_have_text('1 partie enregistrée')
    page.locator('#trainingReview').click()
    page.locator('[data-training="0"]').click()
    expect(page.locator('#vsTitle')).to_have_text('Bilan d’entraînement')
    page.locator('#tabs [data-v=progress]').click()
    for route in ['progress/path','progress/games','progress/goals','progress/awards','progress']:
        page.locator('button[data-route="'+route+'"]').click()
        check_route(route)
    page.locator('#tabs [data-v=coach]').click()
    page.locator('#ciSessionSize').select_option('8')
    for route in ['coach/strategy','coach/report','coach','coach/strategy']:
        page.locator('button[data-route="'+route+'"]').click()
        check_route(route)
    assert page.locator('#ciSessionSize').input_value() == '8'
    page.reload()
    check_route('coach/strategy')
    assert page.locator('#stStart').is_visible()

    # Un lundi de 30 minutes inclut aussi un cours dans le planning.
    page.clock.set_fixed_time(datetime.datetime(2026,12,21,12,tzinfo=datetime.timezone.utc))
    page.locator('#tabs [data-v=home]').click()
    page.locator('#dailyDetail summary').click()
    tasks = page.locator('[data-daily-kind]').evaluate_all('els => els.map(el => el.dataset.dailyKind)')
    assert len(tasks) == 3 and 'academy' in tasks, tasks
    page.locator('button[data-route="home/week"]').click()
    assert tasks == page.locator('[data-week-task]').evaluate_all('els => els.map(el => el.dataset.weekTask)')
    assert page.locator('#weekDays .week-day').count() == 7
    expect(page.locator('#weekDays .current')).to_have_attribute('aria-pressed','true')
    assert 'Cours interactif' in page.locator('#weekToday').inner_text()
    page.locator('#weekDays .current').press('ArrowRight')
    page.keyboard.press('Enter')
    expect(page.locator('#weekDayTitle')).to_contain_text('Mardi')
    expect(page.locator('.week-note')).to_be_visible()
    page.locator('#weekDays button').last.click()
    expect(page.locator('#weekDayTime')).to_have_text('Jour libre')
    expect(page.locator('[data-week-free]')).to_be_visible()
    expect(page.locator('#weekDays .current')).to_have_attribute('aria-current','date')
    page.locator('#weekPanel details').filter(has=page.locator('#weekOverview')).locator('summary').click()
    expect(page.locator('#weekOverview button')).to_have_count(7)
    page.locator('#weekOverview button').first.click()
    expect(page.locator('#weekDays .current')).to_be_focused()
    expect(page.locator('#weekDayTitle')).to_have_text('Aujourd’hui')
    assert tasks == page.locator('[data-week-task]').evaluate_all('els => els.map(el => el.dataset.weekTask)')
    page.locator('[data-week-task=academy]').click()
    check_route('academy')
    assert page.locator('#acLesson').is_visible()
    page.locator('#v-academy [data-back-practice]').press('ArrowRight')
    expect(page.locator('#v-academy [data-toggle-sound]')).to_be_focused()
    page.set_viewport_size({'width':1280,'height':844})
    page.locator('#v-academy .section-nav [data-v=academy]').press('ArrowRight')
    page.keyboard.press('Enter')
    check_route('puz')
    expect(page.locator('#v-puz .section-nav [data-v=puz]')).to_be_focused()

    page.set_viewport_size({'width':390,'height':844})
    # Les sous-onglets restent lisibles en défilement et contrôlent les bons panneaux.
    page.locator('#tabs [data-v=progress]').click()
    page.evaluate('window.scrollTo(0,600)')
    subnav = page.locator('#v-progress .subnav')
    expect(subnav).to_be_in_viewport(ratio=1)
    subnav.locator('[aria-current=page]').click()
    assert page.evaluate('window.scrollY') == 0
    page.locator('#quickLessons').click()
    check_route('progress/path')
    page.go_back()
    check_route('progress')
    page.locator('#quickTrophies').click()
    check_route('progress/awards')
    page.locator('#trophyFilter').select_option('tactical')
    expect(page.locator('#trophyGo')).to_be_visible()
    page.locator('#trophyGo').click()
    check_route('puz')
    assert page.locator('#tcMenu').evaluate('el => el.open')
    assert page.locator('.subnav button, .section-nav button').evaluate_all('''buttons=>buttons.every(b=>
        b.querySelector('svg[aria-hidden=true]') && b.innerText.trim() &&
        (b.hasAttribute('data-toggle-sound') ? ['false','true'].includes(b.getAttribute('aria-pressed')) :
         b.getAttribute('aria-controls').split(' ').every(id=>document.getElementById(id)))
    )''')
    routes = ['home','home/week','home/dashboard','train','coach','coach/strategy','coach/report',
              'progress','progress/path','progress/games','progress/goals','progress/awards','account','open','puz','end','ana','academy']
    for width in [320,360,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        for dest in routes:
            page.goto('http://127.0.0.1:8765/#'+dest)
            check_route(dest)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (width,dest)
            assert page.locator('nav:visible').evaluate_all('els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)'), (width,dest)
    # L'affichage agrandi doit pouvoir passer sur deux rangées sans défiler horizontalement.
    page.evaluate("document.documentElement.classList.add('large-text','high-contrast')")
    for width in [320,390,768]:
        page.set_viewport_size({'width':width,'height':844})
        for dest in ['home/week','coach/strategy','progress','open','academy']:
            page.goto('http://127.0.0.1:8765/#'+dest)
            check_route(dest)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (width,dest)
            assert page.locator('.view:visible nav button').evaluate_all(
                'bs=>bs.length>=3 && bs.every(b=>b.scrollWidth<=b.clientWidth+1 && b.offsetHeight>=44)'
            ), (width,dest)
    assert not errors, errors
    browser.close()
    print('Navigation validée sur cinq largeurs avec 18 destinations, historique, clavier et reprise de partie.')
