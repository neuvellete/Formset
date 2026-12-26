'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path'),assert=require('node:assert/strict')
const origin='https://appassets.androidplatform.net'
async function run(b,width){
 const phone=width<700,p=await b.newPage({viewport:{width,height:width===320?690:852},isMobile:phone,hasTouch:phone})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000)
 await p.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app'+u.pathname)})
 })
 const hit=s=>p.locator(s).first().click()
 const a=name=>hit('[data-a="'+name+'"]')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1))
 const getPlan=()=>p.evaluate(()=>program)
 const preview=()=>p.evaluate(()=>document.querySelector('dialog').preview.week)
 const shot=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog,.pickList,#quickPicks')].every(d=>d.scrollWidth<=d.clientWidth+1)),name+' overflow on '+width)
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'mix-'+name+width+'.jpg'),quality:92})
 }
 await p.addInitScript(()=>{
  if(!localStorage.formset_v1)localStorage.formset_v1=JSON.stringify({profile:{age:25,kg:75,cm:173,gender:'skip',diet:'all',dietConfirmed:true,type:'db',goal:'muscle',days:4,minutes:40,skill:'regular',planSeed:68941,noJump:true},saved:['dbFloorPress','dbRow','dbSplit','dbRdl']})
 })
 await p.goto(origin+'/index.html')
 const original=await getPlan()
 await a('remix')
 const fresh=await preview()
 await hit('#mixAgain')
 assert.notDeepEqual(await preview(),fresh)
 await p.selectOption('#mixSelect','repeat')
 const familiar=await preview()
 assert.notDeepEqual(familiar,fresh)
 await p.selectOption('#mixSelect','favorites')
 const next=await preview()
 await hit('.weekPreview summary')
 await shot('preview')
 assert.notDeepEqual(next,original)
 assert.ok((await p.innerText('#mixCount')).match(/[1-4] favorites?/))
 await a('useWeek')
 assert.deepEqual(await getPlan(),next)
 assert.equal((await read()).profile.weekMix.mode,'favorites')
 await p.reload()
 assert.deepEqual(await getPlan(),next)
 await a('routines')
 await shot('picks')
 const picks=()=>p.evaluate(()=>Array.from(document.querySelectorAll('[data-picked]'),el=>routines[+el.dataset.a.split(':')[1]]))
 const top=await picks()
 assert.equal(top.length,3)
 assert.ok(top.every(s=>s.type==='db'&&s.skill!=='advanced'&&s.minutes<=40))
 await hit('#newPicks')
 assert.ok((await picks()).every(s=>!top.some(r=>r.title===s.title)))
 await p.selectOption('#gear','full')
 assert.equal(await p.innerText('#count'),'140 routines')
 assert.ok(await p.locator('#quickPicks').isHidden())
 await p.selectOption('#experience','advanced')
 assert.equal(await p.innerText('#count'),'46 routines')
 await shot('filtered')
 await p.locator('button.chip',{hasText:'Training series'}).click()
 await hit('.routineCard')
 await a('start')
 const w=(await read()).active.session
 assert.equal(w.type,'full')
 assert.equal(w.series,'Training series')
 await a('leave');await a('saveLeave');await p.reload()
 assert.deepEqual((await read()).active.session,w)
 await a('resume')
 assert.ok(await p.locator('.train').count())
 const stats=await p.evaluate(()=>{
  let freshN=0,repeatN=0,likesN=0,profiles=0,days=0
  const weeks=new Set()
  const signature=s=>s.moves.filter(m=>m.phase==='Workout').map(m=>m.id).sort()
  for(const type in eqLabel)for(const goal in goalLabel)for(const age of [17,28,69])for(const minutes of [15,60]){
   state.profile={...state.profile,type,goal,age,minutes,days:5,skill:'advanced',planSeed:75372,weekMix:null}
   program=designWeek(state.profile)
   const last=new Set(program.flatMap(signature))
   for(const mode of ['fresh','repeat','favorites']){
    const result=designWeek(nextProfile(mode))
    if(result.some(s=>estimate(s)!==minutes||s.moves.some(m=>m.id.startsWith('cal_'))))throw Error('Invalid session')
    if(new Set(result.map(s=>signature(s).join('/'))).size!==5)throw Error('Day repeated')
    const ids=result.flatMap(signature)
    const n=ids.filter(id=>last.has(id)).length
    if(mode==='fresh')freshN+=n
    if(mode==='repeat')repeatN+=n
    if(mode==='favorites')likesN+=ids.filter(id=>state.saved.includes(id)).length
    days+=result.length
   }
   profiles++
  }
  for(let i=1;i<=45;i++){
   const week=designWeek({...state.profile,planSeed:i,age:22,type:'home',goal:'fitness',days:3,minutes:25})
   weeks.add(week.map(signature).join('|'))
  }
  return {freshN,repeatN,likesN,profiles,days,distinct:weeks.size}
 })
 assert.ok(stats.repeatN>stats.freshN&&stats.likesN>0)
 assert.ok(stats.distinct>=42)
 assert.deepEqual(errors,[])
 console.log(width,'personal workout mix, preview, recommendation, filters, resume, variety passed',stats)
 await p.close()
}
;(async()=>{
 const apple=!!process.env.IOS_WEBKIT
 const browser=await (apple?webkit:chromium).launch({executablePath:apple?process.env.IOS_WEBKIT_PATH:'/usr/bin/chromium'})
 try{for(const w of [390,320,1280])await run(browser,w)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
