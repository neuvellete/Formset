'use strict'
// Run from any directory. All app requests are intercepted and resolved from the checked-out app.
const fs = require('node:fs/promises')
const path = require('node:path')
const assert = require('node:assert/strict')
const sharp = require('sharp')
const { chromium } = require('playwright')
const { composeFeature } = require('./feature.cjs')
const base = path.resolve(__dirname,'..')
const out = path.join(base,'release','graphics')
const origin = 'https://appassets.androidplatform.net'
const ua = 'Mozilla/5.0 (Linux; Android 14; Phone Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.7049.79 Mobile Safari/537.36'
const delay = ms => new Promise(r=>setTimeout(r,ms))
const output = async (file, pixels, width, height, alpha=false) => {
  const target = path.join(out,file+'.png')
  const encoded = sharp(pixels).toColourspace('srgb')
  const info = await (alpha?encoded.ensureAlpha():encoded.removeAlpha())
    .png({compressionLevel:9}).toFile(target)
  assert.equal(info.width,width)
  assert.equal(info.height,height)
  assert.equal(info.channels,alpha?4:3)
  assert.ok(info.size < (alpha?1024*1024:8*1024*1024))
  console.log(file,info.width,info.height,info.channels,info.size)
}

async function capturePhone(browser, part) {
  const width = part===1?432:405
  const p = await browser.newPage({
    viewport: {width, height:width*16/9},
    deviceScaleFactor: 1080/width,
    userAgent: ua, isMobile: true, hasTouch: true,
    locale:'en-US', serviceWorkers:'block'
  })
  const errors = []
  p.on('pageerror', e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  p.setDefaultTimeout(8000)
  await p.route('**/*',route=>{
    const u = new URL(route.request().url())
    if (u.origin!==origin || !/^\/[\w.\-]+$/.test(u.pathname)) return route.abort()
    return route.fulfill({path:path.join(base,'app',u.pathname.slice(1))})
  })
  await p.goto(origin+'/index.html')
  const tap = key=>p.locator('[data-a="'+key+'"]').first().tap()
  const photo = async name=>{
    await delay(170)
    await p.evaluate(async()=>{
      await document.fonts.ready
      const visible = [...document.images].filter(i=>i.getBoundingClientRect().y<innerHeight)
      await Promise.all(visible.map(i=>i.decode()))
      if(document.documentElement.scrollWidth>innerWidth)throw new Error('Page is wider than viewport')
    })
    const photo = await p.screenshot({type:'png',scale:'device'})
    await output(name,photo,1080,1920)
  }
  for(const [k,v] of Object.entries({age:'26',cm:'173',kg:'72'}))await p.locator('input[name='+k+']').fill(v)
  await tap('select:goal:strength')
  if(part===1) await photo('01-setup')
  await p.locator('button[type=submit]').tap()
  await tap('select:type:db')
  await tap('select:skill:regular')
  await p.locator('button[type=submit]').tap()
  if(part===1){
    await photo('02-plan')
    await tap('guide:gobletSquat')
    await p.locator('dialog .guideMeta button').tap()
    // Pause and use the same frame stepping that the app offers to a user.
    await p.locator('[data-play]').tap()
    await p.evaluate(()=>{
      const [i,n] = document.querySelector('[data-status]').textContent.match(/\d+/g).map(Number)
      for(let j=0;j<(Math.round(n/2)+1-i+n)%n;j++) document.querySelector('[data-step]').click()
    })
    await photo('03-exercise-guide')
    await tap('close')
  } else {
    await tap('start')
    for(let i=0;i<12;i++){
      if(await p.locator('.trainInfo h1').innerText().then(t=>/plank/i.test(t))) break
      await tap('skip')
    }
    assert.match(await p.locator('.trainInfo h1').innerText(),/plank/i)
    await tap('timer')
    await delay(1450)
    await photo('04-workout')
    await tap('leave')
    await tap('discard')
    await tap('nav:library')
    await tap('mode:routines')
    assert.equal(await p.locator('.routineCard').count(),12)
    await p.locator('#gear').selectOption('db')
    await photo('05-routines')
  }
  assert.deepEqual(errors,[])
  await p.close()
}
async function main(){
  await fs.mkdir(out,{recursive:true})
  const src = await fs.readFile(path.join(base,'src','icon.svg'),'utf8')
  const squared = src.replace(/ rx="108"/,'')
  assert(!squared.includes(' rx='))
  const icon = await sharp(Buffer.from(squared),{density: 288}).resize(512,512).png().toBuffer()
  await output('icon',icon,512,512,true)
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
  try {
    if(!process.argv.includes('--feature')){await capturePhone(browser,1); await capturePhone(browser,2)}
    if(!process.argv.includes('--phone'))await output('feature-graphic',await composeFeature(browser,base),1024,500)
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
