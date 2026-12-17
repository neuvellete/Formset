'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require('playwright')
const estimate=Function(fs.readFileSync('app/body.js','utf8')+';return tapeEstimate')()
const youth=Function(fs.readFileSync('app/body.js','utf8')+';return teenTapeEstimate')()
const measure={age:17,heightCm:170,waist:80,unit:'cm',formula:'male'}
for(let age=13;age<=19;age++){
 for(const formula of ['male','female']){
  const expected=age<15?(formula==='male'?27:32):(formula==='male'?22:34)
  assert.deepEqual(youth({...measure,age,formula}),{percent:expected})
  assert.deepEqual(youth({...measure,age,formula,unit:'in',waist:80/2.54}),{percent:expected})
 }
}
for(const bad of [{age:12},{age:20},{waist:0},{waist:NaN},{waist:60,heightCm:180},{unit:'ft'},{formula:'x'}])assert.ok(youth({...measure,...bad}).error)
const sample={heightCm:175,neck:38,waist:86,hip:100,unit:'cm',formula:'male'}
for(const [formula,percent] of [['male',18],['female',30]]){
 assert.deepEqual(estimate({...sample,formula}),{percent})
 assert.deepEqual(estimate({...sample,formula,unit:'in',neck:38/2.54,waist:86/2.54,hip:100/2.54}),{percent})
}
for(const diff of [{heightCm:NaN},{formula:''},{unit:'ft'},{neck:0},{waist:38},{waist:39},{waist:Infinity},{formula:'female',hip:null},{formula:'female',hip:250}]){
 assert.ok(estimate({...sample,...diff}).error)
}
async function run(b,width){
 const errors=[],p=await b.newPage({viewport:{width,height:844},isMobile:width<800,hasTouch:width<800})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.hostname!=='appassets.androidplatform.net'){errors.push(u.hostname);return r.abort()}
  return r.fulfill({path:path.resolve('app/'+u.pathname.slice(1))})
 })
 await p.goto('https://appassets.androidplatform.net/index.html')
 const click=k=>p.locator('[data-a="'+k+'"]').first().click()
 const fill=(k,v)=>p.locator('input[name="'+k+'"]').fill(String(v))
 const submit=()=>p.locator('button[type=submit]').click()
 const snap=async name=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && (!document.querySelector('dialog')||$('dialog').scrollWidth<=$('dialog').clientWidth)))
  if(process.env.SCREENSHOTS)await p.screenshot({path:'check/'+name+width+'.jpg',quality:91})
 }
 assert.deepEqual(await p.locator('[data-a^="select:gender:"]').allTextContents(),['Male','Female','Skip'])
 await fill('age',27);await fill('kg',70);await fill('cm',175)
 await click('select:gender:man')
 await submit();await submit()
 await click('nav:food');await snap('chooseDiet')
 await p.locator('[data-diet="vegetarian"]').click()
 await click('nav:progress')
 const store=await p.evaluate(()=>JSON.stringify(localStorage))
 await click('bodyFat')
 const result=p.locator('#tapeResult')
 assert.equal(await p.locator('[name=formula]').inputValue(),'male')
 assert.equal(await p.locator('#field-hip').isVisible(),false)
 await submit();assert.match(await result.innerText(),/positive/)
 await fill('neck',38);await fill('waist',86);await submit()
 assert.match(await result.innerText(),/18%/);await snap('bodyFat')
 await p.selectOption('[name=measure]','in')
 assert.equal(await result.innerText(),'')
 await submit();assert.match(await result.innerText(),/18%/)
 await p.selectOption('[name=measure]','cm')
 await p.selectOption('[name=formula]','female')
 assert.equal(await p.locator('[name=waist]').inputValue(),'')
 await fill('waist',86);await fill('hip',100);await submit()
 assert.match(await result.innerText(),/30%/);await snap('bodyFatFemale')
 await click('close')
 assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),store)
 await click('nav:profile');await click('bodyFat')
 assert.equal(await p.locator('[name=neck]').inputValue(),'')
 await click('close');await click('edit');await click('select:gender:woman')
 await submit();await submit();await click('nav:profile');await click('bodyFat')
 assert.equal(await p.locator('[name=formula]').inputValue(),'female')
 await click('close');await click('edit');await fill('age',17);await submit();await submit()
 for(const tab of ['profile','progress']){
  await click('nav:'+tab)
  await click('bodyFat')
  assert.match(await p.locator('#tape').innerText(),/RFM · Ages 15–19/)
  assert.equal(await p.locator('#field-hip:visible,#field-neck:visible').count(),0)
  await fill('waist',80);await submit()
  assert.match(await result.innerText(),/32%/)
  await snap('teenTape')
  await click('close')
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Body fat estimates, units, privacy and age checks passed',width)
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
 try{for(const w of [390,320,1320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
