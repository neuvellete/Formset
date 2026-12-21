// Run after building ios/dist. IOS_DIST overrides the directory. Set IOS_WEBKIT=1
// for Playwright WebKit. Browser emulation cannot test Safari's system share sheet.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const {chromium,webkit,devices}=require('playwright')
const useWebKit=process.env.IOS_WEBKIT==='1'
const root=path.resolve(process.env.IOS_DIST||path.join(__dirname,'../ios/dist'))
const types={html:'text/html',webmanifest:'application/manifest+json',json:'application/json',
 js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg',
 svg:'image/svg+xml',txt:'text/plain',wasm:'application/wasm'}
const files=new Map()
for(const entry of fs.readdirSync(root,{recursive:true,withFileTypes:true})){
 if(!entry.isFile())continue
 const file=path.join(entry.parentPath,entry.name)
 const url='/ios/'+path.relative(root,file).split(path.sep).join('/')
 files.set(url,fs.readFileSync(file))
}
assert.ok(files.has('/ios/index.html'),'Build the iOS distribution first')
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname
 const file=url==='/ios/'?'/ios/index.html':url
 if(!files.has(file))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'})
 res.end(files.get(file))
})

async function test(browser,base){
 const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'allow'})
 const errors=[]
 if(useWebKit)context.on('request',r=>{
  const url=new URL(r.url())
  if(/^https?:$/.test(url.protocol)&&url.origin!==base.origin)errors.push('Unexpected request to '+url.origin)
 })
 else await context.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.origin===base.origin)return route.continue()
  errors.push('Unexpected external request to '+url.origin)
  return route.abort()
 })
 const p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(9000)
 const tap=selector=>p.locator(selector).first().tap()
 const action=name=>tap('[data-a="'+name+'"]')
 const plan=()=>p.evaluate(()=>JSON.parse(localStorage.formset_v1).mealPlan)
 const fit=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
    [...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth)),name+' overflow at '+p.viewportSize().width)
 }
 const gif=async()=>{
  await p.locator('.studio canvas.athlete').first().waitFor()
  await p.locator('[data-view="gif"]').first().click()
  const source=await p.locator('dialog [data-art]').evaluate(async img=>{await img.decode();return img.src.slice(0,25)})
  assert.match(source,/^data:image\/gif;base64,/)
  await fit('Exercise guide')
  await action('close')
 }
 await p.goto(base.href)
 await p.locator('#iosWelcome').waitFor({state:'visible'})
 await fit('Install instructions')
 if(process.env.SCREENSHOTS){
  for(const [width,height] of [[320,568],[390,844],[820,1180],[1170,820]]){
   await p.setViewportSize({width,height})
   await fit('Install instructions')
   await p.screenshot({path:'check/ios-'+width+'.jpg',type:'jpeg',quality:88,fullPage:true})
  }
  await p.setViewportSize({width:390,height:844})
 }
 const manifestURL=new URL(await p.locator('link[rel=manifest]').getAttribute('href'),base)
 assert.ok(manifestURL.href.startsWith(base.href))
 const manifest=await p.evaluate(async url=>(await fetch(url)).json(),manifestURL.href)
 assert.equal(manifest.display,'standalone')
 assert.equal(new URL(manifest.scope,manifestURL).href,base.href)
 const launch=new URL(manifest.start_url,manifestURL)
 assert.ok(launch.href.startsWith(base.href))
 assert.match(manifest.name,/Formset/i)
 const touch=new URL(await p.locator('link[rel=apple-touch-icon]').first().getAttribute('href'),base)
 const icons=manifest.icons.map(i=>new URL(i.src,manifestURL))
 for(const url of [touch,...icons])assert.ok(url.href.startsWith(base.href)&&files.has(url.pathname),url.href)
 const sizes=await p.evaluate(urls=>Promise.all(urls.map(async u=>{
  const img=new Image();img.src=u;await img.decode()
  return img.naturalWidth===img.naturalHeight?img.naturalWidth:0
 })),[touch,...icons].map(u=>u.href))
 assert.ok(sizes[0]>=180&&sizes.includes(192)&&sizes.includes(512),'Missing install icons')
 await p.locator('[data-ios-offline="ready"]').first().waitFor({state:'attached'})
 assert.equal(await p.evaluate(async()=> (await navigator.serviceWorker.ready).scope),base.href)
 // Simulate the Home Screen flag on an empty profile, separately from the
 // saved-profile relaunch below, which must also work in a normal Safari tab.
 const home=await context.newPage()
 home.on('pageerror',e=>errors.push(e.message))
 await home.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
 await home.goto(launch.href)
 await home.locator('#setup').waitFor()
 assert.equal(await home.locator('#iosWelcome').isVisible(),false)
 await home.close()
 await tap('#iosOpen')
 await p.locator('#iosWelcome').waitFor({state:'hidden'})
 await p.setViewportSize({width:320,height:568})
 await fit('Setup')
 for(const [k,v] of Object.entries({age:17,kg:65,cm:172}))await p.fill('#setup [name='+k+']',String(v))
 await tap('#setup [type=submit]');await tap('#setup [type=submit]')
 await p.locator('[data-a="nav:food"]').waitFor()
 await fit('My plan')

 // Drop the loopback server as well as disconnecting the browser. A service
 // worker can make requests independently from the Playwright browser context.
 server.close()
 server.closeAllConnections()
 // Playwright WebKit network emulation intercepts navigation before the worker.
 // Shutting down the only server makes all resources unreachable on both engines.
 if(!useWebKit)await context.setOffline(true)
 await p.goto(launch.href)
 await p.locator('[data-a="nav:food"]').waitFor()
 assert.equal(await p.locator('#iosWelcome').isVisible(),false)
 assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller!==null),true)
 const assets=[...files.keys()].filter(url=>/\.(?:woff2|jpg|css|png|wasm)$/.test(url)||fs.existsSync(path.join(__dirname,'../app',url.slice(5))))
 const missing=await p.evaluate(async entries=>{
  const failures=[]
  for(const [url,length] of entries){
   try{
    const response=await fetch(url)
    if(!response.ok||(await response.arrayBuffer()).byteLength!==length)failures.push(url)
   }catch{failures.push(url)}
  }
  return failures
 },assets.map(url=>[url,files.get(url).length]))
 assert.deepEqual(missing,[],'Missing or incorrect offline assets: '+missing.join(', '))
 await action('nav:food');await tap('[data-diet=all]');await action('autoBudget')
 assert.equal(new Set((await plan()).map(r=>r.meal)).size,4)
 await fit('Auto budget')
 await tap('[data-edit-food="0"]')
 await p.fill('#mealPortion [name=grams]','111')
 await tap('#mealPortion [type=submit]')
 const edited=await plan()
 assert.equal(edited[0].grams,111)
 await p.reload()
 await action('nav:food');await action('nav:builder')
 assert.deepEqual(await plan(),edited)
 await p.setViewportSize({width:390,height:844})
 await action('nav:library')
 assert.equal(await p.textContent('#count'),'584 exercises')
 await p.selectOption('#format','steps')
 await tap('.exercise button');await gif()
 await action('nav:calis')
 assert.equal(await p.locator('[data-calis-level]').count(),10)
 await tap('[data-calis-level="10"]')
 await fit('Level 10');await tap('.calisPreview');await gif()
 await tap('[data-calis-floor]');await tap('[data-calis-start]')
 await p.locator('.studio canvas.athlete').first().waitFor()
 await p.locator('[data-view="gif"]').first().click()
 await p.locator('[data-art]').evaluate(img=>img.decode())
 await fit('Workout')
 await p.setViewportSize({width:844,height:390});await fit('Landscape workout')
 await action('leave');await action('saveLeave')
 await p.setViewportSize({width:820,height:1180})
 await p.goto(new URL('index.html',base).href)
 await p.locator('[data-a=resume]').waitFor()
 assert.equal(await p.locator('#iosWelcome').isVisible(),false)
 await fit('Tablet')
 await action('resume');await fit('Resumed workout')
 assert.deepEqual(errors,[])
 console.log(browser.browserType().name(),'passed. Scoped install, manifest, icons,',assets.length,'offline assets, edits, GIFs, workout resume and mobile layouts.')
}

;(async()=>{
 const browser=await (useWebKit?webkit:chromium).launch({headless:true,executablePath:useWebKit?process.env.IOS_WEBKIT_PATH:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  await test(browser,new URL('http://127.0.0.1:'+server.address().port+'/ios/'))
 }finally{
  if(server.listening)server.close()
  await browser.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
