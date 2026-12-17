'use strict'
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright')
const origin='https://appassets.androidplatform.net'
async function run(browser,width){
 const phone=width<800,p=await browser.newPage({viewport:{width,height:844},isMobile:phone,hasTouch:phone})
 p.setDefaultTimeout(4500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin){errors.push(u.origin);return r.abort()}
   return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const click=selector=>p.locator(selector).first().click()
 const action=k=>click('[data-a="'+k+'"]')
 const fit=async key=>{
   await p.evaluate(()=>document.fonts.ready)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     (!document.querySelector('dialog')||document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth)),key+' overflow at '+width)
   if(process.env.SCREENSHOTS)await p.screenshot({path:'check/'+key+width+'.jpg',quality:90})
 }
 const submit=()=>click('#mealPortion [type=submit]')
 const search=term=>p.fill('#mbSearch',term)
 const pick=async id=>{
   const food=await p.evaluate(id=>formsetPantry.find(f=>f.id===id),id)
   await search(food.name)
   await click('[data-add-food="'+id+'"]')
   return food
 }
 await p.goto(origin+'/index.html')
 for(const [k,v] of Object.entries({age:phone?17:32,kg:68,cm:172}))await p.fill('[name='+k+']',String(v))
 await click('[type=submit]');await click('[type=submit]')
 await action('nav:builder');await click('[data-diet=all]')
 await fit('builder')
 for(const k of ['protein','carbs','fat','fiber','vitamins']){
   await click('[data-nutrient='+k+']')
   assert.ok(await p.locator('[data-add-food]').count()>0,k)
 }
 await p.selectOption('#mbVitamin','C')
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('[data-add-food]')].every(b=>formsetPantry.find(f=>f.id===b.dataset.addFood).vitamins.includes('C'))))
 await click('[data-nutrient=all]');await click('[data-affordable]')
 assert.ok(await p.evaluate(()=>[...document.querySelectorAll('[data-add-food]')].every(b=>formsetPantry.find(f=>f.id===b.dataset.addFood).budget)))
 await click('[data-affordable]')
 await search('xxx invalid');await click('[data-reset-food]')
 await click('[data-meal=lunch]')
 const rice=await pick('rice')
 await click('[data-factor="0.5"]')
 assert.equal(+await p.inputValue('#mealPortion input'),rice.grams/2)
 await p.fill('#mealPortion input','0');await submit()
 assert.equal(await p.locator('#mealPortion').count(),1)
 await p.fill('#mealPortion input','130')
 await fit('mealPortion');await submit()
 const egg=await pick('egg');await submit()
 await click('[data-edit-food="0"]')
 await p.fill('#mealPortion input','150')
 await submit()
 const total=Math.round(1.5*rice.kcal+egg.kcal*egg.grams/100)+' kcal'
 assert.equal(await p.textContent('#mbDay strong'),total)
 assert.equal(await p.textContent('.mbPlate .between b'),total)
 assert.match(await p.textContent('#mbDay .mbSources'),/B12/)
 await search('');await fit('builtLunch')
 await p.reload();await action('nav:builder')
 assert.equal(await p.textContent('#mbDay strong'),total)
 await action('nav:food');await action('foodEdit');await p.selectOption('[name=diet]','vegan')
 await click('#foodOptions [type=submit]');await action('nav:builder')
 assert.equal(await p.textContent('#mbDay strong'),Math.round(1.5*rice.kcal)+' kcal')
 await search('egg')
 assert.equal(await p.locator('[data-add-food=egg]').count(),0)
 await click('[data-meal=lunch]');await click('[data-remove-food="0"]')
 assert.equal(await p.textContent('#mbDay strong'),'0 kcal')
 await click('[data-custom-food]')
 for(const [k,v] of Object.entries({foodName:'My rice <b>test</b>',kcal:200,protein:6,carbs:40,fat:2,fiber:3}))await p.fill('#mbCustom [name='+k+']',String(v))
 await fit('customFood');await click('#mbCustom [type=submit]')
 assert.equal(await p.locator('dialog h2 b').count(),0)
 await p.selectOption('#mealPortion select','snack');await submit()
 assert.equal(await p.textContent('#mbDay strong'),'200 kcal')
 await p.reload();await action('nav:builder');await click('[data-meal=snack]')
 await click('[data-edit-food]');await click('[data-forget]');await click('#mbForget')
 assert.equal(await p.textContent('#mbDay strong'),'0 kcal')
 await click('[data-clear-menu]');await click('#mbClear')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.formset_v1).mealPlan.length),0)
 await action('nav:profile');await action('erase');await action('eraseYes')
 assert.ok(await p.evaluate(()=>!('mealFoods' in JSON.parse(localStorage.formset_v1))&&!('mealPlan' in JSON.parse(localStorage.formset_v1))))
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Meal filters, portions, editing, nutrition, diet changes, label entry, persistence and erasure passed',width)
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const w of [390,320,1320])await run(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
