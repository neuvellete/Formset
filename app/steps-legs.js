// Cue times are fractions of one complete loop in rig-legs or rig-curls.
// Switch-side directions and dismounts have no corresponding still.
;(window.referenceSteps??=[]).push(function lowerBodySteps(d){
 if(!d.id?.startsWith('ref_')||!d.steps)return null
 const n=d.code
 let times
 if(d.family==='legs'){
  // Loaded deadlifts start with the bar down. Establish the braced
  // starting position and grip together before the ascent.
  if([583,808,114,422,834].includes(n))times=[0,.075,.5]
  // The first quarter plants the moving foot, then both knees flex.
  else if([55,67,96,186,231,259,440].includes(n))times=[.254,.5,.81,null]
  // The lead foot stays planted throughout the step-up loop.
  else if([66,250,797].includes(n))times=[0,.215,.5,null]
  else if([39,63,116,244,327,328,381,512,690,687,724,777,819].includes(n))times=[0,.5,.96,null]
  else if([38,58,64,102,137,139,248,249,288,298,302,305,310,329,748,455,456,479,480,481,550,627,828,829,710,721,722,720,35,751,763,37,761,136,875].includes(n))times=[0,.5,.96]
 }else if(d.family==='press'){
  // In the Zottman curl the grip turns after the upward arc.
  if(n===886)times=[0,.495,.994]
  else if([182,516,562,762,784].includes(n))times=[0,.5,.96,null]
  else if([561,124,593,464,465,467,638,843].includes(n))times=[0,.5,.96]
 }else if(d.family==='core'){
  if([333,600].includes(n))times=[0,.5,.96]
  // Each split jump lasts half a loop. Freeze the first exchange.
  else if(n===740)times=[.105,.25,.395]
  else if([284,285].includes(n))times=[.21,.5,.79]
  else if(n===474)times=[0,.375,.825]
  else if(n===34)times=[0,.25,null]
 }else if(d.family==='flex'){
  if([792,769,774,294,772].includes(n))times=[0,.5,.98,null]
  else if(n===577)times=[0,.44,.97]
  else if(n===396)times=[0,.25,.625]
 }
 return times?.length===d.steps.length?times:null
})
