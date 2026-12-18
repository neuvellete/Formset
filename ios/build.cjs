// Run with Node 22+ and Sharp. The output can be served from a directory
// ending with a slash on any static HTTPS origin.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const sharp=require('sharp')
const root=path.resolve(__dirname,'../app')
const out=path.join(__dirname,'dist')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex')
async function build(){
 const assets=new Map()
 const put=(name,body)=>assets.set(name,Buffer.from(body))
 for(const name of fs.readdirSync(root).sort()){
  if(!/^[a-zA-Z0-9_-]+\.(js|css|woff2|jpg|png|txt|html)$/.test(name))
    throw Error('Unexpected application file '+name)
  put(name,fs.readFileSync(path.join(root,name)))
 }
 for(const name of ['manifest.webmanifest','launch.js','safari.css','install.css'])put(name,read(name))
 const icon=()=>sharp(assets.get('icon.png')).flatten({background:'#131411'})
 for(const size of [180,192,512])put(size===180?'apple-touch-icon.png':'app-'+size+'.png',await icon().resize(size,size).png().toBuffer())
 put('app-maskable.png',await icon().resize(430,430).extend({top:41,bottom:41,left:41,right:41,background:'#131411'}).png().toBuffer())
 let html=assets.get('index.html').toString()
 html=html.replace('<title>Formset</title>',`<title>Formset</title>
<meta name="description" content="Install Formset for iPhone and iPad. Plan workouts, follow animated guides and edit budget meals offline.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Formset">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">`)
 .replace('</head>','<link href="safari.css" rel="stylesheet">\n<link href="install.css" rel="stylesheet">\n</head>')
 .replace('<div id="app"></div>',read('install.html')+'<noscript>Turn on JavaScript in Safari to use Formset.</noscript>\n<div id="app" hidden></div>')
 .replace('</body>','<script src="launch.js"></script>\n</body>')
 if(!html.includes('iosWelcome')||!html.includes('src="app.js"'))throw Error('Unexpected entry page')
 put('index.html',html)
 const hashes=Object.fromEntries([...assets].map(([k,v])=>[k==='index.html'?'./':k,hash(v)]))
 const worker=read('worker.js').replace('__HASHES__',JSON.stringify(hashes,null,2))
 const id=hash(worker).slice(0,20)
 put('sw.js',worker.replace('__BUILD_ID__',id))
 fs.mkdirSync(out,{recursive:true})
 for(const name of fs.readdirSync(out))if(!assets.has(name))throw Error('Unexpected output '+name)
 for(const [name,data] of assets)fs.writeFileSync(path.join(out,name),data)
 console.log('Built Formset for iPhone and iPad',id,assets.size,'files')
}
build().catch(e=>{console.error(e);process.exitCode=1})
