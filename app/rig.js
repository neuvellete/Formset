'use strict'
// Units follow the exercise atlas. +X faces forward, +Y is up, +Z is across the shoulders.
window.rigTools=(()=>{
 const ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
 const mix=(a,b,t)=>a+(b-a)*t
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const add=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
 const sub=(a,b)=>a.map((x,i)=>x-b[i])
 const mul=(a,k)=>a.map(x=>x*k)
 const plus=(a,b)=>a.map((x,i)=>x+b[i])
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=(a,fallback=[1,0,0])=>Math.hypot(...a)>1e-6?mul(a,1/Math.hypot(...a)):fallback
 function ik(a,b,l,r,pole){
  const axis=unit(sub(b,a),[0,1,0]),dist=Math.max(.00001,Math.hypot(...sub(b,a)))
  const x=Math.min(l,Math.max(-l,(l*l-r*r+dist*dist)/(2*dist)))
  const normal=unit(sub(pole,mul(axis,dot(pole,axis))),unit(cross(axis,Math.abs(axis[2])<.98?[0,0,1]:[0,1,0])))
  return plus(plus(a,mul(axis,x)),mul(normal,Math.sqrt(Math.max(0,l*l-x*x))))
 }
 const lib={ease,mix,lerp,add,ik,sub,mul,plus,dot,cross,unit}
 return t=>({...lib,s:ease((.5-.5*Math.cos(2*Math.PI*t)-.02)/.96),hold:ease(t/.22)*ease((1-t)/.22)})
})()
