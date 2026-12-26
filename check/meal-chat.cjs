'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path'),assert=require('node:assert/strict')
const origin='https://appassets.androidplatform.net'
async function test(browser,width){
 const touch=width<720,age=width===320?17:26
 const p=await browser.newPage({viewport:{width,height:width===320?690:852},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app'+u.pathname)})
 })
 await p.addInitScript(age=>{
  if(!localStorage.formset_v1)localStorage.formset_v1=JSON.stringify({profile:{age,kg:66,cm:174,type:'home',gender:'skip',goal:'fitness',skill:'start',days:3,minutes:25,
  diet:'all',dietConfirmed:true,nutritionMode:age>=18?'adult':'general',activity:'light',reference:'male',planSeed:150},mealDay:0,mealPlan:[{id:'egg',meal:'breakfast',grams:50}]})
 },age)
 const hit=s=>p.locator(s).first().click()
 const a=name=>hit('[data-a="'+name+'"]')
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1))
 const send=async q=>{await p.fill('#mcForm input',q);await hit('#mcForm button')}
 const fit=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  const wide=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog,.mcScroll,#mcForm,.mcRange,.mcBottom,.mcMeals article')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName))
  assert.deepEqual(wide,[],name+' overflow '+width)
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'chat-'+name+width+'.jpg'),quality:92})
 }
 const example="I can't eat egg I can eat rotty"
 await p.goto(origin+'/index.html');await a('nav:food')
 await fit('food')
 const before=await get()
 await a('mealChat');await fit('new')
 await send(example)
 assert.match(await p.innerText('.mcRules'),/Avoid Eggs.*Prefer Roti/i)
 assert.equal(await p.locator('.mcMeals article').count(),4)
 assert.match(await p.innerText('.mcMeals'),/roti/i)
 assert.doesNotMatch(await p.innerText('.mcMeals'),/\beggs?\b|omelette/i)
 assert.equal(await p.locator('.mcTotals').count(),age>=18?1:0)
 await fit('preview')
 if(width===390){
   await send('How much protein in 2 rotis?')
   assert.match(await p.locator('.mcReply').last().innerText(),/80 g.*6.3 g protein/)
   await send('How much protein for kidney disease?')
   assert.match(await p.locator('.mcReply').last().innerText(),/clinician|dietitian/)
   assert.equal(await p.locator('#mcApply').count(),0)
 }
 await hit('dialog .round')
 assert.deepEqual(await get(),before)
 await p.fill('#askForm input',example);await hit('#askForm button')
 await send('No peanuts either')
 await send('More protein')
 assert.match(await p.innerText('.mcRules'),/protein sources/)
 assert.match(await p.innerText('.mcRules'),/Peanuts/)
 const first=await p.innerText('.mcMeals')
 await hit('#mcMore');assert.notEqual(await p.innerText('.mcMeals'),first)
 await send('plan my week')
 assert.equal(await p.locator('#mcReview details').count(),7)
 await hit('#mcReview summary')
 await fit('week')
 await hit('#mcApply')
 const remembered=await get()
 const days=[remembered.mealPlan,...Object.values(remembered.mealWeek).map(e=>e.plan)]
 assert.equal(days.length,7)
 assert.ok(remembered.foodPrefs.avoid.includes('egg')&&remembered.foodPrefs.avoid.includes('peanuts'))
 assert.ok(days.every(rows=>rows.every(r=>!remembered.foodPrefs.avoid.includes(r.id))&&rows.some(r=>r.id==='roti')))
 assert.ok(!JSON.stringify(remembered).includes("can't eat"))
 assert.equal(new Set(days.map(plan=>plan.map(r=>r.id).join(','))).size,7)
 await p.reload();await a('nav:food')
 await hit('[data-shopping-list]')
 for(const id of remembered.foodPrefs.avoid)assert.equal(await p.locator('[data-shopping-id="'+id+'"]').count(),0)
 await hit('dialog .round')
 await a('autoBudget');await hit('#mbReplace')
 assert.ok((await get()).mealPlan.every(r=>!remembered.foodPrefs.avoid.includes(r.id)))
 await p.fill('#mbSearch','egg')
 assert.equal(await p.locator('[data-add-food="egg"]').count(),0)
 await a('mealChat');await send('I cannot eat mysterybeans')
 assert.equal(await p.locator('#mcApply').count(),0)
 await send('I only have roti')
 assert.equal(await p.locator('#mcApply').count(),0)
 await fit('conflict')
 await hit('dialog .round')
 assert.deepEqual((await get()).foodPrefs,remembered.foodPrefs)
 await a('mealChat');await hit('#mcReset');await hit('#mcSaveOnly')
 assert.ok(!(await get()).foodPrefs)
 await a('mealChat');await send('no eggs');await hit('#mcSaveOnly')
 assert.ok((await get()).foodPrefs.avoid.includes('egg'))
 await a('nav:profile');await a('erase');await a('eraseYes')
 assert.ok(!('foodPrefs' in await get()))
 assert.deepEqual(errors,[])
 console.log(width,'Meal chat preview, preferences, weekly plans, alternatives, saved edits, exclusions, conflicts, privacy and layout passed')
 await p.close()
}
;(async()=>{
 const apple=!!process.env.IOS_WEBKIT
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.IOS_WEBKIT_PATH:'/usr/bin/chromium'})
 try{for(const w of [390,320,1280])await test(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
