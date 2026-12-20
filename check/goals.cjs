// Check the goal picker on a small phone, tablet and desktop using bundled assets.
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path'),assert=require('node:assert/strict')
const origin='https://appassets.androidplatform.net'
const names={
 lean:'Get lean',muscle:'Build muscle',strength:'Get stronger',endurance:'Endurance',
 maintain:'Maintain weight',gain:'Gain weight',recomp:'Body recomposition',mobility:'Flexibility & mobility',
 athletic:'Athletic performance',abs:'Six-pack abs',fitness:'General fitness',calisthenics:'Calisthenics'
}
async function test(browser,width){
 const phone=width<800
 const p=await browser.newPage({viewport:{width,height:844},isMobile:phone,hasTouch:phone,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.setDefaultTimeout(6500)
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.origin!==origin){errors.push(url.origin);return route.abort()}
  return route.fulfill({path:path.resolve(__dirname,'../app',url.pathname.slice(1))})
 })
 const hit=sel=>phone?p.locator(sel).first().tap():p.locator(sel).first().click()
 const action=a=>hit('[data-a="'+a+'"]')
 const fit=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
    Array.from(document.querySelectorAll('.goalCheck,.goalIcon,.goalLabel,.goalPurpose')).every(t=>{
      const box=t.getBoundingClientRect(),tile=t.closest('.goalTile').getBoundingClientRect()
      // The active checkmark straddles the border by design.
      if(t.classList.contains('goalCheck'))return box.left>=0&&box.right<=innerWidth
      return box.left>=tile.left&&box.right<=tile.right&&box.bottom<=tile.bottom&&
        t.scrollWidth<=t.clientWidth+1&&t.scrollHeight<=t.clientHeight+1
    })
   ),name+' overflow at '+width)
 }
 const chosen=id=>p.locator('[data-a="select:goal:'+id+'"]')
 const checkGoal=async id=>{
  assert.equal(await p.locator('.goalGrid [aria-pressed=true]').count(),1)
  assert.equal(await chosen(id).getAttribute('aria-pressed'),'true')
 }
 await p.goto(origin+'/index.html')
 await p.locator('.goalGrid').waitFor()
 assert.deepEqual(await p.locator('.goalLabel').allTextContents(),Object.values(names))
 assert.equal(await p.locator('.goalIcon').count(),12)
 assert.ok((await p.locator('.goalPurpose').allTextContents()).every(t=>t.length>6&&!t.includes('undefined')))
 await fit('Goals')
 for(const [name,v] of Object.entries({age:17,kg:60,cm:164}))await p.fill('#setup [name='+name+']',String(v))
 assert.match(await p.textContent('#goalNote'),/grow/)
 assert.doesNotMatch(await p.locator('.goalPurpose').allTextContents().then(a=>a.join(' ')),/reduce body fat|lose fat|weight gain|stay at your current weight/i)
 await action('select:goal:recomp')
 await checkGoal('recomp')
 await fit('Teen')
 await p.fill('#setup [name=age]','28')
 assert.match(await chosen('recomp').innerText(),/lose fat and build muscle/i)
 for(const id of Object.keys(names)){
  await action('select:goal:'+id)
  await checkGoal(id)
  assert.equal(await p.inputValue('#setup [name=age]'),'28')
  assert.equal(await p.inputValue('#setup [name=kg]'),'60')
  if(id==='abs')assert.match(await p.textContent('#goalNote'),/definition varies/i)
 }
 await action('select:goal:athletic')
 await fit('Adult')
 if(process.env.SCREENSHOTS){
  await p.locator('.goalGrid').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY-57))
  await p.screenshot({path:'check/goals'+width+'.jpg',quality:90})
 }
 await hit('#setup [type=submit]')
 await action('select:minutes:60')
 await fit('Preferences')
 await action('prevStep');await checkGoal('athletic')
 await hit('#setup [type=submit]');await hit('#setup [type=submit]')
 await p.locator('[data-a="nav:profile"]').first().waitFor()
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>{
   const profile=JSON.parse(localStorage.formset_v1).profile
   return [profile.goal,profile.minutes]
 }),['athletic',60])
 await action('edit')
 await checkGoal('athletic')
 await action('select:goal:mobility')
 await hit('#setup [type=submit]');await hit('#setup [type=submit]')
 await action('nav:profile')
 assert.match(await p.innerText('.profile'),/Flexibility & mobility/)
 assert.deepEqual(errors,[])
 await p.close()
 console.log(width,'all 12 goals, age-specific copy, 60 minutes, editing and persistence passed')
}
;(async()=>{
 const useWebkit=process.env.IOS_WEBKIT==='1'
 const browser=await (useWebkit?webkit:chromium).launch({headless:true,executablePath:useWebkit?process.env.IOS_WEBKIT_PATH:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const w of [390,320,820,1366])await test(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
