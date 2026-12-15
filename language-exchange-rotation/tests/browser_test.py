"""Run: python -m http.server 8765 in parent dir, then python tests/browser_test.py.
Requires Python Playwright + installed Chromium. Uses only synthetic records.
"""
import json, os, pathlib, tempfile, time
from playwright.sync_api import sync_playwright
from PIL import Image
URL=os.getenv('ROTATION_URL')
OFFLINE=not URL
ROOT=pathlib.Path(__file__).resolve().parent.parent
ART=pathlib.Path(os.getenv('ROTATION_ARTIFACTS','/tmp/rotation-test-artifacts')); ART.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':1050},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
    errors=[]
    def new_page(memory=None):
        q=ctx.new_page(); q.on('pageerror',lambda e:errors.append(str(e)));q.on('dialog',lambda d:d.accept());q.clock.install()
        if OFFLINE:
            # Chromium may have an administrator policy blocking all URL navigation.
            # Render the exact source offline; storage and clipboard are test doubles on the opaque origin.
            html=(ROOT/'index.html').read_text(); html=html.replace('<link rel="stylesheet" href="styles.css?v=20261215-2">','<style>'+(ROOT/'styles.css').read_text()+'</style>')
            for name in ['translations.js','rotation.js','storage.js','export.js','live.js','live-ui.js','app.js']:
                html=html.replace('<script src="'+name+'?v=20261215-2"></script>','<script>'+(ROOT/name).read_text().replace('</script','<\\/script')+'</script>')
            shim="<script>window.__memory="+json.dumps(memory or {})+"; Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__memory[k]??null,setItem:(k,v)=>window.__memory[k]=String(v),removeItem:k=>delete window.__memory[k]}});Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.__clip=v,readText:async()=>window.__clip}});</script>"
            q.set_content(html.replace('<body>','<body>'+shim,1),wait_until='load')
        else:q.goto(URL,wait_until='networkidle')
        q.locator('#groups .seat').last.wait_for();return q
    page=new_page()
    def reload():
        global page
        if OFFLINE:
            memory=page.evaluate('window.__memory');page.close();page=new_page(memory)
        else:page.reload(wait_until='networkidle')
    get=lambda js:page.evaluate(js)
    click=lambda id:page.locator('#'+id).click()
    select=lambda id,v:page.locator('#'+id).select_option(str(v))
    fill=lambda id,v:page.locator('#'+id).fill(str(v))
    def setting(id,v):
        fill(id,v); page.locator('#'+id).dispatch_event('change')
    def download(id,name):
        with page.expect_download() as d: click(id)
        target=ART/name; d.value.save_as(target); assert target.stat().st_size>0; return target
    assert get('state.people.length')==20 and get('state.rounds.length')==4
    assert get('Rotation.validate(state.rounds,state.people,state.settings)') and get('Rotation.stats(state.rounds,state.people).repeat')==0
    assert page.locator('.table-card').count()==5 and page.locator('.seat').count()==20
    assert page.locator('#clock').inner_text()=='30:00'
    page.screenshot(path=ART/'desktop.png',full_page=True)
    for loc in ['ko','ja','zh','id','en']:
        select('locale',loc); assert get('Array.from(document.querySelectorAll("[data-i]")).every(e=>e.id==="add"||e.id==="fullscreen"||(I18n.dict[e.dataset.i]&&e.textContent!==e.dataset.i&&e.textContent===I18n.translate(locale,e.dataset.i)))')
        assert page.locator('#locale').input_value()==loc
        assert get('document.documentElement.lang')==('zh-Hant' if loc=='zh' else loc)
    print('PASS: default schedule, no repeated pair, five locales')
    click('next'); assert get('state.view')==1; click('prev'); assert get('state.view')==0
    select('roundSelect','3'); click('all'); assert page.locator('.round-block').count()==4
    reload(); assert get('state.view')==3 and get('state.all')
    click('current'); assert get('state.view')==0 and not get('state.all')
    before=get('state.rounds[0]'); click('future'); assert get('state.rounds[0]')==before and get('Rotation.validate(state.rounds,state.people,state.settings)')
    click('fullscreen'); page.wait_for_timeout(100); assert get('!!document.fullscreenElement || document.querySelector("#board").classList.contains("presentation")'); click('fullscreen'); page.wait_for_timeout(100)
    print('PASS: round navigation, future regeneration, presentation and refresh')
    page.locator('#customForm').locator('..').locator('summary').click(); fill('customCode','AR'); fill('customName','العربية'); page.locator('#customForm button').click(); assert get('state.custom[0].code')=='AR'
    fill('pName','김민준 山田 陳小明'); select('pLang','JP'); select('pGender','U'); select('pSecondary','AR'); click('add'); assert get('state.people.length')==21
    fill('search','陳小明'); assert page.locator('.person').count()==1; page.locator('.person [data-edit]').click(); fill('pName','山田 花子'); click('add'); assert get('state.people.at(-1).name')=='山田 花子'
    fill('search','山田'); page.locator('.person [data-remove]').click(); assert get('state.people.length')==20; fill('search','')
    click('clear'); assert get('state.people.length')==0
    page.locator('#paste').locator('..').locator('summary').click(); fill('paste','name,language,gender,secondary_language\n同名,JP,,KR\n同名,KR,F,\n"김,민준",AR,M,EN\n陳小明,ZH,O,JP'); click('pasteAdd'); assert get('state.people.length')==4 and get('state.people[0].gender')=='U' and get('state.people[0].id!==state.people[1].id')
    setting('duration',125); click('generate'); assert get('state.rounds.length')==5 and get('ds().at(-1).end-ds().at(-1).start')==5 and get('Rotation.validate(state.rounds,state.people,state.settings)')
    assert page.locator('.table-card').count()==5
    csv=download('csvOut','participants.csv'); assert '陳小明' in csv.read_text('utf-8-sig')
    assignments=download('csvRounds','assignments.csv'); assert len(assignments.read_text('utf-8-sig').splitlines())==21
    js=download('jsonOut','event.json'); data=json.loads(js.read_text()); assert len(data['rounds'])==5
    png=download('pngOne','round.png'); image=Image.open(png); assert image.width>=1000 and image.height>=500
    png=download('pngAll','all-rounds.png'); assert Image.open(png).height>image.height
    click('copyOne'); assert '同名' in get('navigator.clipboard.readText()');click('copyAll');assert 'Round 5' in get('navigator.clipboard.readText()')
    get('window.print=()=>{window.printCount=document.querySelectorAll("#printArea .round-block").length}')
    click('printOne');assert get('printCount')==1;click('printAll');assert get('printCount')==5
    click('clear'); click('csvIn'); page.locator('#importFile').set_input_files(csv); page.wait_for_function('state.people.length===4'); assert get('state.people[0].name')=='同名'
    click('jsonIn'); page.locator('#importFile').set_input_files(js); page.wait_for_function('state.rounds.length===5'); assert get('state.people[2].lang')=='AR'
    print('PASS: Unicode, duplicate names, custom languages, CRUD, search, paste, CSV/JSON/PNG, clipboard and print')
    fill('sessionName','Test A');click('save'); assert get('store.sessions.length')==1
    fill('sessionName','Renamed A');click('rename');assert get('store.sessions[0].name')=='Renamed A'
    fill('sessionName','Test B');click('save'); assert get('store.sessions.length')==2
    id1=get('store.sessions[0].id');select('sessionList',id1);click('load');assert get('activeSession')==id1
    reload(); assert get('state.people.length')==4 and get('state.rounds.length')==5 and get('store.sessions.length')==2
    select('sessionList',get('store.sessions[1].id'));click('delete');assert get('store.sessions.length')==1
    print('PASS: save, rename, multiple sessions, load, delete, refresh')
    click('start');page.clock.fast_forward(12000);assert page.locator('#clock').inner_text() in ['29:48','29:47']
    click('pause');elapsed=get('elapsed()');page.clock.fast_forward(30000);assert get('elapsed()')==elapsed
    click('resume');page.clock.fast_forward(31000);assert get('elapsed()')>=elapsed+31000
    click('timerNext');assert get('activeRound()')==1;click('timerPrev');assert get('activeRound()')==0
    click('timerNext');click('timerNext');click('timerNext');click('timerNext'); assert get('activeRound()')==4 and page.locator('#clock').inner_text().startswith('05:')
    page.clock.fast_forward(300000);assert page.locator('#timerStatus').inner_text()=='Event complete';click('reset');assert page.locator('#clock').inner_text()=='30:00'
    print('PASS: timestamp timer start/pause/resume/manual rotation/short final/completion/reset')
    # restore sample and check capacity validation
    click('sample');setting('duration',120);setting('max',3);click('generate');assert get('state.rounds.length')==0 and page.locator('#notice').get_attribute('class')=='error'
    setting('max',4);click('generate');assert get('state.rounds.length')==4
    select('locale','zh');page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300);assert get('document.documentElement.scrollWidth<=innerWidth');page.screenshot(path=ART/'mobile.png',full_page=True)
    select('locale','ja');reload();assert page.locator('#locale').input_value()=='ja'
    assert not errors,errors
    print('PASS: mobile layout, locale retention, no JavaScript errors')
    browser.close()
