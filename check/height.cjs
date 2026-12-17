// Compare the formulas, then drive the real dialog with synthetic profiles.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require('playwright')
const src=path.resolve(__dirname,'../app')
const compare=Function(fs.readFileSync(path.join(src,'height.js'),'utf8')+';return heightComparison')()
const sample=compare(22,183,'male')
assert.deepEqual(sample.rows.map(r=>r.kg.toFixed(1)),['74.9','73.2','77.7','80.5'])
assert.deepEqual(sample.range.map(n=>n.toFixed(1)),['62.0','83.7'])
assert.deepEqual(compare(20,152.4,'female').rows.map(r=>r.kg),[49,53.1,45.5,45.5])
assert.deepEqual(compare(30,152.4,'male').rows.map(r=>r.kg),[52,56.2,50,48])
assert.deepEqual(compare(25,165.1,'female').rows.map(r=>r.kg.toFixed(1)),['57.5','59.9','57.0','56.5'])
assert.deepEqual(compare(24,150,'male').rows,[])
assert.ok(compare(24,150,'male').range)
for(const age of [18,19])assert.equal(compare(age,183,'male').range,null)
for(const args of [[17,180,'male'],[22,185,''],[22,0,'male'],[22,Infinity,'male'],[22,251,'male'],[18.5,175,'male']]){
 assert.ok(compare(...args).error)
}
async function run(browser,width){
 const errors=[],mobile=width<800
 const p=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 const origin='https://appassets.androidplatform.net'
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.join(src,u.pathname)})
 })
 await p.addInitScript(()=>{
  const profile={age:22,kg:75,cm:183,gender:'man',goal:'strength',skill:'regular',minutes:25,days:3,type:'home'}
  localStorage.setItem('formset_v1',JSON.stringify({profile}))
 })
 await p.goto(origin+'/index.html')
 const click=a=>p.locator('[data-a="'+a+'"]').first().click()
 const fit=async()=>{
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth),'Dialog overflow at '+width)
 }
 const store=await p.evaluate(()=>JSON.stringify(localStorage))
 await click('nav:progress')
 await click('height')
 const weights=()=>p.locator('#heightResults td').allTextContents()
 const results=p.locator('#heightResults')
 const calculate=()=>p.locator('#heightForm button[type=submit]').click()
 const set=(key,v)=>p.locator('#heightForm [name='+key+']').fill(v)
 assert.deepEqual(await weights(),['74.9 kg','73.2 kg','77.7 kg','80.5 kg'])
 assert.match(await results.innerText(),/62.0–83.7 kg/)
 await fit()
 if(process.env.SCREENSHOTS)await p.screenshot({path:path.resolve(__dirname,'height'+width+'.jpg'),quality:92})
 await p.selectOption('#heightForm [name=unit]','imperial')
 assert.equal(await p.locator('#heightForm [name=ft]').inputValue(),'6')
 assert.equal((await weights())[0],'165.1 lb')
 await fit()
 await set('inches','12');await calculate();assert.equal((await weights()).length,0)
 await set('ft','5');await set('inches','0');await calculate()
 assert.equal((await weights())[0],'114.6 lb')
 await p.selectOption('#heightForm [name=formula]','female')
 assert.equal((await weights())[0],'108.0 lb')
 await p.selectOption('#heightForm [name=unit]','metric')
 assert.equal((await weights())[0],'49.0 kg')
 await p.locator('#heightClear').click()
 assert.equal(await results.innerText(),'')
 await calculate();assert.match(await results.innerText(),/height/i)
 await set('cm','150');await calculate()
 assert.equal((await weights()).length,0);assert.match(await results.innerText(),/5 ft/)
 await click('close')
 assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),store)
 for(const age of [19,17]){
  await p.evaluate(age=>{state.profile.age=age;openHeight()},age)
  if(age===19){
   assert.equal((await weights()).length,4)
   assert.equal(await p.locator('.heightRange').count(),0)
  }else{
   assert.equal(await p.locator('#heightForm').count(),0)
   assert.doesNotMatch(await p.locator('dialog').innerText(),/\d+\s*(kg|lb)/i)
  }
  assert.match(await p.locator('dialog').innerText(),/growth/)
  await fit();await click('close')
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Height formulas, unit conversion, age guidance and local privacy passed',width)
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
 try{for(const width of [390,320,1320])await run(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
