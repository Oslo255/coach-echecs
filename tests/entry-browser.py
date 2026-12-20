"""Real Chromium navigation, simulated Supabase responses only. No account data."""
from playwright.sync_api import sync_playwright
from auth_browser_fixture import attach, SESSION_KEY, VERIFIED_KEY
import os,json
BASE='http://127.0.0.1:8765/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    # Anonymous visitor cannot enter the coach, even with an internal hash.
    ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
    page=ctx.new_page();page.goto(BASE+'#open');page.wait_for_url('**/amis.html?entry=1')
    page.locator('#googleLogin').wait_for(state='visible')
    assert page.locator('#socialTitle').inner_text()=='Coach d’échecs'
    assert not page.locator('#backHome').is_visible()
    assert page.evaluate("sessionStorage.getItem('coach_login_return_v1')")=='#open'
    print('OK visiteur non connecté : redirection sans accès au coach')
    # User with a verified remote profile enters original selected section.
    page.evaluate("""([k,v])=>{const s={access_token:'test_access_token_not_real_123456',refresh_token:'test_refresh_token_not_real',expires_at:Date.now()/1000+3600};sessionStorage.setItem(k,JSON.stringify(s));sessionStorage.setItem(v,String(s.expires_at));}""",[SESSION_KEY,VERIFIED_KEY])
    attach(ctx,authenticated=False)
    page.reload();page.wait_for_url('**/#open')
    page.wait_for_function("document.documentElement.dataset.coachEntry==='ready'")
    page.locator('#v-open').wait_for(state='visible')
    print('OK profil existant : retour à la section demandée')
    # Expired/invalid online session has no application access.
    ctx2=browser.new_context(service_workers='block');attach(ctx2,deny=True);q=ctx2.new_page();q.goto(BASE);q.wait_for_url('**/amis.html?entry=1')
    q.locator('#googleLogin').wait_for(state='visible')
    assert q.evaluate("(key)=>sessionStorage.getItem(key)",SESSION_KEY) is None
    print('OK session refusée : effacée et redirigée')
    # Existing verified account without a nickname must create the profile first.
    ctx3=browser.new_context(service_workers='block');attach(ctx3,profile=None);q=ctx3.new_page();q.goto(BASE);q.wait_for_url('**/amis.html?entry=1');q.locator('#nicknameForm').wait_for(state='visible')
    assert not q.locator('#socialDashboard').is_visible()
    print('OK nouveau compte : pseudo demandé avant accès')
    # Offline reload in the same authenticated session uses only prevalidated marker.
    ctx4=browser.new_context(service_workers='block');attach(ctx4);q=ctx4.new_page();q.goto(BASE)
    q.wait_for_function("document.documentElement.dataset.coachEntry==='ready'")
    q.evaluate("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    q.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    q.reload();q.wait_for_function("document.documentElement.dataset.coachEntry==='ready'")
    print('OK hors ligne : session déjà vérifiée non expirée')
    browser.close()
