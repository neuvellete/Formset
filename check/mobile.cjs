// Exercise nutrition and body fat discovery on touch screens and desktop.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const origin='https://appassets.androidplatform.net'
async function run(browser,width,height){
 const mobile=width<800
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin){errors.push(u.origin);return r.abort()}
   return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const action=a=>'[data-a="'+a+'"]'
 const press=selector=>mobile?p.locator(selector).tap():p.locator(selector).click()
 const click=a=>press(action(a))
 const submit=()=>press('#setup button[type=submit]')
 const fit=async screen=>{
   await p.evaluate(()=>document.fonts.ready)
   assert.ok(await p.evaluate(()=>{
     const d=document.querySelector('dialog')
     return document.documentElement.scrollWidth<=innerWidth&&(!d||d.scrollWidth<=d.clientWidth)
   }),screen+' overflow at '+width)
 }
 const shortcuts=async screen=>{
   await fit(screen)
   for(const a of ['bodyFat','dailyCalories']){
     const el=p.locator(action(a))
     assert.ok(await el.isVisible(),screen+' missing '+a)
     const box=await el.boundingBox()
     assert.ok(box.y>=0&&box.y+box.height<=height,screen+' shortcut below first screen at '+width+' '+a)
   }
   await click('bodyFat')
   assert.ok(await p.locator('#tape').isVisible())
   await click('close')
 }
 const numbers=async()=>{
   await fit('Daily estimates')
   assert.match(await p.locator('.daily strong').innerText(),/2,800\s*kcal/i)
   assert.deepEqual(await p.locator('.macros b').allTextContents(),['84 g','407 g','93 g','38 g'])
   const kcal=await p.locator('.meals article b').allTextContents()
   assert.equal(kcal.length,4)
   for(const v of kcal)assert.match(v,/\d+\s*kcal/i)
   await press('.micros summary')
   assert.equal(await p.locator('.micros>div:visible').count(),18)
   await press('.micros summary')
 }
 await p.goto(origin+'/index.html')
 for(const [name,value] of Object.entries({age:25,kg:70,cm:175}))await p.locator('input[name='+name+']').fill(String(value))
 await submit();await submit()
 await shortcuts('My plan')
 await click('dailyCalories')
 assert.equal(await p.locator('[data-diet]').count(),4)
 await press('[data-diet="nonveg"]')
 await fit('General guidance')
 assert.equal(await p.locator('.macros').count(),0)
 await click('bodyFat')
 assert.ok(await p.locator('#tape').isVisible())
 await click('close')
 await click('setupCalories')
 await fit('Food preferences')
 assert.ok(await p.locator('#foodOptions [name=adult]').isChecked())
 assert.ok(await p.locator('#foodOptions [name=reference]').isVisible())
 await p.selectOption('[name=reference]','male')
 await p.selectOption('[name=activity]','light')
 await press('#foodOptions button[type=submit]')
 await numbers()
 await p.reload()
 await click('dailyCalories')
 await numbers()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.formset_v1).profile.diet),'nonveg')
 await click('nav:progress')
 await shortcuts('Progress')
 await click('dailyCalories')
 await numbers()
 await click('nav:profile');await click('edit')
 await p.locator('[name=age]').fill('17')
 await submit();await submit()
 for(const screen of ['plan','progress','food']){
   if(screen!=='plan')await click('nav:'+screen)
   await fit('Teen '+screen)
   assert.equal(await p.locator('[data-a=bodyFat]').count(),1)
   assert.equal(await p.locator('[data-a=dailyCalories],[data-a=setupCalories],.macros,.meals article b').count(),0)
   if(screen==='food')assert.match(await p.locator('main').innerText(),/18|teen|adult/i)
 }
 await click('foodEdit')
 assert.equal(await p.locator('#foodOptions [name=adult]').count(),0)
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Body fat, calorie setup, meal values, persistence and age guidance passed',width)
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const [w,h] of [[320,640],[390,844],[1320,850]])await run(b,w,h)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
