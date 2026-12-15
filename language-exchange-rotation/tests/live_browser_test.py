"""Offline Chromium regression for live attendance; test doubles for storage only on opaque origin."""
import json, os, pathlib, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent
ART=pathlib.Path(os.getenv('LIVE_ARTIFACTS','/tmp/live-rotation-artifacts'));ART.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':1050},accept_downloads=True)
    errors=[]
    def open_page(memory=None):
        p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());p.clock.install()
        html=(ROOT/'index.html').read_text().replace('<link rel="stylesheet" href="styles.css?v=20261215-2">','<style>'+(ROOT/'styles.css').read_text()+'</style>')
        for n in ['translations.js','rotation.js','storage.js','export.js','live.js','live-ui.js','app.js']:
            html=html.replace('<script src="'+n+'?v=20261215-2"></script>','<script>'+(ROOT/n).read_text().replace('</script','<\\/script')+'</script>')
        shim='<script>window.__memory='+json.dumps(memory or {})+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__memory[k]??null,setItem:(k,v)=>window.__memory[k]=String(v),removeItem:k=>delete window.__memory[k]}});</script>'
        p.set_content(html.replace('<body>','<body>'+shim,1),wait_until='load');p.locator('#groups .seat').last.wait_for();return p
    page=open_page();get=lambda js:page.evaluate(js);loc=lambda id:page.locator('#'+id);click=lambda id:loc(id).click();select=lambda id,v:loc(id).select_option(str(v));fill=lambda id,v:loc(id).fill(str(v))
    loc('liveEnabled').check();assert get('liveOn()') and get('state.rounds.length')==4
    assert get('Rotation.stats(state.rounds,state.people).repeat')==0
    click('start');page.clock.fast_forward(10000);click('timerNext');assert get('activeRound()')==1 and get('state.timer.completed')==1
    before=get('state.rounds.slice(0,2)');started=get('state.timer.startedAt');elapsed_before=get('elapsed()');ids=get('state.people.slice(0,2).map(p=>p.id)')
    for id,status in zip(ids,['away','left']):page.locator('[data-attendance="'+id+'"]').select_option(status)
    for name in ['New arrival A','New arrival B','New arrival C']:
        fill('pName',name);select('pLang','JP');click('add')
    assert get('state.people.length')==23 and get('L.roster(state).people.length')==21
    assert get('state.rounds.slice(0,2)')==before and get('state.rounds[2].flat().length')==21 and get('state.rounds[2].length')==6
    assert get('state.timer.startedAt')==started and get('elapsed()')>=elapsed_before
    click('liveApplyNow');assert get('state.rounds[0]')==before[0] and get('state.rounds[1].flat().length')==21 and get('state.rounds[1].length')==6
    for j,g in enumerate(before[1]):
        for pid in g:
            if pid not in ids:assert pid in get('state.rounds[1]')[j]
    assert get('state.timer.startedAt')==started
    select('liveApply','now');page.locator('[data-attendance="'+ids[0]+'"]').select_option('active');assert get('state.rounds[1].flat().length')==22
    click('liveUndo');assert get('state.rounds[1].flat().length')==21;click('liveRedo');assert get('state.rounds[1].flat().length')==22
    loc('liveAutoTables').uncheck();assert get('state.rounds[2].length')==5 and get('state.rounds[2].flat().length')==20
    loc('liveAutoTables').check();assert get('state.rounds[2].length')==6 and get('state.rounds[2].flat().length')==22
    loc('liveLocks').locator('..').locator('summary').click();page.locator('[data-lock="0"]').check();assert get('state.live.locks.includes(0)');click('liveRebalance');assert get('noticeKey')=='liveUnlockFirst';page.locator('[data-lock="0"]').uncheck()
    # Find an unlocked seat and move a participant; check no duplicate and preserve completed round.
    move=get('(()=>{const a=state.rounds[1];const to=a.findIndex(g=>g.length<state.settings.max);const from=a.findIndex((g,i)=>i!==to&&g.length);return [a[from][0],to]})()');page.locator('[data-move="'+move[0]+'"]').select_option(str(move[1]));assert move[0] in get('state.rounds[1]')[move[1]]
    assert get('L.validateRounds(state.rounds,state.people,state.settings)') and get('state.rounds[0]')==before[0]
    print('PASS: delayed/immediate attendance, arrivals/return, extra tables/waiting, locks/manual move, undo/redo, timer and history')
    for lang in ['ko','ja','zh','id','en']:
        select('locale',lang);assert get('Array.from(document.querySelectorAll("#livePanel [data-i]")).every(e=>I18n.dict[e.dataset.i]&&e.textContent!==e.dataset.i&&e.textContent===t(e.dataset.i))')
    page.screenshot(path=ART/'desktop-live.png',full_page=True)
    # Real PNG download of variable table counts and session export/import.
    with page.expect_download() as d:click('pngAll')
    d.value.save_as(ART/'live-all.png');assert Image.open(ART/'live-all.png').height>500
    with page.expect_download() as d:click('jsonOut')
    d.value.save_as(ART/'live-session.json');data=json.loads((ART/'live-session.json').read_text());assert data['live']['enabled'] and len(data['live']['history'])>=2
    fill('sessionName','Live test');click('save');snap=get('JSON.stringify(state.rounds)');memory=get('window.__memory');page.close();page=open_page(memory);assert get('JSON.stringify(state.rounds)')==snap and get('liveOn()') and get('state.timer.completed')==1
    assert get('state.live.events.length')>=6
    select('liveApply','next');loc('liveAutoBalance').uncheck();page.locator('[data-attendance="'+ids[0]+'"]').select_option('away');assert get('state.live.pending');click('timerNext');assert get('activeRound()')==2 and not get('state.live.pending') and get('state.rounds[2].flat().length')==21
    assert get('state.rounds[0]')==before[0] and get('L.validateRounds(state.rounds,state.people,state.settings)')
    page.set_viewport_size({'width':390,'height':844});assert get('document.documentElement.scrollWidth<=innerWidth');page.screenshot(path=ART/'mobile-live.png',full_page=True)
    assert not errors,errors
    print('PASS: five locales, live PNG/JSON, saved-session restoration, pending next-round safety, mobile, no JS errors')
    browser.close()
