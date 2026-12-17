// Exercise first visits, preference changes and migrations using synthetic profiles.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const origin='https://appassets.androidplatform.net'
const base={age:30,cm:175,kg:70,skill:'regular',type:'home',days:3,goal:'strength',minutes:25}
const adult={nutritionMode:'adult',reference:'range',activity:'light'}
const types=['vegetarian','nonveg','all','vegan']
const names=['Veg','Non-veg','Mixed','Vegan']
async function run(browser,width){
 const p=await browser.newPage({viewport:{width,height:800},isMobile:width<800,hasTouch:width<800})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const click=a=>p.locator('[data-a="'+a+'"]').first().click()
 const load=async profile=>{
  if(profile)await p.evaluate(profile=>{state.profile=profile;save()},profile)
  await p.reload()
  await click('nav:food')
  await p.evaluate(()=>document.fonts.ready)
 }
 const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width)
 const checkMenu=async(type,nonVegMains)=>{
  assert.equal(await p.locator('[data-diet]').count(),0)
  assert.equal(await p.locator('.meals article').count(),4)
  const mains=(await p.locator('.meals article p').allTextContents()).slice(1,3)
  assert.deepEqual(mains.map(text=>/salmon|chicken/i.test(text)),nonVegMains)
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.formset_v1).profile.diet),type)
  await fit()
 }
 await p.goto(origin+'/index.html')
 for(const [i,type] of types.entries()){
  const profile=i===0?base:{...base,diet:'all',...adult}
  await load(profile)
  assert.deepEqual(await p.locator('[data-diet] b').allTextContents(),names)
  assert.equal(await p.locator('.meals, .coach').count(),0)
  await fit()
  await p.locator('[data-diet="'+type+'"] b').click()
  const mains=[type==='all'||type==='nonveg',type==='nonveg']
  await checkMenu(type,mains)
  assert.equal(await p.locator('.macros').count(),i===0?0:1)
  await click('nextMenu')
  await checkMenu(type,[mains[1],mains[0]])
  await load()
  await checkMenu(type,mains)
 }
 await click('prompt:1')
 assert.equal(await p.locator('.answer').count(),1)
 await click('foodEdit')
 assert.equal(await p.locator('[name=diet]').inputValue(),'vegan')
 await p.locator('[name=diet]').selectOption('all')
 await p.locator('#foodOptions button[type=submit]').click()
 await checkMenu('all',[true,false])
 assert.equal(await p.locator('.answer').count(),0)
 await load()
 await checkMenu('all',[true,false])
 for(const diet of ['vegan','vegetarian']){
  await load({...base,...adult,diet})
  await checkMenu(diet,[false,false])
  assert.equal(await p.locator('.macros').count(),1)
 }
 await load({...base,diet:'all',age:16})
 await p.locator('[data-diet=nonveg]').click()
 await checkMenu('nonveg',[true,true])
 await click('prompt:1')
 assert.doesNotMatch(await p.locator('.answer').innerText(),/kcal|\d+\s*g\b/)
 assert.equal(await p.locator('.macros').count(),0)
 await click('foodEdit')
 assert.equal(await p.locator('[name=adult]').count(),0)
 assert.deepEqual(errors,[])
 console.log('Diet selection, persistence, migration, editing and teen guidance passed',width)
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try {for(const width of [320,1320])await run(b,width)} finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
