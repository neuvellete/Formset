const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const run=async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true})
 try{
  for(const width of [320,1160]){
   const p=await browser.newPage({viewport:{width,height:740}})
   await p.route('https://appassets.androidplatform.net/**',r=>r.fulfill({path:path.resolve('app/'+new URL(r.request().url()).pathname.slice(1))}))
   await p.goto('https://appassets.androidplatform.net/index.html')
   const click=k=>p.locator('[data-a="'+k+'"]').first().click({timeout:4500})
   const check=async()=>{
    await click("privacy")
    const text=await p.locator('dialog').innerText()
    assert.ok(text.includes("Privacy contact"))
    assert.ok(await p.locator('dialog').evaluate(d=>d.scrollWidth===d.clientWidth))
    await click('close')
   }
   await check()
   for(const [k,v] of Object.entries({age:35,kg:84,cm:185}))await p.locator('[name='+k+']').fill(String(v))
   await p.locator('button[type=submit]').click()
   await p.locator('button[type=submit]').click()
   await click('help')
   await check()
   await click('nav:profile')
   await check()
   await click('erase')
   await click('eraseYes')
   const erased=await p.evaluate(()=>JSON.parse(localStorage.formset_v1))
   assert.deepEqual(erased,{profile:null,history:[],saved:[],day:0,active:null})
   console.log(width,'Privacy and erasure verified')
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
