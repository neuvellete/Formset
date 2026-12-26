// Exercise the real 3D renderer, the controls and GIF handoff in a browser.
// Run from the repository root with Node and Playwright. Set IOS_WEBKIT=1 for WebKit.
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
const host='https://appassets.androidplatform.net'
const apple=process.env.IOS_WEBKIT==='1'
async function test(b,width){
 const page=await b.newPage({viewport:{width,height:width===320?658:844},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(8500)
 await page.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==host){errors.push(u.origin);return r.abort()}
  return r.fulfill({path:path.resolve('app/'+u.pathname.slice(1))})
 })
 await page.goto(host+'/index.html')
 const click=s=>page.locator(s).first().click()
 const get=s=>page.locator(s).first().innerText()
 const paint=()=>page.locator('.athlete').evaluate(el=>{
  const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data
  let count=0,red=0
  for(let k=0;k<data.length;k+=4)if(data[k+3]>230){count++;red+=data[k]}
  return [count,red]
 })
 const fit=()=>page.evaluate(()=>document.querySelector('dialog').clientWidth>=document.querySelector('dialog').scrollWidth)
 await page.evaluate(()=>guide('squat'))
 const portrait=await paint()
 assert(portrait[0]>1000)
 assert.equal(await get('[data-play]'),'Play')
 assert.ok(await fit())
 await click('.poseList button:nth-of-type(3)')
 assert.equal(await page.locator('[data-scrub]').inputValue(),'500')
 assert.match(await get('.liveCue'),/depth/i)
 assert.notDeepEqual(await paint(),portrait)
 const standard=await paint()
 for(const target of ['upper','lower','hands','feet']){
  await page.selectOption('.bodyFocus',target)
  const zoom=await paint()
  assert.ok(zoom[0]>500)
  assert.notDeepEqual(zoom,standard)
 }
 await page.selectOption('.bodyFocus','full')
 assert.deepEqual(await paint(),standard)
 assert.ok(await page.evaluate(()=>{
  const top=document.querySelector('.athlete').getBoundingClientRect().top
  return ['.bodyFocus','.bones'].every(s=>document.querySelector(s).getBoundingClientRect().bottom<=top+1)
 }))
 await click('.bones');assert.notDeepEqual(await paint(),standard)
 await click('.bones');assert.deepEqual(await paint(),standard)
 for(const angle of ['Front','Back','Top','Side','Best']){
  await click('[data-angle="'+angle+'"]')
  assert((await paint())[0]>500)
 }
 await page.locator('.athlete').press('ArrowRight')
 assert.notDeepEqual(await paint(),standard)
 const box=await page.locator('.athlete').boundingBox()
 const x=box.x+box.width/2,y=box.y+box.height/2
 const before=await paint()
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-65,y+30,{steps:2});await page.mouse.up()
 assert.notDeepEqual(await paint(),before)
 await page.selectOption('.transport select','0.25')
 await click('[data-play]')
 await page.waitForFunction(()=>+document.querySelector('[data-scrub]').value>510)
 await click('[data-step]')
 assert.equal(await get('[data-play]'),'Play')
 await click('[data-view=gif]')
 await page.locator('[data-art]').evaluate(img=>img.decode())
 await click('[data-view="3d"]')
 assert.equal(await page.locator('.poseList').count(),1)
 assert.equal(await page.locator('.instructions ol').count(),1)
 await click('[data-a=close]')
 assert.equal(await page.locator('.athlete').count(),0)
 for(const id of ['cal_handstand','ref_Cable_Wrist_Curl','ref_Linear_Acceleration_Wall_Drill','ref_Lateral_Bound','ref_Burpees','ref_Barbell_Side_Bend','ref_Pullups','pushup']){
  await page.evaluate(id=>guide(id),id)
  assert.ok(await fit(),id+' dialog overflow')
  await click('.poseList button')
  assert.ok((await paint())[0]>400,id)
  if(id==='ref_Linear_Acceleration_Wall_Drill')assert.match(await get('.poseList'),/both palms/)
 }
 if(width===390&&!apple){
  const counts=await page.evaluate(()=>{
   closeDialog()
   const canvas=document.createElement('canvas'),grid=document.createElement('canvas')
   canvas.width=154;canvas.height=159
   const model=formStudio.studio(canvas,grid)
   let n=0,frames=0
   for(const d of [...catalog,...window.calisDrills]){
    const rig=guideRig(d),fn=t=>rig(d,t,window.rigTools(t))
    const p=fn(0),cam=formStudio.camera(formStudio.envelope(fn),p.yaw??30,p.pitch??10,154,159)
    for(const [phase] of guideSteps(d)){
     if(phase===null)continue
     model.draw(fn(phase),cam)
     const data=canvas.getContext('2d').getImageData(0,0,154,159).data
     let area=0
     for(let i=3;i<data.length;i+=4)if(data[i]===255)area++
     if(area<110)throw Error(d.id+' empty model')
     frames++
    }
    n++
   }
   return [n,frames]
  })
  console.log('All models and marked poses painted',counts)
  assert.equal(counts[0],600)
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('3D interaction and layout passed at',width)
}
;(async()=>{
 const b=apple?await webkit.launch({executablePath:process.env.IOS_WEBKIT_PATH}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{for(const width of [320,390,1280])await test(b,width)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
