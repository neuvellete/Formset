'use strict'
// Only offer a 3D view for movements with a dedicated pose function.
const guideRig=(()=>{
 const cache=new Map()
 return d=>{
  if(!cache.has(d.id))cache.set(d.id,window.formsetRigs.find(fn=>fn(d,0,window.rigTools(0))))
  return cache.get(d.id)
 }
})()
// A null time is a written instruction outside the movement, e.g. dismounting.
function guideSteps(d){
 const custom=window.poseSteps?.(d)
 if(custom)return custom
 for(const match of window.referenceSteps||[]){
  const times=match(d)
  if(times)return d.steps.map((line,i)=>[times[i]??null,line])
 }
 return null
}
function playGuide(api,host,id){
 const d=api.details[id],media=host.querySelector('.media'),rig=guideRig(d)
 if(!rig)return motionPlayer(api,host,id)
 const original=media.innerHTML,instructions=host.querySelector('.instructions')
 const selector=document.createElement('div')
 selector.className='viewMode'
 selector.innerHTML='<div role="group" aria-label="Guide type"><button data-view="3d" aria-pressed="true">3D</button><button data-view="gif" aria-pressed="false">GIF</button></div><span>Drag to rotate</span>'
 media.before(selector)
 const modes=selector.querySelectorAll('button'),hint=selector.querySelector('span')
 const steps=guideSteps(d)
 const poses=steps?.filter(([time])=>time!==null)
 const custom=!!window.poseSteps?.(d)
 const fn=t=>rig(d,t,window.rigTools(t)),initial=fn(0)
 const {camera,envelope,studio}=window.formStudio
 const extent=envelope(fn),best=[initial.yaw??30,initial.pitch??10]
 const views={Best:best,Front:[90,5],Side:[0,5],Back:[-90,5],Top:[0,87]}
 const duration=({cal_handstand:20000,cal_wallL:13000,cal_walk:14000,cal_box:8000,cal_boxPress:6000,cal_single:6000,cal_press:5500,cal_squat:6000,ref_Kettlebell_Halo:8500,ref_V_Bar_Pullup:8500,ref_Carioca_Quick_Step:7000,cv_doubleStep:7000,cv_vStep:7000,ref_Inchworm:9300,ref_Burpees:9600})[id]||4600
 let dispose=()=>{},t=0,rate=1,focus='full',view='Best',[yaw,pitch]=best,joints=false
 let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
 function change(is3d){
  dispose()
  modes[0].setAttribute('aria-pressed',String(is3d))
  modes[1].setAttribute('aria-pressed',String(!is3d))
  hint.textContent=is3d?'Drag to rotate':'Frame-by-frame GIF'
  media.classList.toggle('studio',is3d)
  instructions.querySelector('.poseList')?.remove()
  const extra=instructions.querySelector('.fullSteps')
  if(extra)extra.replaceWith(extra.querySelector('ol'))
  if(!is3d){
   media.innerHTML=original
   motionPlayer(api,media,id)
   dispose=()=>media.querySelector('img')?._stop?.()
   return
  }
  media.innerHTML='<div class="stage"><canvas class="ground" aria-hidden="true"></canvas><canvas class="athlete" role="img" tabindex="0" aria-label="'+esc(d.title)+' in 3D. Drag or use arrow keys to rotate."></canvas>'+
   '<select class="bodyFocus" aria-label="Zoom to body area"><option value="full">Full body</option><option value="upper">Upper body</option><option value="lower">Lower body</option><option value="hands">Hands</option><option value="feet">Feet</option></select>'+
   '<button class="bones" aria-pressed="'+joints+'">Joints</button></div>'+
   '<div class="cameraRow" role="group" aria-label="Camera angle">'+Object.keys(views).map(v=>'<button data-angle="'+v+'">'+v+'</button>').join('')+'</div>'+
   '<div class="transport"><input data-scrub type="range" min="0" max="1000" step="1" aria-label="Movement position">'+
   '<div><button data-play></button><button data-step>Next frame</button><select aria-label="Playback speed"><option value="0.25">¼×</option><option value="0.5">½×</option><option value="1">1×</option></select></div></div>'
  const q=s=>media.querySelector(s)
  const canvas=q('.athlete'),model=studio(canvas,q('.ground')),range=q('[data-scrub]'),play=q('[data-play]'),speed=q('.transport select')
  const preset=[...media.querySelectorAll('[data-angle]')]
  let cam,frame=0,last=0,start=null,active=-1,visible=true
  const buttons=[]
  if(poses?.length){
   const live=document.createElement('button')
   live.className='liveCue'
   live.title='Pause at this step'
   live.onclick=()=>seek(poses[active][0])
   media.append(live)
   const list=document.createElement('div')
   list.className='poseList'
   list.innerHTML='<small>Tap a step to pause at that pose.</small>'
   for(const [i,[phase,text]] of steps.entries()){
    if(phase===null){
     const note=document.createElement('p')
     note.textContent=text;list.appendChild(note)
     continue
    }
    const b=document.createElement('button')
    b.innerHTML='<b>'+(i+1)+'</b><span>'+esc(text)+'</span>'
    b.onclick=()=>{
     seek(phase)
     const stage=q('.stage'),box=stage.getBoundingClientRect()
     if(box.top<(stage.closest('dialog')?.getBoundingClientRect().top??0)||box.bottom>innerHeight)stage.scrollIntoView({block:'start'})
    }
    list.appendChild(b);buttons.push(b)
   }
   instructions.querySelector('h3').after(list)
   if(custom){
    const lines=instructions.querySelector('ol')
    const details=document.createElement('details')
    details.className='fullSteps'
    details.innerHTML='<summary>Full instructions</summary>'
    lines.replaceWith(details);details.append(lines)
   }
  }
  // Keep a fixed scale through a close-up. Follow the moving body part
  // rather than cropping to screen coordinates, even when upside down.
  function region(p){
   const pair=items=>items.map(item=>item[1])
   switch(focus){
    case 'hands':return pair(p.arms)
    case 'feet':return p.legs.flatMap(leg=>leg.slice(1))
    case 'upper':return [p.head,p.sh,p.hip,...p.arms.map(arm=>arm[0])]
    case 'lower':return [p.hip,...p.legs.flat()]
   }
  }
  const crop=points=>camera(points.map(a=>[a,focus==='hands'||focus==='feet'?17:15]),yaw,pitch,canvas.width,canvas.height)
  let scale=1
  function draw(){
   if(!cam)return
   const pose=fn(t)
   let viewCam=cam
   if(focus!=='full'){
    const center=crop(region(pose)),w=canvas.width,h=canvas.height
    const k=Math.min(scale,center.k)
    viewCam={...cam,k,cx:w*.5+(center.cx-w*.5)*k/center.k,cy:h*.49+(center.cy-h*.49)*k/center.k}
   }
   model.draw(pose,viewCam,joints)
   range.value=Math.round(t*1000)
   if(buttons.length){
    let next=0
    for(let i=1;i<poses.length;i++)if(Math.abs(t-poses[i][0])<Math.abs(t-poses[next][0]))next=i
    if(next!==active){
     buttons[active]?.removeAttribute('aria-current')
     buttons[next].setAttribute('aria-current','step');active=next
     q('.liveCue').innerHTML='<b>'+(steps.indexOf(poses[next])+1)+' / '+steps.length+'</b><span>'+esc(poses[next][1])+'</span>'
    }
   }
  }
  function rotate(){
   preset.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.angle===view)))
   cam=camera(extent,yaw,pitch,canvas.width,canvas.height)
   if(focus!=='full'){
    scale=cam.k*3.6
    for(let j=0;j<16;j++)scale=Math.min(scale,crop(region(fn(j/16))).k)
   }
   draw()
  }
  function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const ratio=Math.min(2,880/w,720/h)
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   rotate()
  }
  function tick(now){
   if(!canvas.isConnected||!running)return
   if(!last||now-last>=1000/30-1){
    if(last)t=(t+Math.min(150,now-last)*rate/duration)%1
    last=now;draw()
   }
   frame=requestAnimationFrame(tick)
  }
  function refresh(){
   cancelAnimationFrame(frame);last=0
   play.textContent=running?'Pause':'Play'
   if(running&&!document.hidden&&visible)frame=requestAnimationFrame(tick)
  }
  function seek(v){running=false;t=v;refresh();draw()}
  play.onclick=()=>{running=!running;refresh()}
  q('[data-step]').onclick=()=>seek((Math.floor(t*48+.0001)+1)%48/48)
  range.oninput=()=>seek(+range.value/1000)
  q('.bodyFocus').value=focus
  q('.bodyFocus').onchange=e=>{focus=e.target.value;rotate()}
  speed.value=String(rate)
  speed.onchange=()=>{rate=+speed.value}
  q('.bones').onclick=e=>{joints=!joints;e.currentTarget.setAttribute('aria-pressed',String(joints));draw()}
  for(const b of preset)b.onclick=()=>{
   view=b.dataset.angle;[yaw,pitch]=views[view];rotate()
  }
  function orbit(a,b){view='';yaw=a%360;pitch=Math.max(1,Math.min(88,b));rotate()}
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,pitch]
  }
  canvas.onpointermove=e=>{
   if(start&&canvas.hasPointerCapture(e.pointerId))orbit(start[2]+(e.clientX-start[0])*.72,start[3]+(e.clientY-start[1])*.42)
  }
  canvas.onlostpointercapture=()=>{start=null}
  canvas.onkeydown=e=>{
   const direction={ArrowRight:[15,0],ArrowLeft:[-15,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
   if(direction){e.preventDefault();orbit(yaw+direction[0],pitch+direction[1])}
  }
  const size=new ResizeObserver(resize)
  const seen=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()})
  seen.observe(canvas);size.observe(canvas)
  document.addEventListener('visibilitychange',refresh)
  dispose=()=>{
   visible=false;cancelAnimationFrame(frame)
   size.disconnect();seen.disconnect()
   document.removeEventListener('visibilitychange',refresh)
  }
  resize();refresh()
 }
 function choose(is3d){
  if(modes[is3d?0:1].getAttribute('aria-pressed')==='true')return
  try{change(is3d)}catch(err){if(!is3d)throw err;fallback(err)}
 }
 function fallback(err){
  console.warn('3D view unavailable',err)
  change(false);selector.hidden=true
 }
 modes[0].onclick=()=>choose(true);modes[1].onclick=()=>choose(false)
 const removed=new MutationObserver(()=>{
  if(!media.isConnected){dispose();removed.disconnect()}
 })
 removed.observe(document.getElementById('app'),{childList:true,subtree:true})
 try{change(true)}catch(err){fallback(err)}
}
