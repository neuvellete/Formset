// A complete on-device plan flow using only local app files. Optional IOS_WEBKIT=1.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const origin='https://appassets.androidplatform.net'
const jumps=new Set(['jumpingJack','highKnees','fastFeet','cv_buttKick','cv_line','cv_pogo','cv_seal','cv_ski'])

async function run(browser,width){
 const touch=width<800
 const p=await browser.newPage({viewport:{width,height:844},isMobile:touch,hasTouch:touch,serviceWorkers:'block'})
 const errors=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',error=>errors.push(error.message))
 await p.route('**/*',route=>{
  const u=new URL(route.request().url())
  if(u.origin!==origin){errors.push('Unexpected resource '+u.origin);return route.abort()}
  return route.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const press=selector=>touch?p.locator(selector).first().tap():p.locator(selector).first().click()
 const action=name=>press('[data-a="'+name+'"]')
 const submit=()=>press('#setup button[type=submit]')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1))
 const week=()=>p.evaluate(()=>program.map(s=>({
   type:s.type,goal:s.goal,lowImpact:s.lowImpact,title:s.title,moves:s.moves,
   names:s.moves.filter(m=>m.phase==='Workout').map(m=>moves[m.id].title).join(' · '),
   equipment:[...new Set(s.moves.map(m=>moves[m.id].equipment))],
   seconds:s.moves.reduce((n,m)=>n+m.sets*((m.seconds||m.reps*3)*(m.each?2:1)+m.rest),0)
 })))
 const fit=async label=>{
  await p.evaluate(()=>document.fonts.ready)
  const overflow=await p.evaluate(()=>{
   const bad=[]
   if(document.documentElement.scrollWidth>innerWidth)bad.push('page')
   for(const el of document.querySelectorAll('dialog[open],.weekBar,.weekPreview,.weekPreview summary,.weekPreview details,.impactChoice,.planEquipment,.sessionHero')){
    if(el.scrollWidth>el.clientWidth+1)bad.push(el.className||el.tagName)
   }
   return bad
  })
  assert.deepEqual(overflow,[],label+' overflow at '+width+'px '+overflow.join(' '))
  if(process.env.PLANNER_SHOTS)await p.screenshot({path:path.resolve(process.env.PLANNER_SHOTS,label+width+'.jpg'),quality:85})
 }
 const verify=(days,goal,type)=>{
  assert.equal(days.length,4)
  assert.equal(new Set(days.map(s=>s.names)).size,4)
  assert.ok(days.some(s=>s.equipment.includes(type)))
  for(const s of days){
   assert.equal(s.type,type)
   assert.equal(s.goal,goal)
   assert.equal(s.seconds,3600)
   assert.equal(s.lowImpact,true)
   assert.ok(s.equipment.every(kind=>kind===type||kind==='home'))
   assert.equal(new Set(s.moves.map(m=>m.id)).size,s.moves.length)
   for(const m of s.moves){
    assert.ok(!jumps.has(m.id),'Unexpected jumping exercise '+m.id)
    assert.ok(!m.id.startsWith('cal_'),'Calisthenics skill leaked into weekly plan')
   }
  }
 }
 const preview=async()=>{
  await action('remix')
  const dialog=p.locator('dialog[open]')
  await dialog.waitFor()
  assert.match(await dialog.getAttribute('aria-label'),/week 2/i)
  assert.deepEqual(await dialog.locator('.weekPreview summary span').allTextContents(),Array(4).fill('60 min'))
  await press('.weekPreview summary')
  assert.ok(await p.locator('.weekPreview details[open] p').isVisible())
  await fit('preview')
  return dialog.locator('.weekPreview details p').allTextContents()
 }
 await p.goto(origin+'/index.html')
 for(const [name,v] of Object.entries({age:28,kg:68,cm:170}))await p.fill('#setup [name='+name+']',String(v))
 await action('select:goal:athletic')
 await submit()
 await action('select:type:db')
 await action('select:skill:advanced')
 await press('#noJump')
 await action('select:days:4')
 await action('select:minutes:60')
 assert.ok(await p.locator('#noJump').isChecked(),'Setting was lost during a redraw')
 await fit('preferences')
 await submit()
 await p.locator('.weekBar').waitFor()
 const initial=await week()
 verify(initial,'athletic','db')
 const seed=(await read()).profile.planSeed
 assert.ok(Number.isSafeInteger(seed)&&seed>0)
 assert.match(await p.innerText('main .under'),/Athletic performance/)
 assert.match(await p.innerText('.weekBar'),/Week 1 · Low impact/)
 assert.match(await p.innerText('.sessionHero'),/60 min/)
 assert.equal(await p.locator('.lineup .moveRow').count(),initial[0].moves.length)
 await fit('plan')
 await action('day:1')
 await p.reload()
 await p.locator('.weekBar').waitFor()
 assert.deepEqual(await week(),initial)
 assert.equal((await read()).day,1)
 assert.equal(await p.locator('.day.selected').getAttribute('data-a'),'day:1')
 await action('start')
 await action('leave')
 await action('saveLeave')
 const saved=await read()
 assert.equal(saved.active.planIndex,1)
 const next=await preview()
 assert.notDeepEqual(next,initial.map(s=>s.names))
 await press('dialog button.action[data-a=close]')
 assert.deepEqual(await read(),saved)
 assert.deepEqual(await week(),initial)
 assert.deepEqual(await preview(),next)
 await action('useWeek')
 const changed=await read(),after=await week()
 assert.equal(changed.profile.planSeed,seed)
 assert.equal(changed.profile.rotation,1)
 assert.equal(changed.day,0)
 assert.equal(changed.active.planIndex,null)
 assert.deepEqual(changed.active.session,saved.active.session)
 assert.deepEqual(after.map(s=>s.names),next)
 verify(after,'athletic','db')
 await p.reload()
 await p.locator('.weekBar').waitFor()
 assert.deepEqual(await week(),after)
 assert.match(await p.innerText('.weekBar'),/Week 2 · Low impact/)
 await action('resume');await action('leave');await action('discard')
 await action('nav:profile');await action('edit')
 await action('select:goal:calisthenics')
 await submit()
 assert.ok(await p.locator('#noJump').isChecked())
 await fit('bodyweight')
 await submit()
 await p.locator('.weekBar').waitFor()
 const switched=await read()
 assert.equal(switched.profile.type,'home')
 assert.equal(switched.profile.goal,'calisthenics')
 assert.equal(switched.profile.minutes,60)
 assert.equal(switched.profile.rotation,0)
 assert.match(await p.innerText('main .under'),/Calisthenics/)
 assert.match(await p.innerText('.sessionHero'),/bodyweight/i)
 const home=await week()
 verify(home,'calisthenics','home')
 await fit('calisthenics')
 await action('nav:profile')
 assert.match(await p.innerText('.profile'),/Bodyweight/)
 await p.reload()
 await p.locator('.weekBar').waitFor()
 assert.deepEqual(await week(),home)
 assert.deepEqual(errors,[])
 await p.close()
 console.log(width,'weekly plan persistence, 60 minutes, low impact, remix preview, resume and Calisthenics passed')
}
;(async()=>{
 const useWebkit=process.env.IOS_WEBKIT==='1'
 const browser=await (useWebkit?webkit:chromium).launch({headless:true,executablePath:useWebkit?process.env.IOS_WEBKIT_PATH:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const width of [320,390,1320])await run(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
