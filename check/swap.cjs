'use strict'
const {chromium}=require('playwright')
const path=require('node:path'),assert=require('node:assert/strict')
async function run(b,width){
 const mobile=width<800
 const p=await b.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile})
 const errors=[]
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.hostname!=='appassets.androidplatform.net'){errors.push(u.hostname);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app',u.pathname.slice(1))})
 })
 const hit=s=>mobile?p.locator(s).tap():p.locator(s).click()
 const click=a=>hit('[data-a="'+a+'"]')
 const snap=async name=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
   (!$('dialog')||$('dialog').scrollWidth<=$('dialog').clientWidth)),name+' overflow on width '+width)
  if(process.env.SCREENSHOTS)await p.screenshot({path:path.join(process.env.SCREENSHOTS==='1'?'check':process.env.SCREENSHOTS,'swap-'+name+width+'.jpg'),quality:93})
 }
 await p.goto('https://appassets.androidplatform.net/index.html')
 for(const [name,value] of Object.entries({age:width===320?17:25,kg:70,cm:175}))await p.fill('[name='+name+']',String(value))
 await hit('#setup [type=submit]');await hit('#setup [type=submit]')
 const original=await p.evaluate(()=>program)
 await click('start');await click('leave');await click('saveLeave')
 await click('customize');await snap('chooser')
 assert.match(await p.innerText('#swapPicker .swapNotice'),/in progress/)
 const slot=Number(await p.inputValue('#swapSlot'))
 assert.deepEqual(await p.locator('#swapSlot option').allTextContents(),await p.evaluate(()=>program[0].moves.filter(m=>m.phase==='Workout').map(m=>moves[m.id].title)))
 await hit('#swapMore')
 assert.ok(await p.locator('[data-swap]').count()>12)
 const machine='[data-swap=ref_Ab_Crunch_Machine]'
 await p.fill('#swapSearch','abdominal crunch machine')
 assert.equal(await p.locator(machine).count(),0)
 await hit('#swapAll');await hit(machine)
 assert.match(await p.innerText('#swapPreview'),/Outside your equipment/)
 assert.match(await p.innerText('#swapPreview'),/1 × 8 reps/)
 if(width===320)assert.match(await p.innerText('#swapPreview'),/adult supervision/)
 await snap('warning');await hit('#swapBack')
 await p.fill('#swapSearch','')
 assert.equal(await p.innerText('#swapCount'),'584 results')
 await hit('#swapFit')
 // The new planner can already include the 90/90 stretch in its cool-down.
 const replacement=await p.evaluate(()=>catalog.find(d=>
  d.equipment==='home'&&d.level==='start'&&d.timed&&d.each&&!program[0].moves.some(m=>m.id===d.id)))
 assert.ok(replacement)
 const swapSelector='[data-swap="'+replacement.id+'"]'
 await p.fill('#swapSearch',replacement.title)
 await hit(swapSelector)
 await snap('preview')
 assert.match(await p.innerText('#swapPreview'),/1 × 15 sec \/ side/)
 await hit('#swapConfirm')
 await p.reload()
 await snap('plan')
 const [changed,active]=await p.evaluate(()=>[program,state.active.session])
 assert.deepEqual(active,original[0])
 assert.deepEqual(changed.slice(1),original.slice(1))
 assert.ok(changed[0].customized)
 const m=changed[0].moves[slot]
 assert.deepEqual([m.id,m.sets,m.seconds,m.reps,m.each],[replacement.id,1,15,0,true])
 assert.equal(changed[0].minutes,await p.evaluate(()=>estimate(program[0])))
 await click('customize');await p.fill('#swapSearch',replacement.title)
 assert.ok(await p.isDisabled(swapSelector))
 await hit('#swapReset');await hit('#swapConfirm')
 assert.deepEqual(await p.evaluate(()=>program),original)
 const integrity=await p.evaluate(([index,swapId])=>{
  const profile=state.profile,week=weeklyPlan(profile),base=week[0].moves[index]
  const set=(id,at=index)=>{state.swaps={key:swapKey(week,profile),days:{0:{[at]:id}}}}
  // Every regular library movement gets the correct timer and side behavior.
  const bad=catalog.filter(d=>{
   const replacement=swapMovement(base,d.id)
   return replacement.id!==d.id||replacement.each!==bySide.has(d.id)||
    (replacement.seconds>0)!==timers.has(d.id)||(replacement.reps>0)===timers.has(d.id)
  }).map(d=>d.id)
  const drill=calisSession(10,false).moves.find(m=>!catalog.some(d=>d.id===m.id))
  set(drill.id)
  const excluded=applySwaps(week,profile)[0]===week[0]
  set(swapId,0)
  const warmup=applySwaps(week,profile)[0]===week[0]
  set(swapId)
  const kept=applySwaps(week,{...profile,diet:'vegetarian'})[0].customized
  const cleared=applySwaps(week,{...profile,type:'gym'})[0]===week[0]&&!state.swaps
  return {bad,excluded,warmup,kept,cleared}
 },[slot,replacement.id])
 assert.deepEqual(integrity,{bad:[],excluded:true,warmup:true,kept:true,cleared:true})
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Workout swaps, library boundaries and persistence passed',width)
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
 try{for(const w of [320,390,1320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
