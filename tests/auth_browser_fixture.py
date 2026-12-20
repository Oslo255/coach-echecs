"""Only test-side simulated authorization; never deployed in application code."""
import json
ORIGIN='https://nvsibpamvqzqmrlfonsy.supabase.co'
PROFILE={'nickname':'Test local','invite_code':'a'*32,'summary':None,'shared_at':None}
SESSION_KEY='coach_social_session_v1:'+ORIGIN
VERIFIED_KEY='coach_social_verified_v1:'+ORIGIN
def attach(ctx,profile=PROFILE,authenticated=True,deny=False):
    if authenticated:
        ctx.add_init_script("""if(!sessionStorage.getItem('coach_fixture_initialized')) {const session={access_token:'test_access_token_not_real_123456',refresh_token:'test_refresh_token_not_real',expires_at:Date.now()/1000+3600};sessionStorage.setItem(%s,JSON.stringify(session));sessionStorage.setItem(%s,String(session.expires_at));sessionStorage.setItem('coach_fixture_initialized','1');}"""%(json.dumps(SESSION_KEY),json.dumps(VERIFIED_KEY)))
    def auth(route):
        if route.request.method=='OPTIONS':
            return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey,authorization,content-type,accept','Access-Control-Allow-Methods':'POST,OPTIONS'})
        if route.request.url.endswith('/coach_social_snapshot'):
            return route.fulfill(status=401 if deny else 200,json={'profile':profile,'friends':[]},headers={'Access-Control-Allow-Origin':'*'})
        return route.fulfill(status=200,json=None,headers={'Access-Control-Allow-Origin':'*'})
    ctx.route(ORIGIN+'/**',auth)
