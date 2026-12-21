// Offline 3D exercise studio. The mesh is swept along the animated skeleton.
// An orthographic camera keeps the near and far sides on the same scale.
// Rasterize into a depth buffer so overlapping limbs are visible in the right
// order, including on WebViews and laptops without GPU acceleration.
'use strict'
window.formStudio=(()=>{
 const {add,sub,plus,unit,mul,dot,cross,lerp}=window.rigTools(0)
 const {cos,sin,PI,sqrt,min,max,abs,floor,ceil}=Math,rad=PI/180
 const Z=[0,0,1],X=[1,0,0],Y=[0,1,0]
 const at=(a,d,l)=>[a[0]+d[0]*l,a[1]+d[1]*l,a[2]+d[2]*l]
 const perp=(v,p)=>unit(sub(p,mul(v,dot(v,p))),unit(cross(v,abs(v[0])<.92?X:Y)))
 const limb=(p,side,upper)=>upper?at(p.shoulderRoot||p.sh,p.axis||Z,17*side):at(p.hip,p.hipAxis||p.axis||Z,8*side)
 const palette={steel:'#b7c5d3',dark:'#455064',pad:'#568a93',accent:'#c3fc49',cable:'#f7b85e',wood:'#ad7951',wall:'#84979c',
 skin:'#ce865b',palm:'#d9966a',hair:'#2b2123',shirt:'#a6e82a',trim:'#466d19',short:'#343f52',sole:'#d9e7e3',shoe:'#8298a8',white:'#f6fcff'}
 const RGB=new Map()
 function rgb(k){
  if(RGB.has(k))return RGB.get(k)
  const n=parseInt((palette[k]||k||'#96a5b1').slice(1),16),c=[n>>16&255,n>>8&255,n&255]
  RGB.set(k,c);return c
 }
 const rings=new Map()
 function circle(n){
  if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[cos(i*PI*2/n),sin(i*PI*2/n)]))
  return rings.get(n)
 }
 // A framing envelope covers the whole repetition. A change of camera angle
 // refits this same envelope, so the athlete stays still while the user pauses.
 function bounds(p,out){
  function point(a,r){if(a)out.push([a,r])}
  function span(a,axis,n,r){for(const sign of [-1,1])point(at(a,unit(axis),sign*n),r)}
  point(p.head,13);point(p.sh,14);point(p.hip,13)
  for(const i of [0,1]){
   point(limb(p,i*2-1,true),8);point(limb(p,i*2-1,false),10)
   const [e,h,f]=p.arms[i],[k,a,b]=p.legs[i]
   point(e,7);point(h,f?6:10);point(f,2);point(k,7);point(a,8);point(b,5)
  }
  for(const [type,a,b,c,d] of p.props||[]){
   if(type==='box'){
    // Tall walls and racks provide context. Let the edges extend off stage.
    if(c==='wall')continue
    for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2)for(let l=-1;l<=1;l+=2)
     point(add(a,i*b[0]/2,j*b[1]/2,l*b[2]/2),0)
   }else if(type==='bar')span(a,b||Z,c||65,d||14)
   else if(type==='rod'){point(a,c);point(b,c)}
   else if(type==='ball')point(a,b)
   else if(type==='kb')point(at(a,b||[0,-1,0],14*(c||1)),11*(c||1))
   else if(type==='db')span(a,b||Z,14*(c||1),7*(c||1))
  }
 }
 function envelope(fn){
  const list=[]
  for(let i=0;i<32;i++)bounds(fn(i/32),list)
  return list
 }
 function camera(points,yaw,pitch,w,h,zoom=1){
  const y=yaw*rad,p=pitch*rad
  const right=[cos(y),0,-sin(y)],up=[-sin(p)*sin(y),cos(p),-sin(p)*cos(y)]
  const near=cross(right,up)
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
  for(const [a,n] of points){
   const x=dot(a,right),v=dot(a,up)
   l=min(l,x-n);r=max(r,x+n);b=min(b,v-n);t=max(t,v+n)
  }
  const k=zoom*min(w*.90/(r-l),h*.89/(t-b))
  return {k,right,up,near,cx:w/2-k*(r+l)/2,cy:h*.49+k*(t+b)/2}
 }
 function studio(canvas,ground){
  const ctx=canvas.getContext('2d'),back=ground.getContext('2d')
  let w,h,img,depth,cam,count=0
  // x, y, depth, diffuse component, rim light
  const V=new Float32Array(8192*5)
  function vertex(p,n){
   const {right,up,near,cx,cy,k}=cam
   const i=count
   const nx=dot(n,right),ny=dot(n,up),nz=dot(n,near)
   const key=max(0,-.52*nx+.69*ny+.51*nz)
   const fill=max(0,.75*nx+.12*ny+.58*nz)
   V[i]=cx+dot(p,right)*k
   V[i+1]=cy-dot(p,up)*k
   V[i+2]=dot(p,near)
   V[i+3]=.54+.09*ny+.58*key+.12*fill
   V[i+4]=max(0,ny*.65+.4)*max(0,1-abs(nz))**3*54+max(0,-.29*nx+.43*ny+.85*nz)**22*19
   count+=5
   return i
  }
  function tri(a,b,c,col){
   const ax=V[a],ay=V[a+1],bx=V[b],by=V[b+1],cx=V[c],cy=V[c+1]
   const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay
   const det=ux*vy-uy*vx
   if(abs(det)<.0001)return
   const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
   const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)))
   if(x0>x1||y0>y1)return
   const dx=vy/det,dy=-vx/det,ex=-uy/det,ey=ux/det
   const z=V[a+2],zi=V[b+2]-z,zj=V[c+2]-z
   const l=V[a+3],li=V[b+3]-l,lj=V[c+3]-l
   const q=V[a+4],qi=V[b+4]-q,qj=V[c+4]-q
   const buf=img.data
   for(let y=y0;y<=y1;y++){
    let i=(x0-ax)*dx+(y-ay)*dy,j=(x0-ax)*ex+(y-ay)*ey
    for(let offset=w*y+x0,end=w*y+x1;offset<=end;offset++,i+=dx,j+=ex){
     if(i<-.0001||j<-.0001||i+j>1.0001)continue
     const z0=z+i*zi+j*zj
     if(depth[offset]>z0)continue
     depth[offset]=z0
     const f=l+i*li+j*lj,shine=q+i*qi+j*qj,index=offset*4
     buf[index]=col[0]*f+shine;buf[index+1]=col[1]*f+shine;buf[index+2]=col[2]*f+shine*1.07;buf[index+3]=255
    }
   }
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
  // An elliptical cross-section at each station. Rows are distance along
  // the bone, thickness, width, forward offset and optional fabric color.
  function sweep(o,axis,fwd,rows,material,n=14){
   count=0
   const front=perp(axis,fwd),side=cross(front,axis),cs=circle(n)
   let row=0
   for(let i=0;i<rows.length;i++){
    const [y,rx,rz=rx,shift=0,ink=material]=rows[i]
    const before=rows[max(0,i-1)],after=rows[min(rows.length-1,i+1)]
    const ds=max(.0001,after[0]-before[0])
    const hx=(after[1]-before[1])/ds,hz=((after[2]??after[1])-(before[2]??before[1]))/ds
    const ofs=((after[3]||0)-(before[3]||0))/ds
    const center=at(at(o,axis,y),front,shift),base=count
    for(const [c,s] of cs){
     const p=at(at(center,front,rx*c),side,rz*s)
     const a=rz*c,b=rx*s,g=-(a*(hx*c+ofs)+b*hz*s)
     vertex(p,unit(plus(plus(mul(front,a),mul(side,b)),mul(axis,g))))
    }
    if(i){
     const color=rgb(ink)
     for(let j=0;j<n;j++){
      const m=j*5,k=((j+1)%n)*5
      quad(row+m,row+k,base+k,base+m,color)
     }
    }
    row=base
   }
  }
  function ell(p,x,y,z,axis,fwd,color,n=12){
   const rows=[]
   for(let j=0;j<=8;j++){
    const a=(j/8-.5)*PI
    rows.push([y*sin(a),max(.005,x*cos(a)),max(.005,z*cos(a))])
   }
   sweep(p,axis,fwd,rows,color,n)
  }
  function ball(p,r,color){ell(p,r,r,r,Y,X,color)}
  function rod(a,b,r,col,r2=r){
   const v=sub(b,a),l=Math.hypot(...v),axis=unit(v)
   if(l<.001)return
   sweep(a,axis,abs(axis[0])<.9?X:Y,[[0,.01],[0,r],[.02,r],[l-.02,r2],[l,r2],[l,.01]],col,r>4?16:10)
  }
  function box(p,size,col){
   const pt=(i,j,k)=>add(p,i*size[0]/2,j*size[1]/2,k*size[2]/2)
   const side=(a,b,c,d,n)=>{count=0;quad(vertex(a,n),vertex(b,n),vertex(c,n),vertex(d,n),rgb(col))}
   for(const i of [-1,1]){
    side(pt(i,-1,-1),pt(i,1,-1),pt(i,1,1),pt(i,-1,1),[i,0,0])
    side(pt(-1,i,-1),pt(-1,i,1),pt(1,i,1),pt(1,i,-1),[0,i,0])
    side(pt(-1,-1,i),pt(1,-1,i),pt(1,1,i),pt(-1,1,i),[0,0,i])
   }
  }
  function prop([type,a,b,c,d]){
   if(type==='box'){
    if(c==='wall'){
     const across=b[0]<b[2]?0:2
     if((bodyCenter[across]-a[across])*cam.near[across]<0)return
    }
    box(a,b,c)
   }else if(type==='rod')rod(a,b,c,d)
   else if(type==='ball')ball(a,b,c)
   else if(type==='kb'){
    const axis=unit(b||[0,-1,0]),l=c||1,wide=perp(axis,Z),f=at(a,axis,14*l)
    rod(at(a,wide,-6*l),at(a,wide,6*l),1.7*l,'steel')
    for(const k of [-1,1])rod(at(a,wide,6*k*l),at(f,wide,8*k*l),1.55*l,'dark')
    ball(f,9*l,'dark')
    for(const k of [-1,1])rod(at(f,wide,k*8*l),at(f,wide,k*9*l),3*l,'accent')
   }else if(type==='db'||type==='bar'){
    const db=type==='db',axis=unit(b||Z),size=db?(c||1):1,len=db?12*size:c||65,r=db?7*size:d||14
    const loc=q=>at(a,axis,q)
    rod(loc(-len-5*size),loc(len+5*size),1.5*size,'steel')
    for(const k of [-1,1]){
     const cap=loc(k*len)
     rod(at(cap,axis,-k*3.7*size),at(cap,axis,k*3.7*size),r,'dark')
     rod(at(cap,axis,k*3.8*size),at(cap,axis,k*4.1*size),r*.76,'steel')
     rod(at(cap,axis,k*4.1*size),at(cap,axis,k*4.4*size),r*.66,'dark')
     rod(at(cap,axis,k*4.4*size),at(cap,axis,k*5.1*size),r*.27,'accent')
    }
   }
  }
  let bodyCenter
  function model(p){
   const {sh,hip,head}=p,axis=p.axis||Z,up=unit(sub(sh,hip)),front=unit(cross(up,axis)),side=unit(cross(front,up)),l=Math.hypot(...sub(sh,hip))
   bodyCenter=lerp(sh,hip,.5)
   for(const item of p.props||[])prop(item)
   // Rib cage, waist, pelvis, collar and the seam of the tank.
   const torso=[[-10,.1,.1],[-8,8,12,-2],[-4,11,15,-1],[2,11,15],[7,10.7,14.6],[9,10.2,14.5,0,'dark'],
    [10,10.7,14.8,0,'trim'],[14,10.8,14.8,0,'shirt'],[19,10,14,0,'shirt'],[.54*l,10.5,15,0,'shirt'],[.73*l,12,18,.2,'shirt'],
    [.88*l,12,19,0,'shirt'],[.99*l,10.7,19,0,'shirt'],[l+3,8.7,17,0,'shirt'],[l+5.2,7,9,0,'shirt'],[l+5.8,5.8,6,0,'trim'],[l+6,.1,.1,0,'skin']]
   // A cat stretch rounds the thoracic spine while hands and knees stay grounded.
   const arch=y=>p.arch&&y>0&&y<l?-p.arch*sin(PI*y/l):0
   if(p.arch)for(const row of torso)row[3]=(row[3]||0)+arch(row[0])
   sweep(hip,up,front,torso,'short',22)
   const mark=at(at(at(sh,up,-8),front,11.7+arch(l-8)),side,5)
   rod(at(mark,side,-2.4),at(mark,side,2.4),.85,'dark')
   rod(at(at(mark,up,-2),side,-2.4),at(at(mark,up,-2),side,0),.8,'dark')
   rod(sh,head,6,'skin',4.4)
   const f=unit(p.face||front),hup=unit(cross(axis,f),up),hs=unit(cross(f,hup),side)
   const pos=(x,y,z)=>at(at(at(head,f,x),hup,y),hs,z)
   sweep(head,hup,f,[[-10.8,.4,.4,3],[-10,4,4,3.9],[-7,7.2,6.3,1.9],[-3,8.9,8.2,.3],[2,9.1,8.25],[6,8.8,7.8,-.3],[9,6,6,-.7],[10,.1,.1]],'skin',18)
   ell(pos(-1,5.3,0),10.2,7.4,8.9,hup,f,'hair',18)
   ell(pos(-6.8,.4,0),3.5,7.1,7.1,hup,f,'hair',14)
   ell(pos(8.9,-2,0),1.9,2,1.35,hup,f,'palm',10)
   for(const i of [-1,1]){
    ell(pos(-.5,-.9,i*8.05),1.5,2.5,1,hup,f,'palm',10)
    rod(pos(8.9,1,i*1.5),pos(7.7,1.4,i*4.8),.54,'hair')
    ell(pos(8.58,-.2,i*3),.45,.35,.67,hup,f,'hair',8)
   }
   rod(pos(8.85,-5.3,-1.9),pos(8.85,-5.3,1.9),.3,'hair')
   for(let j=0;j<2;j++){
    const sign=j*2-1
    const a=limb(p,sign,false),[k,b,toe]=p.legs[j]
    const thigh=unit(sub(k,a)),shin=unit(sub(b,k))
    const quadDir=perp(thigh,unit(sub(thigh,shin),front))
    const length=Math.hypot(...sub(a,k))
    sweep(a,thigh,quadDir,[[-8,.01],[-5,8.5,8.3],[2,10.8,9.1],[13,10.5,8.9],[19,10,8],[20.5,10,8,0,'dark'],[21,9.4,7.9,0,'accent'],
      [21.5,8.5,7.4,0,'skin'],[28,8,7,.6,'skin'],[length-4,6,5.8,0,'skin'],[length,5.8,5.5,0,'skin']],'short',16)
    ball(k,5.95,'skin')
    const shinLen=Math.hypot(...sub(b,k))
    sweep(k,shin,perp(shin,quadDir),[[0,5.5],[6,5.8,5.45,-.6],[12,6.5,5.75,-1.3],[20,5.5,4.8,-1.1],[shinLen-9,3.5,3.25],[shinLen-8,3.7,3.7,0,'sole'],[shinLen-6,3.8,3.75,0,'short'],[shinLen,3.9,3.75,0,'sole']],'skin')
    const shoeDir=unit(sub(toe,b)),soleAxis=unit(cross(shoeDir,perp(shoeDir,p.hipAxis||axis)),[0,-1,0])
    const end=Math.hypot(...sub(toe,b))
    sweep(b,shoeDir,soleAxis,[[-5,.1,.1,1],[-4,4.9,4.6,1],[1,5.3,5,.35],[6,4.6,5.25,-.5],[end-2,3.25,5.2,-.9],[end+1,2.5,4.2,-.9],[end+3,.06,.06,-.8]],'shoe')
    const heel=at(at(b,shoeDir,-3.4),soleAxis,5.45),tip=at(toe,soleAxis,1.7)
    const sole=unit(sub(tip,heel))
    sweep(heel,sole,soleAxis,[[-2,.1,.1],[-1,1.35,4.3],[6,1.4,5.4],[18,1.3,5.3],[21,1.1,4],[22,.01,.01]],'sole')
    const sw=perp(shoeDir,p.hipAxis||axis)
    for(const k of [-1,1])rod(at(at(b,shoeDir,2),sw,5*k),at(at(at(b,shoeDir,10),sw,4.7*k),soleAxis,1.75),.81,'accent')
    const start=limb(p,sign,true),[e,h,finger]=p.arms[j]
    const upper=unit(sub(e,start)),fore=unit(sub(h,e)),u=Math.hypot(...sub(e,start)),v=Math.hypot(...sub(h,e))
    const bicep=perp(upper,fore)
    ball(start,7.35,'skin')
    sweep(start,upper,bicep,[[0,7],[6,7.6,7.05],[10,6,5.7],[15,6.45,5.75,.35],[u-4,4.9,4.65,.3],[u,4.7]],'skin')
    ball(e,4.8,'skin')
    sweep(e,fore,bicep,[[0,4.6],[5,5.45,5.15],[10,4.95],[v-8,3.4],[v-7,3.85,3.85,0,'short'],[v-4,3.8,3.8,0,'short'],[v-3,3.7,3.7,0,'accent'],[v,3.28]],'skin')
    if(finger){
     const vec=unit(sub(finger,h)),hand=perp(vec,side)
     sweep(h,vec,cross(vec,hand),[[-2,1,2],[1,3.3,3.9],[5,2.55,4.3],[Math.hypot(...sub(finger,h)),1.25,3],[Math.hypot(...sub(finger,h))+1,.01,.01]],'palm',10)
     ball(at(at(h,vec,3),hand,-sign*3.3),1.65,'skin')
    }else{
     ell(at(h,fore,1.1),4.1,5,4.25,fore,bicep,'palm')
     ball(at(at(h,fore,1),bicep,3.3),1.75,'skin')
    }
   }
  }
  let previous
  function grid(){
   back.clearRect(0,0,w,h)
   const map=(x,z)=>[cam.cx+(cam.right[0]*x+cam.right[2]*z)*cam.k,cam.cy-(cam.up[0]*x+cam.up[2]*z)*cam.k]
   const fade=back.createLinearGradient(0,0,0,h)
   fade.addColorStop(0,'rgba(186,207,202,0)');fade.addColorStop(.42,'rgba(186,207,202,0)');fade.addColorStop(.95,'rgba(186,207,202,.13)')
   back.lineWidth=.75;back.strokeStyle=fade
   back.beginPath()
   for(let i=-600;i<=600;i+=25){
    back.moveTo(...map(i,-600));back.lineTo(...map(i,600))
    back.moveTo(...map(-600,i));back.lineTo(...map(600,i))
   }
   back.stroke()
  }
  function shade(p){
   ctx.clearRect(0,0,w,h)
   function soft(point,size,opacity){
    const x=cam.cx+dot(point,cam.right)*cam.k,y=cam.cy+(cam.up[1]*point[1]-dot(point,cam.up))*cam.k
    ctx.save();ctx.translate(x,y);ctx.scale(size*cam.k,size*cam.k*max(.12,Math.abs(cam.up[2])+Math.abs(cam.up[0]))*.76)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(0,0,0,'+opacity+')');g.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   soft(p.hip,55,.48);soft(p.sh,42,.32)
   for(const x of [...p.arms,...p.legs])for(const a of x)if(a&&a[1]<35)soft(a,16+a[1]*.25,.38*(1-a[1]/36))
  }
  const buffer=document.createElement('canvas'),raster=buffer.getContext('2d')
  function draw(p,view,joints=false){
   cam=view
   if(w!==canvas.width||h!==canvas.height){
    buffer.width=ground.width=w=canvas.width;buffer.height=ground.height=h=canvas.height
    img=raster.createImageData(w,h);depth=new Float32Array(w*h)
    previous=null
   }
   if(previous!==cam){grid();previous=cam}
   shade(p)
   img.data.fill(0);depth.fill(-Infinity)
   model(p)
   raster.putImageData(img,0,0)
   ctx.drawImage(buffer,0,0)
   if(joints){
    const project=a=>[cam.cx+cam.k*dot(a,cam.right),cam.cy-cam.k*dot(a,cam.up)]
    const r=Math.max(4,Math.min(w,h)/95)
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
    for(const side of [-1,1]){
     const i=(side+1)/2,sh=limb(p,side,true),hp=limb(p,side,false)
     const pts=[p.arms[i][1],p.arms[i][0],sh,hp,...p.legs[i].slice(0,2)].map(project)
     ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(a=>ctx.lineTo(...a))
     ctx.lineWidth=r*.91;ctx.strokeStyle='#101815af';ctx.stroke()
     ctx.lineWidth=r*.45;ctx.strokeStyle=side===1?'#efff8b':'#7eeaff';ctx.stroke()
     ctx.fillStyle=ctx.strokeStyle;ctx.strokeStyle='#101815'
     for(const a of pts){ctx.beginPath();ctx.arc(...a,r,0,2*PI);ctx.fill();ctx.stroke()}
    }
    ctx.restore()
   }
  }
  return {draw}
 }
 return {camera,envelope,studio,limb}
})()
