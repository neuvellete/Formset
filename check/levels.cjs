// New and upgraded profiles. All assets, clocks and storage are local to the test.
'use strict'
const path=require('node:path'),assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const origin='https://appassets.androidplatform.net'

async function run(browser,width){
 const mobile=width<800
 const p=await browser.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,
  reducedMotion:'reduce',timezoneId:'Asia/Kolkata',serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000)
 await p.route('**/*',r=>{
  const url=new URL(r.request().url())
  if(url.origin!==origin){errors.push(url.origin);return r.abort()}
  return r.fulfill({path:path.resolve(__dirname,'../app',url.pathname.slice(1))})
 })
 await p.clock.setFixedTime(new Date('2026-04-11T15:00:00+05:30'))
 await p.addInitScript(()=>{
  if(!localStorage.formset_v1)localStorage.formset_v1=JSON.stringify({
   profile:{age:17,cm:166,kg:62,days:3,goal:'calisthenics',type:'home',skill:'start',minutes:25},
   saved:[],history:[],active:null,day:0,calis:{selected:1,done:{2:3},withBar:{},floor:{}}
  })
 })
 const hit=s=>mobile?p.locator(s).tap():p.locator(s).click()
 const action=id=>hit('[data-a="'+id+'"]')
 const level=n=>hit('[data-calis-level="'+n+'"]')
 const day=d=>hit('[data-calis-day="'+d+'"]')
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1).calis)
 const start=()=>hit('[data-calis-start]')
 const finish=async()=>{
  await p.evaluate(()=>{
   for(let i=0;i<160&&state.active;i++)document.querySelector('[data-a=done],[data-a=skipRest]').click()
  })
  await p.locator('.finish').waitFor()
 }
 await p.goto(origin+'/index.html')
 await action('nav:calis')
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('[data-calis-level]').count(),10)
 assert.equal(await p.locator('[data-calis-day]').count(),2)
 assert.match(await p.locator('.calisSafety').innerText(),/supervision/i)
 assert.equal((await saved()).done[2],3)
 assert.equal((await saved()).days?.[2],undefined,'No dates invented for old completions')

 // Check both schedules and every variation, not just their first moves.
 const sessions=await p.evaluate(()=>{
  const result=[]
  for(let n=1;n<=10;n++){
   const modes=['main']
   if(n>=3&&n<=6)modes.push('bar')
   if(n>=8)modes.push('floor')
   for(const mode of modes)for(const day of ['A','B']){
    const s=calisSession(n,mode==='bar',mode==='floor',day)
    const work=s.moves.filter(m=>!['Warm-up','Cool-down'].includes(m.phase))
    const invalid=s.moves.filter(m=>{
     const d=moves[m.id]
     return !d?.title||!thumbnails[m.id]||!guideRig(d)||!Number.isInteger(m.sets)||m.sets<1||m.sets>3||
      !Number.isInteger(m.seconds||m.reps)||(d.calisOnly&&m.phase!=='Warm-up'&&m.reps&&m.repSeconds!==d.seconds)||
      !Number.isFinite(m.rest)||m.rest<0||m.rest>120||m.each!==bySide.has(m.id)||
      !(timers.has(m.id)?m.seconds>0&&m.reps===0:m.reps>0&&m.seconds===0)
    })
    result.push({n,mode,day,minutes:estimate(s),sessionDay:s.calisDay,bar:!!s.calisBar,floor:!!s.calisFloor,
     ids:s.moves.map(m=>m.id),work:work.map(m=>m.id),invalid:invalid.map(m=>m.id),
     equipment:s.moves.map(m=>moves[m.id].gear).join(' ')})
   }
  }
  return result
 })
 assert.equal(sessions.length,34)
 for(const s of sessions){
  const label='Level '+s.n+' '+s.day+' '+s.mode
  assert.deepEqual(s.invalid,[],label+' invalid doses')
  assert.equal(s.sessionDay,s.day,label+' day not saved with session')
  assert.equal(s.bar,s.mode==='bar',label)
  assert.equal(s.floor,s.mode==='floor',label)
  assert.ok(s.minutes>=8&&s.minutes<=45,label+' duration')
  assert.ok(s.work.length>=4,label+' working moves')
  if(s.n<=5)assert.ok(!s.ids.some(id=>id.startsWith('cal_')),label+' skill outside levels 6–10')
  if(s.n<8||s.floor)assert.ok(!s.ids.some(id=>/^cal_(box|wall|walk|handstand)/.test(id)),label+' elevated skill')
  if(s.floor)assert.doesNotMatch(s.equipment,/wall|box|chair|pull-up bar/i,label+' requires equipment')
  if(s.day==='B'){
   const a=sessions.find(t=>t.n===s.n&&t.mode===s.mode&&t.day==='A')
   assert.notDeepEqual([...s.work].sort(),[...a.work].sort(),label+' only reordered A')
   assert.notEqual(s.work[0],a.work[0],label+' same preview for both days')
  }
 }

 // Render all combinations and compare each visible entry with its actual dose.
 for(let n=1;n<=10;n++){
  await level(n)
  for(const s of sessions.filter(s=>s.n===n)){
   const label=width+'px L'+n+' '+s.day+' '+s.mode
   await p.evaluate(({mode,day})=>{
    document.querySelector('[data-calis-day="'+day+'"]').click()
    for(const opt of ['bar','floor']){
     const input=document.querySelector('[data-calis-'+opt+']')
     if(input&&input.checked!==(mode===opt))input.click()
    }
   },s)
   const ui=await p.evaluate(({n,mode,day})=>{
    const rows=[...document.querySelectorAll('#calisRows .moveRow')]
    const s=calisSession(n,mode==='bar',mode==='floor',day)
    const feature=s.moves.find(m=>!['Warm-up','Cool-down'].includes(m.phase))
    const preview=document.querySelector('.calisPreview')
    return {
     wide:document.documentElement.scrollWidth>innerWidth,
     preview:preview.dataset.a,expected:'guide:'+feature.id,
     canvas:!!preview.querySelector('canvas')?.clientWidth,
     rows:rows.map((r,i)=>{
      const m=s.moves[i]
      return r.dataset.a==='guide:'+m.id&&r.textContent.includes(moves[m.id].title)&&
       r.textContent.includes(detail(m))&&!r.disabled&&r.clientWidth>0
     })
    }
   },s)
   assert.equal(ui.wide,false,label+' horizontal overflow')
   assert.equal(ui.preview,ui.expected,label+' preview mismatch')
   assert.ok(ui.canvas,label+' missing 3D preview')
   assert.equal(ui.rows.length,s.ids.length,label+' row count')
   assert.ok(ui.rows.every(Boolean),label+' wrong guide link, name or dose')
  }
 }
 await hit('.calisPreview')
 await p.locator('dialog .studio .athlete').waitFor()
 await action('close')

 if(mobile){
  // A skipped set must not get completion credit. Keep old counters intact.
  await level(1);await day('A');await start();await action('skip');await finish()
  assert.equal((await saved()).done[1],undefined)
  assert.equal((await saved()).days?.[1],undefined)
  await action('nav:calis');await day('A');await start();await finish()
  assert.deepEqual((await saved()).days[1],{A:'2026-04-11'})
  await action('nav:calis');await day('B');await start();await finish()
  assert.deepEqual((await saved()).days[1],{A:'2026-04-11',B:'2026-04-11'})
  await p.clock.setFixedTime(new Date('2026-04-13T15:00:00+05:30'))
  await action('nav:calis');await day('B');await start()
  await action('leave');await action('saveLeave');await p.reload();await action('resume');await finish()
  const progress=await saved()
  assert.deepEqual(progress.days[1],{A:'2026-04-11',B:'2026-04-13'})
  assert.equal(progress.done[1],3)
  assert.equal(progress.done[2],3)
  await action('nav:calis');await level(10);await day('B')
  if(!await p.locator('[data-calis-floor]').isChecked())await hit('[data-calis-floor]')
  await start();await finish()
  const practice=await saved()
  assert.equal(practice.floor[10],1)
  assert.equal(practice.done[10],undefined)
  assert.equal(practice.days?.[10],undefined)
  assert.equal(await p.evaluate(()=>state.day),0)
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log(width,'Calisthenics A/B, optional equipment, 3D previews and all 34 session variants passed.')
}
;(async()=>{
 const apple=process.env.IOS_WEBKIT==='1'
 const b=await (apple?webkit:chromium).launch({headless:true,
  executablePath:apple?process.env.IOS_WEBKIT_PATH:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const w of [320,1180])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
