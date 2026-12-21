// Key poses in rig-floor.js. A null final cue reminds the viewer to change
// sides without presenting the same limb as the opposite one.
;(window.referenceSteps??=[]).push(d=>{
 if(!d.id?.startsWith('ref_'))return null
 const n=d.code
 if(d.family==='core'){
  // Alternating drills use both half-cycles. One side peaks at each quarter.
  if([7,10,548,622,625,832].includes(n))return [0,.25,.75]
  if(n===62||n===400)return [0,.25,.5,.75]
  // Show a mid-path grip before the full hip and shoulder turn.
  if([129,534,759,760].includes(n))return [0,.25,.5,null]
  if([183,203,247,485,492,673].includes(n))return [0,.5,.8,null]
  if([0,2,113,126,130,180,188,189,198,205,262,274,286,367,420,653,696,791,831,842,862].includes(n))
   return [0,.5,.8]
 }
 if(d.family==='legs'&&[49,52,543,549].includes(n))return [0,.5,.8]
 if(d.family==='flex'){
  if(n===20)return [0,.19,.73,null]
  // Separate a rolling pass from a sustained stretch. The latter releases
  // only in the last .22 of a loop, with the midpoint still in the hold.
  if([4,22,142,281,313,414,545,579].includes(n))return [0,.5,.77,null]
  if([70,146].includes(n))return [0,.5,.87]
  if([5,151,153,308,330,331,633,645,657,827,849].includes(n))return [0,.5,.91]
  if([1,21,150,154,159,192,314,335,361,395,416,448,472,489,513,523,528,620,637,647,670,677,879].includes(n))
   return [0,.5,.91,null]
 }
 return null
})
