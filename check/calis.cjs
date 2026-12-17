// Validate all six levels, optional bar sessions, navigation and local progress.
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
 assert.equal(await p.locator('[data-calis-level]').count(),6)
 assert.ok(await p.locator('.calisSafety').innerText().then(t=>t.includes('supervision')))
 const sessions=await p.evaluate(()=>calisLevels.flatMap((level,i)=>
  (level.bar?[false,true]:[false]).map(bar=>{
   const session=calisSession(i+1,bar)
   return {name:session.title,bar:session.calisBar,minutes:estimate(session),
    checks:session.moves.map(m=>!!(moves[m.id]&&thumbnails[m.id]&&m.sets>=1&&m.sets<=3&&
      m.rest>=0&&m.rest<=90&&((m.seconds>0)!==(m.reps>0))&&m.each===bySide.has(m.id)&&
      (m.seconds>0)===timers.has(m.id)))}
  })))
 assert.equal(sessions.length,10)
 assert.equal(sessions.filter(s=>s.bar).length,4)
 assert.equal(new Set(sessions.map(s=>s.name)).size,6)
 for(const s of sessions)assert.ok(s.minutes>=8&&s.minutes<=40&&s.checks.every(Boolean),s.name)
 await hit('.calisPreview');await p.locator('dialog [data-art]').evaluate(img=>img.decode());await click('close')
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
 assert.match(await p.locator('.calisIntro').innerText(),/2 of 6/)
 assert.equal(await p.locator('[data-calis-bar]').isChecked(),false)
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
