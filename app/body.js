'use strict'
// Traditional U.S. Navy circumference equations. Keep all units explicit.
// Formula selection is independent of the optional profile gender.
function tapeEstimate({formula,unit,heightCm,neck,waist,hip}){
 const female=formula==='female',factor=unit==='cm'?1:2.54
 if(!['male','female'].includes(formula))return {error:'Choose the male or female formula.'}
 if(!['cm','in'].includes(unit)||!Number.isFinite(heightCm)||heightCm<99||heightCm>251)
  return {error:'Check your height in Profile and the selected units.'}
 const values=female?[neck,waist,hip]:[neck,waist]
 if(!values.every(v=>Number.isFinite(v)&&v>0))return {error:'Enter each measurement as a positive number.'}
 const [n,w,h]=values.map(v=>v*factor)
 if(n<20||n>80||w<35||w>260||w<=n||(female&&(h<45||h>280)))
  return {error:'Check your tape measurements and units. These values are outside the calculator’s range.'}
 const inches=heightCm/2.54
 const percent=female?
  163.205*Math.log10((w+h-n)/2.54)-97.684*Math.log10(inches)-78.387:
  86.010*Math.log10((w-n)/2.54)-70.041*Math.log10(inches)+36.76
 if(!Number.isFinite(percent)||percent<2||percent>70)
  return {error:'This estimate is out of range. Check the tape positions and units.'}
 return {percent:Math.round(percent)}
}
// Woolcott & Bergman (2019). For ages 13–19, only waist and height
// enter this equation. Do not substitute the adult tape locations.
function teenTapeEstimate({age,heightCm,formula,unit,waist}){
 if(!Number.isInteger(age)||age<13||age>19)return {error:'Check your profile age.'}
 if(!['male','female'].includes(formula))return {error:'Choose the male or female reference.'}
 if(!['cm','in'].includes(unit)||!Number.isFinite(heightCm)||heightCm<99||heightCm>251)
  return {error:'Check your height and units.'}
 const cm=waist*(unit==='in'?2.54:1)
 if(!Number.isFinite(waist)||cm<35||cm>220)return {error:'Check your waist measurement and the selected units.'}
 const ratio=heightCm/cm
 if(ratio>=3||ratio<0.85)return {error:'This method cannot give a reliable estimate for these measurements. Check the units and tape position.'}
 const female=formula==='female'
 const percent=age<15?74-22*ratio+(female?5:0):64-20*ratio+(female?12:0)
 return {percent:Math.round(percent)}
}
function bodyFatRoute(){
 return state.profile?.age>=13?'<button class="route tapeRoute" data-a="bodyFat">'+icon('ruler')+'Estimate body fat'+icon('arrow-right')+'</button>':''
}
function openBodyFat(){
 const p=state.profile
 if(!(p?.age>=13))return
 const teen=p.age<20
 const method=teen?(p.age<15?'RFMp · Ages 13–14':'RFM · Ages 15–19'):'U.S. Navy tape method · Ages 20+'
 const intro=teen?'Bodies change during growth. This rough estimate can be off by several percentage points. Do not use it to set a weight or food goal.':'This rough estimate can be off by several percentage points. Skip during pregnancy.'
 const field=(name,label,hint)=>'<label class="tapeField" id="field-'+name+'"><span><strong>'+label+'</strong><small>'+hint+'</small></span><span class="tapeEntry"><input name="'+name+'" type="number" step="any" inputmode="decimal" min="0" placeholder="0" autocomplete="off"><span class="tapeUnit">cm</span></span></label>'
 openDialog('Body fat estimate',
 '<form id="tape" autocomplete="off" novalidate><p><b>'+method+'</b><br>Profile height <b>'+esc(p.cm)+' cm</b>. '+intro+'</p>'+
 '<div class="tapeHead"><label>Reference<select name="formula">'+selectOptions({'':'Choose…',male:'Male',female:'Female'},({man:'male',woman:'female'})[p.gender]||'')+'</select></label>'+
 '<label>Units<select name="measure"><option value="cm">cm</option><option value="in">inches</option></select></label></div>'+
 '<div id="tapeDetails"><p>Stand relaxed. Keep a soft tape level and snug without pressing into your skin. Measure after a normal breath out.</p>'+
 field('neck','Neck','Just below the voice box.')+
 field('waist','Abdomen','Level with your belly button.')+
 field('hip','Hips','Around the widest part of your buttocks.')+
 '<button class="action" type="submit">Calculate estimate'+icon('arrow-right')+'</button></div>'+
 '<div id="tapeResult" role="status" aria-live="polite" tabindex="-1"></div>'+
 '<p class="tapeNote">'+(teen?'Ask a health professional about growth or health concerns. Skip during pregnancy.':'For general fitness only.')+' Closing this window clears the tape values and result.</p></form>')
 const form=$('#tape'),f=form.elements,result=$('#tapeResult')
 let unit='cm'
 function update(){
  const female=f.formula.value==='female'
  $('#tapeDetails').hidden=!f.formula.value
  $('#field-neck').hidden=f.neck.disabled=teen
  $('#field-hip').hidden=f.hip.disabled=teen||!female
  $('#field-waist strong').textContent=teen||female?'Waist':'Abdomen'
  $('#field-waist small').textContent=teen?'Around your bare waist at the top of your right hip bone.':female?'At your natural waist, usually the narrowest point.':'Level with your belly button.'
  if(f.measure.value!==unit){
   unit=f.measure.value
   for(const input of [f.neck,f.waist,f.hip]){
    if(Number.isFinite(input.valueAsNumber))input.value=+(input.valueAsNumber*(unit==='cm'?2.54:1/2.54)).toFixed(2)
   }
   form.querySelectorAll('.tapeUnit').forEach(el=>el.textContent=unit)
  }
 }
 update()
 form.oninput=()=>{result.replaceChildren()}
 f.formula.onchange=()=>{f.waist.value=f.hip.value='';update()}
 f.measure.onchange=update
 form.onsubmit=e=>{
  e.preventDefault()
  const values={formula:f.formula.value,unit,heightCm:p.cm,waist:f.waist.valueAsNumber}
  const v=teen?teenTapeEstimate({...values,age:p.age}):tapeEstimate({...values,neck:f.neck.valueAsNumber,hip:f.hip.valueAsNumber})
  if(v.error)result.textContent=v.error
  else result.innerHTML='<b>≈ '+v.percent+'%</b><span>Estimated body fat</span>'
  result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'})
 }
}
