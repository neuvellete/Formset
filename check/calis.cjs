// Validate all ten levels, optional bar sessions, navigation and local progress.
'use strict'
const {chromium}=require('playwright')
const path=require('node:path'),assert=require('node:assert/strict')
const origin='https://appassets.androidplatform.net'
async function run(browser,width){
 const mobile=width<800
 const p=await browser.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const hit=sel=>mobile?p.locator(sel).tap():p.locator(sel).click()
 const click=a=>hit('[data-a="'+a+'"]')
 const level=n=>hit('[data-calis-level="'+n+'"]')
 const fit=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow at '+width)
  if(process.env.SCREENSHOTS)await p.screenshot({path:'check/calis-'+name+'-'+width+'.jpg',quality:90})
 }
 const finish=async()=>{
  await p.evaluate(()=>{
   for(let i=0;i<130&&state.active;i++)document.querySelector('[data-a=done],[data-a=skipRest]').click()
  })
  assert.equal(await p.locator('.finish').count(),1)
 }
 await p.goto(origin+'/index.html')
 await click('browse');await click('nav:calis')
 assert.equal(await p.locator('.calisIntro [data-a="nav:library"]').count(),1)
 await click('nav:library');await click('returnSetup')
 for(const [field,value] of Object.entries({age:17,kg:65,cm:172}))await p.fill('[name='+field+']',String(value))
 await hit('#setup [type=submit]');await hit('#setup [type=submit]')
 await click('nav:calis');await fit('start')
 assert.equal(await p.locator('[data-calis-level]').count(),10)
 assert.ok(await p.locator('.calisSafety').innerText().then(t=>t.includes('supervision')))
 const sessions=await p.evaluate(()=>calisLevels.flatMap((level,i)=>
  ['full',...(level.bar?['bar']:[]),...(level.floor?['floor']:[])].map(mode=>{
   const session=calisSession(i+1,mode==='bar',mode==='floor')
   return {floor:session.calisFloor,name:session.title,bar:session.calisBar,minutes:estimate(session),
    checks:session.moves.map(m=>!!(moves[m.id]&&thumbnails[m.id]&&m.sets>=1&&m.sets<=3&&
      m.rest>=0&&m.rest<=90&&((m.seconds>0)!==(m.reps>0))&&m.each===bySide.has(m.id)&&
      (m.seconds>0)===timers.has(m.id)))}
  })))
 assert.equal(sessions.length,17)
 assert.equal(sessions.filter(s=>s.bar).length,4)
 assert.equal(new Set(sessions.filter(s=>!s.floor).map(s=>s.name)).size,10)
 for(const s of sessions)assert.ok(s.minutes>=8&&s.minutes<=40&&s.checks.every(Boolean),s.name)
 assert.equal(sessions.filter(s=>s.floor).length,3)
 assert.deepEqual(await p.evaluate(()=>{
  const ids=new Set(calisLevels.slice(5).flatMap((_,i)=>['A','B'].flatMap(letter=>calisSession(i+6,false,false,letter).moves.map(m=>m.id))))
  return [catalog.length,calisDrills.length,calisDrills.every(d=>ids.has(d.id)),
   catalog.some(d=>d.calisOnly||d.id.startsWith('cal_')),
   program.some(s=>s.moves.some(m=>m.id.startsWith('cal_')))]
 }),[584,16,true,false,false])
 for(let n=6;n<=10;n++){
  await level(n);await fit('level'+n)
  if(n===6||n===10){
   const move=n===6?'cal_press':'cal_handstand'
   assert.equal(await p.locator('.calisPreview').getAttribute('data-a'),'guide:'+move)
   assert.equal(await p.locator('#calisRows [data-a="guide:'+move+'"]').count(),1)
   await hit('.calisPreview')
   await p.locator('.studio canvas.athlete').first().waitFor()
   await p.locator('[data-view="gif"]').first().click()
   await p.locator('dialog [data-art]').evaluate(img=>img.decode())
   assert.equal(await p.locator('dialog [data-a^="fav:"]').count(),0)
   await hit('dialog [data-play]');await hit('dialog [data-step]');await click('close')
  }
  if(n>=8){
   await hit('[data-calis-floor]')
   assert.equal(await p.locator('.calisLead h2').textContent(),'Floor practice')
   assert.equal(await p.locator('#calisRows [data-a^="guide:cal_box"],#calisRows [data-a^="guide:cal_wall"],#calisRows [data-a="guide:cal_handstand"],#calisRows [data-a="guide:cal_walk"]').count(),0)
   await hit('[data-calis-floor]')
  }
 }
 await level(1)
 await hit('.calisPreview')
 await p.locator('.studio canvas.athlete').first().waitFor()
 await p.locator('[data-view="gif"]').first().click()
 await p.locator('dialog [data-art]').evaluate(img=>img.decode());await click('close')
 await hit('[data-calis-start]');await click('skip');await finish()
 assert.equal(await p.evaluate(()=>!!state.calis?.done?.[1]),false)
 await click('nav:calis')
 await hit('[data-calis-start]');await click('leave');await click('saveLeave');await p.reload()
 await click('resume');await finish()
 assert.equal(await p.evaluate(()=>state.calis.done[1]),1)
 assert.equal(await p.evaluate(()=>state.day),0)
 await click('nav:calis');await fit('done')
 await hit('[data-calis-next]')
 assert.equal(await p.locator('[data-calis-level="2"]').getAttribute('aria-pressed'),'true')
 for(let i=3;i<=6;i++){
  await level(i)
  const first=await p.locator('#calisRows').innerText()
  await hit('[data-calis-bar]')
  assert.notEqual(await p.locator('#calisRows').innerText(),first)
  assert.ok(await p.locator('.calisSetup').isVisible())
  await fit('bar'+i)
 }
 await hit('[data-calis-start]');await finish()
 assert.deepEqual(await p.evaluate(()=>state.calis.withBar),{'6':1})
 await p.reload();await click('nav:calis')
 assert.equal(await p.locator('[data-calis-level="6"]').getAttribute('aria-pressed'),'true')
 assert.match(await p.locator('.calisIntro').innerText(),/2 of 10/)
 assert.equal(await p.locator('[data-calis-bar]').isChecked(),false)
 await level(10);await hit('[data-calis-floor]');await hit('[data-calis-start]');await finish()
 assert.deepEqual(await p.evaluate(()=>[state.calis.floor[10],!!state.calis.done[10],state.day]),[1,false,0])
 await click('nav:calis');await hit('[data-calis-start]');await finish()
 await p.reload();await click('nav:calis')
 assert.deepEqual(await p.evaluate(()=>[state.calis.floor[10],state.calis.done[10],state.day]),[1,1,0])
 assert.match(await p.locator('.calisIntro').innerText(),/3 of 10/)
 await click('nav:profile');await click('erase');await click('eraseYes')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.formset_v1).calis),undefined)
 assert.deepEqual(errors,[])
 await p.close()
 console.log(width,'Calisthenics levels, GIF, bar options, partial sessions, resume and completion passed.')
}
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const w of [390,320,1320])await run(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
