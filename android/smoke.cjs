/* Headless check of packaged web content under the launcher's policy and URL scheme.
 * This exercises the UI using the files inside the signed APK, not Android native APIs.
 */
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const path=require('node:path');
process.chdir(__dirname);
const apk=process.argv[2] || '../dist/Formset-Android.apk';
const origin='https://appassets.androidplatform.net';
const source=readFileSync('src/BundledAssets.java','utf8');
const policy=source.split('String POLICY =')[1].split('private final')[0].match(/"[^"]+"/g).map(s=>JSON.parse(s)).join('');
const mime={};
for(const [line] of source.matchAll(/(?:case ".+?": )+return ".*?";/g)){
  const fmt=line.match(/return "(.*?)"/)[1];
  for(const [,ext] of line.matchAll(/case "(.*?)"/g))mime[ext]=fmt;
}
const files=JSON.parse(execFileSync('python3',['-c',
  'import sys,base64,json,zipfile;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({p[7:]:base64.b64encode(z.read(p)).decode() for p in z.namelist() if p.startswith("assets/")}))',
  apk],{maxBuffer:80*1024*1024,encoding:'utf8'}));

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',headless:true});
  try{
    const page=await browser.newPage({
      viewport:{width:360,height:730},isMobile:true,hasTouch:true,deviceScaleFactor:2,
      userAgent:'Mozilla/5.0 (Linux; Android 14; Phone Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.7049.79 Mobile Safari/537.36',
      serviceWorkers:'block'
    });
    page.setDefaultTimeout(6000);
    const failures=[];
    const requests=new Set();
    page.on('pageerror',e=>failures.push(e.message));
    page.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      const asset=decodeURIComponent(url.pathname.slice(1));
      const type=mime[path.extname(asset).slice(1)];
      if(url.origin!==origin || !Object.hasOwn(files,asset) || !type){
        failures.push('Denied request '+url.href);
        return route.fulfill({status:404,body:''});
      }
      requests.add(asset);
      return route.fulfill({status:200,contentType:type,body:Buffer.from(files[asset],'base64'),
        headers:{'Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});
    });
    await page.goto(origin+'/index.html',{waitUntil:'networkidle'});
    assert.deepEqual(failures,[]);
    const state=await page.evaluate(()=>{
      localStorage.setItem('fs-smoke','yes');
      const img=formsetDemos().gif('squat');
      return {
        content:document.body.innerText.slice(0,280),back:typeof window.formsetBack,
        gif:String.fromCharCode(...img.slice(0,6)),bytes:img.byteLength,
        storage:localStorage.getItem('fs-smoke')
      }
    });
    console.log(state);
    assert.ok(state.content.trim().length>10);
    assert.equal(state.back,'function');assert.equal(state.gif,'GIF89a');
    assert.equal(state.storage,'yes');
    await page.reload({waitUntil:'networkidle'});
    assert.equal(await page.evaluate(()=>localStorage.getItem('fs-smoke')),'yes');
    for(const [width,height] of [[320,635],[384,792],[832,372]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(150);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.ok(overflow<=1,'Overflow by '+overflow+' CSS px at '+width);
    }
    await page.setViewportSize({width:360,height:730});
    await page.locator('[data-a="browse"]').tap();
    const count=await page.evaluate(()=>catalog.length);
    assert.equal(await page.evaluate(()=>illustratedCount),584);
    assert.equal(await page.evaluate(()=>routines.length),980);
    assert.ok(count>500, 'Expanded exercise collection missing');
    await page.locator('[data-a="guide:wallSit"]').tap();
    await page.locator(".studio canvas.athlete").first().waitFor();
    await page.locator(".studio .bones").click();
    await page.locator('[data-view="gif"]').first().click();
    const art=page.locator('img[data-art]').first();
    await art.waitFor();
    await art.evaluate(img=>img.decode());
    assert.ok(await art.evaluate(img=>img.naturalWidth>100 && img.src.startsWith('data:image/gif;base64,')));
    await page.locator('[data-play]').first().tap();
    await page.locator('[data-step]').first().tap();
    assert.equal(await page.evaluate(()=>!!window.formsetBack()),true);
    await art.waitFor({state:'hidden'});
    await page.locator('[data-a="returnSetup"]').tap();
    for(const [k,v] of Object.entries({age:'30',kg:'72',cm:'169'})){
      await page.locator('input[name="'+k+'"]').fill(v);
    }
    await page.locator('#setup button[type="submit"]').tap();
    await page.locator('#setup button[type="submit"]').tap();
    await page.locator('[data-a="start"]').waitFor();
    await page.reload({waitUntil:'networkidle'});
    await page.locator('[data-a="start"]').waitFor();
    const restored=await page.evaluate(()=>JSON.parse(localStorage.formset_v1).profile);
    assert.equal(restored.kg,72);
    await page.locator('[data-a="nav:progress"]').tap();
    await page.locator('[data-a="bodyFat"]').tap();
    await page.selectOption('[name=formula]','female');
    for(const [name,value] of Object.entries({neck:'34',waist:'78',hip:'92'})){
      await page.locator('[name='+name+']').fill(value);
    }
    await page.locator('#tape button[type=submit]').tap();
    assert.match(await page.locator('#tapeResult').innerText(),/%/);
    await page.locator('[data-a="close"]').tap();
    await page.locator('[data-a="nav:library"]').tap();
    await page.selectOption('#format','steps');
    await page.locator('article.exercise button').first().tap();
    await page.locator('.studio canvas.athlete').first().waitFor()
    await page.locator('[data-view="gif"]').first().click()
    await page.locator('dialog [data-art]').evaluate(img=>img.decode());
    assert.equal(await page.locator('[data-status]').innerText(),'Looping GIF');
    await page.locator('[data-a="close"]').tap();
    await page.selectOption('#format','all');
    await page.locator('[data-a="nav:food"]').tap();
    await page.locator('[data-diet="all"]').tap();
    await page.locator('[data-a="setupCalories"]').tap();
    assert.ok(await page.locator('#foodOptions [name=adult]').isChecked());
    await page.selectOption('[name=reference]','female');
    await page.selectOption('[name=activity]','light');
    await page.locator('#foodOptions button[type=submit]').tap();
    assert.match(await page.locator('.daily strong').innerText(),/2,350\s*kcal/i);
    assert.equal(await page.locator('.macros b:visible').count(),4);
    assert.equal(await page.locator('.meals article b:visible').count(),4);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('[data-a="dailyCalories"]').tap();
    assert.match(await page.locator('.daily strong').innerText(),/2,350\s*kcal/i);
    assert.ok(await page.locator('[data-a="bodyFat"]').isVisible());
    await page.locator('[data-a="prompt:1"]').tap();
    assert.ok(await page.locator('.answer').innerText());
    await page.locator('[data-a="nav:builder"]').tap();
    await page.locator('[data-affordable]').tap();
    await page.locator('#mbSearch').fill('dal');
    await page.locator('[data-add-food="lentils"]').tap();
    await page.locator('#mealPortion [type=submit]').tap();
    assert.match(await page.locator('#mbDay').innerText(),/174\s*kcal/i);
    await page.locator('[data-a="nav:plan"]').tap();
    await page.locator('[data-a="height"]').tap();
    await page.selectOption('#heightForm [name=formula]','male');
    await page.locator('#heightForm [name=cm]').fill('183');
    await page.locator('#heightForm button[type=submit]').tap();
    assert.match(await page.locator('#heightResults').innerText(),/74\.9 kg/);
    await page.locator('[data-a="close"]').tap();
    await page.locator('[data-a="nav:calis"]').tap();
    assert.equal(await page.locator('[data-calis-level]').count(),10);
    await page.locator('[data-calis-level="10"]').tap();
    await page.locator('.calisPreview').tap();
    await page.locator('.studio canvas.athlete').first().waitFor()
    await page.locator('[data-view="gif"]').first().click()
    await page.locator('dialog [data-art]').evaluate(img=>img.decode());
    assert.match(await page.locator('dialog').innerText(),/wall-supported handstand/i);
    await page.locator('[data-a=close]').tap();
    await page.locator('[data-a="nav:profile"]').tap();
    await page.locator('[data-a="edit"]').tap();
    await page.locator('#setup [name=age]').fill('17');
    await page.locator('#setup button[type=submit]').tap();
    await page.locator('#setup button[type=submit]').tap();
    await page.locator('[data-a="bodyFat"]').tap();
    await page.selectOption('#tape [name=formula]','male');
    await page.locator('#tape [name=waist]').fill('80');
    await page.locator('#tape button[type=submit]').tap();
    assert.match(await page.locator('#tapeResult').innerText(),/22%/);
    assert.equal(await page.locator('#tape [name=neck]:visible').count(),0);
    await page.locator('[data-a="close"]').tap();
    await page.locator('[data-a="nav:builder"]').tap();
    assert.match(await page.locator('#mbDay').innerText(),/174\s*kcal/i);
    await page.locator('[data-a=autoBudget]').tap();
    await page.locator('#mbReplace').tap();
    assert.equal(await page.evaluate(()=>new Set(JSON.parse(localStorage.formset_v1).mealPlan.map(r=>r.meal)).size),4);
    console.log('Meal builder, height calculation, ten calisthenics levels, Auto budget and age 17 passed.');
    console.log('Library size '+count+'. Tested an exercise animation, pause, step, Back, workout setup and local plan restore.');
    assert.deepEqual(failures,[]);
    console.log(requests.size+' packaged requests. CSP, mobile viewport, storage, body fat, daily calories, app startup and GIF checks passed.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
