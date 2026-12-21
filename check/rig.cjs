// Run from the repository root. Test the same display registrations as the app.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const assets=Array.from(fs.readFileSync('app/index.html','utf8').matchAll(/src="([\w-]+)\.js"/g),m=>m[1])
const display=assets.filter(n=>/^(rig|steps)(-|$)|^(studio|viewer|technique)$/.test(n))
const scripts=['motion','library','reference','sessions','bodyweight','mobility','cardio','explore','calis-drills',...display]
const {w,all,guideSteps}=Function('const window={};\n'+scripts.map(s=>fs.readFileSync('app/'+s+'.js','utf8')).join('\n;')+';return {w:window,all:[...catalog,...window.calisDrills],guideSteps}')()
const {camera,envelope,limb}=w.formStudio
const dist=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]))
const gaps=[],seen=new Set(),stats={}
let linked=0,written=0,checked=0,constant=[]
function record(key,n,id){
 if(!Number.isFinite(n))throw Error(id+' '+key)
 if(!stats[key]||n>stats[key][0])stats[key]=[n,id]
}
for(const d of all){
 assert(!seen.has(d.id));seen.add(d.id)
 const matches=w.formsetRigs.filter(fn=>fn(d,0,w.rigTools(0)))
 assert.equal(matches.length,1,d.id)
 const sample=t=>matches[0](d,t,w.rigTools(t))
 const poses=guideSteps(d)||[]
 if(!poses.length)gaps.push(d.id)
 for(const [t,instruction] of poses){
  assert.ok(typeof instruction==='string'&&instruction.trim(),d.id)
  if(t===null){written++;continue}
  assert.ok(t>=0&&t<=1&&Number.isFinite(t),d.id)
  assert.ok(sample(t).legs,d.id)
  linked++
 }
 const bounds=envelope(sample)
 for(const [yaw,pitch] of [[0,5],[90,5],[31,11],[0,87],[-90,5]]){
  const cam=camera(bounds,yaw,pitch,320,245)
  assert.ok(Number.isFinite(cam.k)&&cam.k>0&&Number.isFinite(cam.cx+cam.cy),d.id)
 }
 const start=JSON.stringify(sample(0))
 let varies=false,first,prev
 for(let i=0;i<=64;i++){
  const p=sample(i/64),points=[p.sh,p.head,p.hip]
  if(i%4===0&&JSON.stringify(p)!==start)varies=true
  for(const j of [0,1]){
   const [e,h,f]=p.arms[j],[k,a,b]=p.legs[j]
   const sh=limb(p,2*j-1,true),hp=limb(p,2*j-1,false)
   points.push(sh,e,h,hp,k,a,b)
   if(f)points.push(f)
   record('upperArm',Math.abs(dist(sh,e)-27),d.id)
   record('forearm',Math.abs(dist(e,h)-27),d.id)
   record('thigh',Math.abs(dist(hp,k)-40),d.id)
   record('shin',Math.abs(dist(k,a)-39),d.id)
  }
  first??=points
  for(const [j,pt] of points.entries()){
   assert.ok(pt.length===3&&pt.every(Number.isFinite),d.id)
   record('floor',-pt[1],d.id)
   if(prev)record('jump',dist(pt,prev[j]),d.id)
   if(i===64)record('seam',dist(pt,first[j]),d.id)
  }
  for(const prop of p.props||[])assert(!prop.flat(2).some(v=>typeof v==='number'&&!Number.isFinite(v)),d.id)
  prev=points;checked++
 }
 if(!varies)constant.push(d.id)
}
console.log({ids:seen.size,checked,linked,written,stats,gaps,constant})
assert.equal(seen.size,600)
assert.equal(gaps.length,0)
assert.deepEqual(constant,[])
for(const bone of ['upperArm','forearm','thigh','shin'])assert.ok(stats[bone][0]<.2,bone)
assert.ok(stats.floor[0]<=0,'Ground clearance')
assert.ok(stats.seam[0]<.2,'Motion loop seam')
assert.ok(stats.jump[0]<32,'Large discontinuity between samples')
