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
 skin:'#ce865b',palm:'#d9966a',hair:'#2b2123',shirt:'#b1eb39',trim:'#466d19',short:'#343f52',sole:'#d9e7e3',shoe:'#8298a8',white:'#f6fcff'}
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
   // Compress contact surfaces of shoes, hands and clothing at floor level.
   const point=p[1]<0?[p[0],0,p[2]]:p
   const i=count
   const nx=dot(n,right),ny=dot(n,up),nz=dot(n,near)
   const key=max(0,-.52*nx+.69*ny+.51*nz)
   const fill=max(0,.75*nx+.12*ny+.58*nz)
   V[i]=cx+dot(point,right)*k
   V[i+1]=cy-dot(point,up)*k
   V[i+2]=dot(point,near)
   V[i+3]=.49+.105*ny+.58*key+.17*fill-.13*max(0,1-point[1]/8)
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
   // The pelvis turns with the leg sockets. The athlete's jersey follows
   // that rotation through the waist and the rib cage to the shoulders.
   const seated=p.hipAxis||axis
   const hipFront=unit(cross(up,seated),front)
   sweep(hip,up,hipFront,[[-10,.2,.2],[-8,7,11,-2],[-5,10.7,14.3,-1.6],[0,11.4,15,-1],[5,10.4,14.6],[8,10.3,14.1,0,'#243043'],
    [10,10.15,13.9,0,'#202b39'],[11,10.2,14,0,'#364456'],[11.4,9.85,13.75,0,'#263248'],[11.5,.1,.1]],'short',24)
   const arch=y=>p.arch&&y>0&&y<l?-p.arch*sin(PI*y/l):0
   const section=(x,y,z)=>at(at(at(hip,up,y),front,x+arch(y)),side,z)
   // A tailored mesh. Each ring shapes the two pectorals, lower ribs,
   // shoulder blades and spine, with narrower panels under each arm.
   const rows=[[8.2,10.45,14.35,0],[9.1,10.57,14.42,0],[10,10.44,14.38,.07],
    [11.2,10.2,14.28,.15],[13.2,10.47,14.36,.1],[14.5,10.15,14,.05],
    [16.8,10.3,13.7,.1],[18,9.98,13.58,.04],[20.2,9.9,13.6,.05],
    [.44*l,10,13.95,.07],[.5*l,10.4,14.55,.16],[.55*l,10.75,15.45,.12],
    [.61*l,11.13,16.6,0],[.67*l,11.37,17.65,0],[.705*l,11.52,18.18,.2],
    [.73*l,11.62,18.45,.24],[.765*l,11.73,18.6,.35],[.81*l,11.69,18.52,.36],
    [.86*l,11.42,18.25,.12],[.91*l,10.83,17.88,0],[.956*l,10.1,17.72,-.1],
    [.99*l,9.14,17.65,-.42],[l+1.8,8.12,17.31,-.52],[l+3.85,6.4,14.3,-.63],
    [l+5.2,5.5,10.4,-.55],[l+5.95,4.5,6.7,-.5],[l+6.1,.5,.5,0]]
   const n=36,mesh=[],smooth=x=>max(0,1-x*x)**2
   for(const [y,thick,width,x] of rows){
    const tangent=unit(lerp(hipFront,front,min(1,y/l))),widthAxis=cross(tangent,up)
    const center=at(at(hip,up,y),front,arch(y))
    const k=y/l,pec=smooth((k-.812)/.127),blade=smooth((k-.803)/.238)
    mesh.push(circle(n).map(([c,s])=>{
     const a=abs(s),depth=c*thick+x
     const shape=c>0?pec*(1.6*smooth((a-.39)/.48)-.46*smooth(a/.13))+
       .38*smooth((k-.56)/.19)*smooth((a-.25)/.28):blade*(1.12*smooth(a/.18)-1.25*smooth((a-.46)/.42))
     return at(at(center,tangent,depth+shape),widthAxis,s*width)
    }))
   }
   count=0
   for(let i=0;i<mesh.length;i++){
    const row=mesh[i],a=mesh[max(i-1,0)],b=mesh[min(i+1,mesh.length-1)]
    for(let j=0;j<n;j++){
     const tangent=sub(row[(j+1)%n],row[(j+n-1)%n])
     vertex(row[j],unit(cross(sub(b[j],a[j]),tangent),front))
    }
    if(!i)continue
    for(let j=0;j<n;j++){
     const m=j*5,k=((j+1)%n)*5,base=i*n*5,prev=base-n*5
     const angle=min(abs(j+.5-9),abs(j+.5-27))
     const panel=angle<1.7
     const band=i===1||i===4
     const color=i>24?'#2d4428':panel?'#263932':band?'#86b53a':angle<3?'#91c52a':'shirt'
     quad(prev+m,prev+k,base+k,base+m,rgb(color))
    }
   }
   // Close fitting neck band and a two-stripe chest mark.
   sweep(section(-.25,l+3.3,0),up,front,[[0,7.1,8.4],[1,7.5,8.75],[2.8,6.55,7.33],[3.36,6.3,6.98],[3.5,.5,.5]],'#253731',22)
   const badge=(x,y,z)=>section(x,l*y,z)
   rod(badge(13.52,.836,4.2),badge(12.57,.836,8.9),.66,'#24372e')
   rod(badge(13.63,.8,4.1),badge(13.62,.8,6.8),.63,'#24372e')
   // The neck follows the skeleton. Facial features move with the gaze, even
   // when the chest and the head rotate in different directions.
   {
    const face=unit(p.face||front),vertical=unit(cross(axis,face),up),across=unit(cross(face,vertical),side)
    function transform(a,v=[0,0,0],offset){
     for(let i=0;i<3;i++)v[i]=a[0]*face[i]+a[1]*vertical[i]+a[2]*across[i]+(offset?offset[i]:0)
     return v
    }
    const local=a=>transform(a,[0,0,0],head)
    const neck=sub(local([-1,-3,0]),sh),len=Math.hypot(...neck)
    sweep(sh,unit(neck,up),front,[[0,6.5,7.5],[.22*len,5.9,6.2],[.54*len,4.55,5.15,-.4],[.86*len,5.35,5.25,-.55],[len,5.1,5.3]],'skin')
    // Cache the stationary mesh in head-local coordinates. Each profile
    // specifies the back of the skull, width, and depths from nose to temple.
    if(!model.portrait){
     const points=[],panels=[]
     function sheet(rows,wrap,paint){
      const n=rows[0].length,index=points.length
      rows.forEach((row,i)=>row.forEach((v,j)=>{
       const r=(j+1)%n,k=index+i*n+j,m=index+i*n+r
       const dy=sub(rows[min(i+1,rows.length-1)][j],rows[max(i-1,0)][j])
       const dz=sub(row[wrap?r:min(j+1,n-1)],row[wrap?(j+n-1)%n:max(j-1,0)])
       points.push([v,unit(cross(dy,dz))])
       if(i&&(r||wrap))panels.push([k-n,k,m,m-n,rgb(paint(i,j,v))])
      }))
     }
     const profile=[
      // y, nape, half width, face depth at each lateral station
      [-11,6.35,.04, 6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4,6.4],
      [-10.6,2.3,2.8, 7.96,7.96,7.94,7.92,7.9,7.85,7.75,7.55,7.3,7,6.7,6,5.5],
      [-9.3,-1,4.9, 8.91,8.91,8.89,8.85,8.77,8.59,8.27,7.87,7.34,6.73,5.7,4.15,2.6],
      [-8.1,-3,5.78, 8.84,8.84,8.83,8.8,8.72,8.56,8.33,7.94,7.45,6.75,5.54,3.81,1.35],
      [-7.42,-5,6.29, 8.81,8.81,8.82,8.81,8.76,8.53,8.3,7.98,7.42,6.68,5.41,3.56,.64],
      [-6.98,-6,6.48, 9.08,9.1,9.09,9.04,8.96,8.70,8.27,7.98,7.47,6.75,5.41,3.56,.43],
      [-6.46,-7,6.55, 9.21,9.23,9.2,9.1,8.93,8.69,8.33,8.04,7.54,6.78,5.43,3.5,.3],
      [-6.27,-7.4,6.59, 9.1,9.1,9.12,9.08,8.99,8.71,8.47,8.02,7.56,6.8,5.49,3.5,.24],
      [-6.10,-7.6,6.62, 9.29,9.32,9.36,9.24,9.1,8.79,8.42,8.06,7.56,6.81,5.5,3.5,.22],
      [-5.6,-8,6.73, 9.03,9.08,9.07,8.98,8.85,8.74,8.52,8.1,7.67,6.82,5.5,3.57,.19],
      [-4.52,-8.5,6.87, 9.01,9.13,9.18,9.21,9,8.74,8.56,8.21,7.72,6.96,5.62,3.65,.11],
      [-4.1,-8.6,6.99, 9.96,9.83,9.8,9.83,9.55,8.81,8.52,8.24,7.75,7,5.72,3.66,.08],
      [-3.68,-8.8,7.06, 11.05,10.92,10.25,10.16,9.93,8.89,8.5,8.25,7.8,7.06,5.83,3.71,.07],
      [-3.23,-9,7.18, 11.25,11.15,10.71,9.84,9.27,8.89,8.5,8.27,7.9,7.15,5.97,3.87,.05],
      [-2.02,-9.4,7.45, 10.55,10.47,10.13,9.33,8.92,8.75,8.53,8.39,8.04,7.33,6.2,3.87,0],
      [-1.19,-9.55,7.52, 9.99,9.9,9.54,9.03,8.65,8.37,8.3,8.15,7.93,7.16,6.1,3.69,0],
      [-.29,-9.7,7.54, 9.48,9.37,9.08,8.65,8.33,8.1,8.04,7.87,7.64,7,5.9,3.67,0],
      [.43,-9.83,7.59, 9.49,9.41,9.26,9.12,8.89,8.76,8.59,8.31,7.92,7.11,5.96,3.71,0],
      [1.16,-9.97,7.64, 9.59,9.57,9.5,9.38,9.31,9.21,9.01,8.67,8.11,7.29,6,3.74,0],
      [2.4,-10,7.7, 9.24,9.25,9.24,9.2,9.14,9.03,8.83,8.5,8.06,7.36,6.03,3.76,0],
      [4.55,-9.6,7.64, 8.99,8.98,8.95,8.9,8.84,8.71,8.47,8.04,7.55,6.85,5.53,3.64,-.2],
      [7.1,-7.9,6.87, 8.01,8,7.95,7.9,7.75,7.6,7.25,6.95,6.47,5.8,4.69,3.02,-.25],
      [9.4,-6.2,5.65, 5.1,5.1,5.08,5.04,5,4.88,4.68,4.28,3.85,3.26,2.66,1.54,-.41],
      [10.6,-3.5,3, 2,2,1.98,1.95,1.91,1.77,1.5,1.22,.99,.77,.52,.22,-.5],
      [11,-.54,.02,...Array(13).fill(-.5)]
     ]
     const widths=[0,.05,.1,.16,.21,.29,.4,.53,.64,.74,.85,.95,1]
     const skull=profile.map(([y,rear,width,...depths])=>{
      const right=depths.map((x,j)=>{
       // Lift the corners of the lips and gently taper both vermilion borders.
       const w=max(0,min(1,(j-2)/4,(10-j)/4))
       let bend=0
       if(y<=-5.6&&y>=-6.98)bend=(-6.19-y)*w*.35+.14*w
       return [x,y+bend,widths[j]*width]
      })
      for(let i=1;i<=8;i++)right.push([depths[12]+(rear-depths[12])*sin(PI*i/16),y,width*cos(PI*i/16)])
      return [...right,...right.slice(1,-1).reverse().map(([x,y,z])=>[x,y,-z])]
     })
     sheet(skull,true,(i,j,[x,y,z])=>{
      const k=min(j,39-j)
      if(i===7&&k<6)return '#66352d'
      if(i===8&&k<5||i===9&&k<4)return '#aa5849'
      if(i===6&&k<5)return '#be7157'
      if(i===11&&k===2)return '#743b2a'
      if(i===16&&k>3&&k<8)return '#be7952'
      return 'skin'
     })
     // A close taper with a slightly swept, textured crown.
     const hair=[]
     const edge=[5.95,6.02,6.11,6.13,6.18,6.18,6.13,5.97,5.69,4.82,4.46,2.0,-.34,-.81,-2.61,-3.67,-4.17,-4.44,-4.6,-4.69,-4.71]
     for(let i=0;i<=12;i++){
      const u=max(0,(i-1)/11)
      hair.push(skull[0].map((_,j)=>{
       const k=min(j,40-j),a=PI*k/20
       const start=edge[k]+.12*sin(j*.8)
       const h=start+(11-start)*(1-(1-u)**1.42)
       const r=max(1,profile.findIndex(line=>line[0]>=h))
       const [x,y,z]=lerp(skull[r-1][j],skull[r][j],(h-profile[r-1][0])/(profile[r][0]-profile[r-1][0]))
       const q=sin(u*PI),tuft=.5*sin(1.82*j+u*4)+.35*cos(j*2.97-u*2)
       const fade=i ? .26+.43*u+.42*q+.23*q*tuft : -.48
       const rise=1.35*u+q*(max(0,cos(a))+.34*tuft)
       return [x+fade*x*.14+.59*u+.34*q,y+rise,z+fade*z*.13-.39*u]
      }))
     }
     sheet(hair,true,(i,j,[x,y])=>i<3?'#42302c':i<11&&j%3===1?'#332628':'hair')
     for(const sign of [-1,1]){
      const strip=(rows,color)=>sheet(rows.map(row=>row.map(([x,y,z])=>[x,y,sign*z]).sort((a,b)=>a[2]-b[2])),false,()=>color)
      const brow=[[9.57,1.07,1.17],[9.36,1.2,2.39],[9.05,1.4,3.56],[8.45,1.49,4.57],[7.61,1.16,5.48]]
      strip([brow,brow.map(([x,y,z],i)=>[x-.03,y+[.52,.62,.55,.45,.05][i],z])],'hair')
      const lid=[[8.5,-.29,1.72],[8.57,-.50,2.59],[8.51,-.55,3.14],[8.35,-.47,3.81],[7.87,-.16,4.6]]
      const top=lid.map(([x,y,z],i)=>[x,y+[0,.62,.73,.56,0][i],z])
      strip([lid.map(([x,y,z])=>[x-.33,y-.33,z]),lid],'skin')
      strip([lid,top],'#dfbb9a')
      strip([top.map(([x,y,z])=>[x+.04,y+.17,z]),top.map(([x,y,z])=>[x-.25,y+.51,z])],'skin')
      strip([top,top.map(([x,y,z])=>[x+.04,y+.17,z])],'#55312a')
      strip([[[8.59,-.4,2.66],[8.55,-.55,3.14],[8.44,-.39,3.62]],[[8.6,.19,2.66],[8.56,.24,3.14],[8.46,.15,3.62]]],'#271b19')
     }
     model.portrait={points,panels}
    }
    count=0
    const world=[0,0,0],normal=[0,0,0]
    for(const [pt,n] of model.portrait.points)vertex(transform(pt,world,head),transform(n,normal))
    for(const [a,b,c,d,ink] of model.portrait.panels)quad(a*5,b*5,c*5,d*5,ink)
    for(const sign of [-1,1]){
     ell(local([-.1,-1.12,sign*7.54]),1.36,2.52,.9,vertical,face,'skin',9)
     ell(local([-.12,-1.19,sign*8.06]),.72,1.53,.45,vertical,face,'#a8593e',8)
    }
   }
   for(let j=0;j<2;j++){
    const sign=j*2-1
    const a=limb(p,sign,false),[k,b,toe]=p.legs[j]
    const thigh=unit(sub(k,a)),shin=unit(sub(b,k)),hips=p.hipAxis||axis
    const shinLen=Math.hypot(...sub(b,k))
    // Blend into a pelvis-relative axis near extension so the thigh does
    // not flip when there is almost no bend at the knee.
    const hinge=cross(shin,thigh)
    const across=unit(plus(mul(hips,.48),hinge),hips)
    const quadDir=unit(cross(across,thigh),perp(thigh,front))
    const shinDir=unit(cross(across,shin),perp(shin,front))
    const outer=mul(cross(thigh,quadDir),sign)
    sweep(a,thigh,quadDir,[[-9,.1],[-6,8.4,7.7,-1],[-1,11.5,9.1,-.65],
     [5,11.55,9.4,-.4],[12,10.9,9.23],[18.6,10.1,8.96,.15],
     [19.2,10.26,9.1,.16,'dark'],[20.1,10.1,9.04,.2,'short'],
     [20.9,10.04,9,.2,'accent'],[21.5,9.95,8.95,.2,'short'],
     [21.6,8.4,7.5,.2,'#18212e']],'short',16)
    // Reflective outer seam down each leg, terminating above the piping.
    const seam=(u,w,h)=>at(at(at(a,thigh,u),outer,w),quadDir,h)
    rod(seam(3,9.28,-1.6),seam(17.6,8.9,1.65),.54,'#69758a')
    rod(seam(12,9.01,2.55),seam(17.6,8.4,3.8),.69,'accent')
    // The patella, quad and calf share one continuous surface. Roll
    // successive rings around the knee to avoid a seam as the leg bends.
    const legRows=[[-20,8.9,7.95,.36],[-16,8.66,7.69,.61],[-12,7.83,7.02,.87],
     [-8,6.38,6.23,.69],[-5.3,5.56,5.43,.3],[-3,5.33,5.32,.15],
     [-1.6,5.5,5.5,.1],[0,5.6,5.51,0],[1.7,5.48,5.26,-.1],[4.6,5,4.89,-.28],
     [7.8,5.62,5.28,-.9],[11,6.26,5.68,-1.55],[14,6.42,5.72,-1.88],
     [17,5.86,5.24,-1.8],[21,4.76,4.32,-1.4],[26,3.74,3.4,-.82],
     [shinLen-9,3.14,3.05,-.54]]
    const legN=16,legMesh=[],legColor=rgb('skin')
    for(const [y,depth,width,shift] of legRows){
     const turn=max(0,min(1,.5+y/8))
     const fwd=unit(lerp(quadDir,shinDir,turn),quadDir)
     const down=unit(lerp(thigh,shin,turn),thigh)
     const lateral=unit(cross(fwd,down))
     const middle=at(k,y<=0?thigh:shin,y)
     const patella=max(0,1-y*y/16),teardrop=max(0,1-((y+8)/5)**2)
     legMesh.push(circle(legN).map(([c,s])=>{
      const sculpt=patella*.52*max(0,c)**5+teardrop*.52*max(0,c+s*sign)**2
      return at(at(middle,fwd,shift+c*depth+sculpt),lateral,s*width)
     }))
    }
    count=0
    for(let i=0;i<legMesh.length;i++){
     const row=legMesh[i],prev=legMesh[max(0,i-1)],next=legMesh[min(i+1,legMesh.length-1)]
     for(let t=0;t<legN;t++){
      const tangent=sub(row[(t+1)%legN],row[(t+legN-1)%legN])
      vertex(row[t],unit(cross(sub(next[t],prev[t]),tangent),quadDir))
     }
     if(i===0)continue
     for(let t=0;t<legN;t++){
      const u=t*5,v=((t+1)%legN)*5,base=i*legN*5,last=base-legN*5
      quad(last+u,last+v,base+v,base+u,legColor)
     }
    }
    sweep(k,shin,shinDir,[[shinLen-10.3,3.23,3.02,-.54],
     [shinLen-10,3.65,3.46,-.55,'sole'],[shinLen-8.6,3.68,3.51,-.5,'white'],
     [shinLen-7.5,3.62,3.47,-.5,'short'],[shinLen-6.7,3.65,3.49,-.47,'accent'],
     [shinLen-3.6,3.47,3.23,-.24,'white'],[shinLen,3.78,3.51,0,'sole'],
     [shinLen+1,.1,.1,0,'sole']],'skin',14)
    // The ankle-to-toe vector slopes by 4 units over a 16-unit foot.
    // Remove this anatomical slope to keep planted shoes flat on the floor.
    const shoeDir=unit(sub(toe,b)),sw=perp(shoeDir,hips)
    const sole=unit(plus(shoeDir,mul(cross(sw,shoeDir),.25)))
    const instep=cross(sw,sole)
    const shoe=(x,y,z=0)=>at(at(at(b,sole,x),instep,y),sw,z)
    sweep(b,sole,instep,[[-5.5,.05,.06,-2],[-5,3.7,3.1,-.79],
     [-3.8,4.95,4.21,-.22,'short'],[-1,5.64,4.75,.18,'shoe'],
     [2,5.45,4.68,.1,'#adbfcc'],[5.1,5.03,4.54,-.37,'#d4e0e5'],
     [8,4.3,4.65,-1.31,'#b8c8d2'],[11.4,3.39,5.16,-2.27,'#c7d7df'],
     [15,2.91,5.07,-2.58,'#d5e2e9'],[17.25,2.46,4,-2.84,'#bacad5'],
     [18.75,1.41,2.4,-3.2,'shoe'],[18.95,.05,.05,-3.37,'shoe']],'shoe',14)
    sweep(b,sole,instep,[[-5.55,.05,.05,-4.2],[-5.1,1.62,3.46,-4.62],
     [-3.1,1.87,4.94,-5.1,'sole'],[1.4,1.81,5.11,-5.17,'white'],
     [6.4,1.44,4.58,-5.32,'sole'],[11,1.47,5.24,-5.51,'white'],
     [14.3,1.39,5.41,-5.54,'white'],[17.12,1.3,4.45,-5.07,'sole'],
     [18.85,1.1,2.95,-4.12,'short'],[19,.03,.03,-3.98,'short']],'sole',14)
    for(const dir of [-1,1]){
     rod(shoe(-3,-1.5,4.25*dir),shoe(4,-2.6,4.41*dir),.82,'short')
     rod(shoe(4,-2.55,4.45*dir),shoe(10,-.87,4.47*dir),.62,'accent')
     rod(shoe(4,4.34,1.75*dir),shoe(6.3,3.82,-1.8*dir),.38,'white')
     rod(shoe(6.6,3.55,1.92*dir),shoe(9.22,2.21,-1.91*dir),.37,'white')
    }
    const start=limb(p,sign,true),[e,h,finger]=p.arms[j]
    const upper=unit(sub(e,start)),fore=unit(sub(h,e)),u=Math.hypot(...sub(e,start)),v=Math.hypot(...sub(h,e))
    // The creases at the front of the elbow follow the bend plane. Bias it
    // slightly in extension so the muscles stay steady as the arm straightens.
    const bend=perp(upper,at(fore,cross(side,upper),.085))
    const flex=(1-dot(upper,fore))*.5
    const crest=6.12+.82*flex
    // A single continuous sweep through the elbow keeps the skin joined at
    // full extension and in deep curls. The muscle peak rises on flexion.
    const acrossArm=unit(cross(bend,upper)),inner=unit(cross(fore,acrossArm))
    const outside=mul(side,sign)
    const profile=[
     [-6.9,.06,.08],[-6,3.6,4.1],[-3.5,6,6.7],[.6,7.25,7.45],
     [4,7.24,7.2,-.12],[7,6.58,6.41,-.42],[10,6.26,5.78,-.37],
     [13,crest,5.69,.26*flex],[16,crest,5.62,.22+.6*flex],
     [19,5.83,5.16,.29],[22,4.72,4.38,-.1],[u-2,4.13,4.27,-.32],
     [u-.5,4.03,4.38,-.48],[u-.2,4.03,4.4,-.51],[u,4.03,4.4,-.5],
     [u+.2,4.04,4.41,-.47],[u+.5,4.06,4.44,-.4],[u+1.9,4.33,4.59,-.1],[u+4.1,5.05,5.04,.29],
     [u+7.8,5.11,4.94,.52],[u+11.2,4.7,4.55,.47],[u+15.8,3.96,3.97,.25],
     [u+v-5,3.03,3.41,.04],[u+v-2,2.85,3.32],[u+v,2.87,3.17],
     [u+v+1.6,2.46,2.63],[u+v+2.75,1.23,1.66],[u+v+3,.08,.14]
    ]
    count=0
    const armRings=circle(14),rowStride=armRings.length*5,tone=rgb('skin')
    for(let station=0;station<profile.length;station++){
     const [d,rx,rz,shift=0]=profile[station],pos=d-u
     const dir=pos<=-.5?upper:pos>=.5?fore:unit(lerp(upper,fore,.5+pos))
     const wide=perp(dir,acrossArm),peak=cross(dir,wide)
     const center=at(at(e,pos<0?upper:fore,pos),peak,shift)
     const prev=profile[max(0,station-1)],next=profile[min(profile.length-1,station+1)]
     const slope=.5*(next[1]+next[2]-prev[1]-prev[2])/(next[0]-prev[0])
     const offset=((next[3]||0)-(prev[3]||0))/(next[0]-prev[0])
     const base=count
     for(const [c,s] of armRings){
      vertex(at(at(center,peak,c*rx),wide,s*rz),unit(at(plus(mul(peak,c),mul(wide,s)),dir,-slope-c*offset)))
     }
     if(station)for(let z=0;z<armRings.length;z++){
      const a=base+5*z,b=base+5*((z+1)%armRings.length)
      quad(a-rowStride,b-rowStride,b,a,tone)
     }
    }
    if(j===1){
     const dial=perp(fore,at(outside,inner,-.25))
     sweep(h,fore,dial,[[-7.5,3.3,3.48],[-7.25,3.94,4.01],[-6.72,3.93,4,0,'accent'],
      [-3.18,3.49,3.83],[-2.9,2.95,3.28]],'short',14)
     const face=at(h,fore,-5.2)
     sweep(face,dial,fore,[[2.55,2.35,2.29],[3.96,2.49,2.48],[4.42,2.22,2.19],
      [4.47,1.92,1.92,0,'#0c1718'],[4.52,.05,.05,0,'#0c1718']],'dark',10)
    }
    // Locate the actual handle axis at each palm. A bar may run along X,
    // across the body, or through a diagonal grip in the free-weight rigs.
    let grip,handle,best=3.4,normal,clearance
    const target=finger||h
    if(finger&&h[1]<7&&finger[1]<5){
     normal=Y;clearance=h[1]
    }
    for(const [type,c,d,r,col] of p.props||[]){
     let dir,center
     if(type==='box'&&finger){
      const wall=r==='wall'&&d[0]<d[2],i=wall?0:1
      const gap=abs(h[i]-c[i])-d[i]/2
      if(gap>1.95&&gap<6&&abs(h[2]-c[2])<d[2]/2&&abs(h[1-i]-c[1-i])<d[1-i]/2+1){
       normal=wall?mul(X,h[0]<c[0]?-1:1):Y;clearance=gap
      }
     }else if(type==='db'||type==='bar'||type==='kb'){
      dir=type==='kb'?perp(unit(d||Y),Z):unit(d||Z)
      center=type==='bar'?at(c,dir,dot(sub(target,c),dir)):c
     }else if(type==='rod'&&r>=1.15&&r<=3&&col!=='cable'){
      dir=unit(sub(d,c))
      center=at(c,dir,min(max(0,dot(sub(target,c),dir)),Math.hypot(...sub(d,c))))
     }
     if(center){
      const gap=Math.hypot(...sub(target,center))
      if(gap<best){handle=dir;grip=center;best=gap}
     }
    }
    // One tapered loft per finger. Each tip flattens onto a support when
    // the wrist is planted, while the thumb fans toward the body's midline.
    const support=!finger&&h[1]<6.8&&fore[1]<-.33
    if((finger||support)&&!grip){
     if(support){normal=Y;clearance=h[1]}
     const tip=finger||add(h,9,-1.5,3*sign)
     const dir=unit(sub(tip,h)),n=normal||perp(dir,at(cross(side,dir),Y,.24))
     const ray=perp(n,dir),across=mul(cross(ray,n),sign)
     const reach=Math.hypot(...sub(tip,h))
     const len=normal?max(11.8,reach+2.6):reach
     const sink=normal?2.04-clearance:0
     const palm=(dist,z,y)=>at(at(at(h,ray,dist),across,z),n,y)
     sweep(h,ray,n,[[-2.84,.1,.1],[-2.4,1.55,2],[-1.48,2.35,3.03],
      [.32,2.86,3.32,sink*.17],[len*.18,2.73,3.78,sink*.59],
      [len*.32,2.23,3.94,sink*.91],[len*.44,2.04,4.05,sink],
      [len*.55,1.69,3.9,sink-.22],[len*.59,.47,3.25,sink-.31]],'palm',12)
     const digit=(a,b,r)=>{
      const delta=sub(b,a),l=Math.hypot(...delta)
      sweep(a,unit(delta),n,[[0,r*.78],[l*.19,r,r,.14],
       [l*.44,r*.93,r*.89,.075],[l*.72,r*.76,r*.78,.06],[l*.925,r*.65],[l,.08]],'palm',7)
     }
     const spread=normal?1.42:1.16
     for(let i=0;i<4;i++){
      const z=(i-1.5)*1.9,r=.94-.044*i
      digit(palm(len*.46,z,sink-.41),palm(len*[.94,1,.946,.814][i],z*spread,sink-1.24),r)
     }
     digit(palm(len*.20,-2.06,sink+.37),palm(len*.61,-6.82,sink-1.04),1.34)
    }else{
     const mid=grip||at(h,fore,1.43)
     const across=handle||perp(fore,side)
     const forward=perp(across,finger?unit(sub(mid,h)):fore)
     const back=unit(cross(across,forward))
     const base=finger?Math.hypot(...sub(mid,h)):2.28
     sweep(mid,forward,back,[[-base-1,2.42,3.26],[-base*.4,3.41,3.87,.28],
      [.9,3.62,4.02,.44],[2.5,2.82,3.68,.8],[3.35,.32,3.4,.85]],'palm',12)
     // Each closed finger curls around the shaft from dorsal knuckle to pad.
     for(let i=0;i<4;i++){
      const knuckle=at(at(mid,across,(i-1.5)*1.88),forward,2.22-.14*i)
      sweep(knuckle,back,forward,[[-3.4,.26,.5,-2.5],[-2.6,1,1,-.65],
       [-1.1,1.26,1.04,.56],[.71,1.3,1.04,.79],[2.42,1.22,.99,.23],[3.17,.42,.8,-.76]],'skin',7)
     }
     const gripSide=dot(across,side)*sign>0?-1:1
     const thumb=at(at(mid,across,gripSide*3.18),back,-2.56)
     const thumbDir=unit(at(forward,across,-.47*gripSide))
     sweep(thumb,thumbDir,back,[[-3.8,.06],[-3.29,1.14],[-2.27,1.72],[.35,1.78,1.55,-.78],
      [2.6,1.21,1.3,-.76],[3.6,.32,.36,-.56]],'palm',9)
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
