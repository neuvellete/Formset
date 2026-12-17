const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const sections=Function(fs.readFileSync('app/privacy.js','utf8')+';return privacySections')()
const host='github.com/thanzilbasheer786-ship-it/ironforge-trainer/issues'
const title='Formset privacy policy'
const md='# '+title+'\n\n'+sections.map(([k,v])=>'## '+k+'\n\n'+v.replace(host,'['+host+'](https://'+host+')')).join('\n\n')+'\n'
fs.writeFileSync('PRIVACY.md',md)
const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>html{font:17px/1.65 system-ui,sans-serif;color:#20291c;background:#f7f9f5}body{margin:0 auto;padding:3em 1em;max-width:43em;overflow-wrap:anywhere}h1{font-size:2em;line-height:1.1;letter-spacing:-.03em;border-top:9px solid #95d526;padding-top:.5em}h2{font-size:1.25em;margin:1.6em 0 .25em}p{margin:0}a{color:#386300}</style></head><body><main><h1>'+title+'</h1>'+sections.map(([k,v])=>'<h2>'+k+'</h2><p>'+v.replace(host,'<a href="https://'+host+'">'+host+'</a>')+'</p>').join('')+'</main></body></html>\n'
fs.writeFileSync('docs/index.html',page)
