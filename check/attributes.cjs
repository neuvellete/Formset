// Cover the completed-set hooks, a level transition, legacy history and local storage.
'use strict'
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright')
const origin='https://appassets.androidplatform.net'
async function run(browser,width) {
  const phone=width<800
  const p=await browser.newPage({viewport:{width,height:844},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
  p.setDefaultTimeout(5500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!==origin){errors.push(u.origin);return r.abort()}
    return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
  })
  const action=k=>p.locator('[data-a="'+k+'"]').first().click()
  const fit=async name=>{
    await p.evaluate(()=>document.fonts.ready)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
      [...document.querySelectorAll('.xpPanel,.xpEarned,.xpRow,.xpInfo,.xpGain')].every(d=>d.scrollWidth<=d.clientWidth)),name+' overflow at '+width)
    if (process.env.SCREENSHOTS){
      const card=p.locator('.xpPanel,.xpEarned')
      await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
      await card.screenshot({path:'check/attributes-'+name+width+'.jpg',quality:92})
    }
  }
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1))
  await p.addInitScript(()=>{
    if(!localStorage.formset_v1)localStorage.formset_v1=JSON.stringify({
      profile:{age:17,cm:170,kg:65,skill:'start',type:'home',days:3,goal:'strength',gender:'skip',minutes:25},
      history:[{at:Date.now(),title:'Earlier training',sets:6,time:92,skips:1}]
    })
  })
  await p.goto(origin+'/index.html')
  await action('nav:progress')
  assert.equal(await p.locator('.xpRow').count(),6)
  assert.equal(await p.locator('.xpHeading b').innerText(),'0 XP')
  assert.equal(await p.locator('.xpLine progress').evaluateAll(rows=>rows.every(r=>r.value===0&&r.getBoundingClientRect().width>20)),true)
  await fit('empty')
  await p.locator('.xpPanel summary').click()
  await fit('help')
  const checked=await p.evaluate(()=>{
    const all=[...catalog,...calisDrills]
    for(const {id} of all){
      const w={}
      trainingXP.record(w,{id,phase:'Workout'})
      if(Object.values(w.xp).reduce((a,b)=>a+b,0)!==5)throw Error('Point mismatch for '+id)
      if(!Object.keys(w.xp).every(k=>document.querySelector('[data-stat="'+k+'"]')))throw Error('Unknown attribute '+id)
    }
    return all.length
  })
  assert.equal(checked,600)
  await action('nav:plan')
  // A saved set after side one can only earn XP after side two.
  await p.evaluate(()=>{
    state.history.unshift({at:Date.now(),title:'Practice',time:900,sets:25,skips:0,
      xp:{strength:45,core:17,balance:8,power:11,endurance:30,mobility:14}})
    pendingCalis={title:'Training test',moves:[
      dose('armCircles',1,15,0,'Warm-up'),dose('birdDog',1,4,0),dose('squat',2,6,0),
      dose('reverseLunge',2,4,0),dose('march',1,30,0)
    ]}
    startWorkout()
  })
  await action('done');await action('done')
  assert.deepEqual((await saved()).active.xp,{mobility:1})
  await action('leave');await action('saveLeave')
  await p.reload()
  await action('nav:progress');await fit('practice')
  assert.equal(await p.locator('.xpHeading b').innerText(),'125 XP')
  await action('resume');await action('done');await action('done');await action('done')
  await action('done');await action('skip') // skip second side of the lunge and the remaining set
  await action('done')
  const history=(await saved()).history
  assert.equal(history.length,3)
  assert.equal(history[0].sets,5)
  assert.equal(history[0].skips,2)
  assert.deepEqual(history[0].xp,{mobility:1,core:3,balance:2,strength:10,endurance:5})
  assert.equal(history[2].xp,undefined)
  assert.equal(await p.locator('.xpEarned .xpHeading b').innerText(),'+21 XP')
  assert.match(await p.locator('.xpUp').innerText(),/Level up · 2/)
  assert.equal(await p.locator('.energy').count(),0)
  await fit('finish')
  await p.reload();await action('nav:progress')
  assert.equal(await p.locator('.xpHeading b').innerText(),'146 XP')
  assert.equal(await p.locator('.xp-strength progress').getAttribute('value'),'5')
  assert.equal(await p.locator('.xp-strength b').innerText(),'Lv. 2')
  await fit('levels')
  await p.evaluate(()=>{
    pendingCalis={title:'Skipped',moves:[dose('plank',1,20,0)]}
    startWorkout()
  })
  await action('skip')
  assert.equal(await p.locator('.xpEarned').count(),0)
  assert.deepEqual((await saved()).history,history)
  await action('nav:plan')
  await p.evaluate(()=>{
    pendingCalis={title:'Discarded',moves:[dose('squat',1,6,0),dose('march',1,30,0)]}
    startWorkout()
  })
  await action('done');await action('leave');await action('discard')
  assert.equal((await saved()).active,null)
  assert.deepEqual((await saved()).history,history)
  await action('nav:profile');await action('erase');await action('eraseYes')
  assert.deepEqual((await saved()).history,[])
  assert.deepEqual(errors,[])
  console.log('XP',width,'passed',checked,'moves, skips, side changes, resume, levels, erasure and legacy records')
  await p.close()
}
;(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  try{for(const width of [390,320,1320])await run(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
