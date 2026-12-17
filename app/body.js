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
function bodyFatRoute(){
 return state.profile?.age>=18?'<button class="route tapeRoute" data-a="bodyFat">'+icon('ruler')+'Estimate body fat'+icon('arrow-right')+'</button>':''
}
function openBodyFat(){
 const p=state.profile
 if(!(p?.age>=18))return
 const field=(name,label,hint)=>'<label class="tapeField" id="field-'+name+'"><span><strong>'+label+'</strong><small>'+hint+'</small></span><span class="tapeEntry"><input name="'+name+'" type="number" step="any" inputmode="decimal" min="0" placeholder="0" autocomplete="off"><span class="tapeUnit">cm</span></span></label>'
 openDialog('Body fat estimate',
 '<form id="tape" autocomplete="off" novalidate><p>Use a soft tape and your profile height of <b>'+esc(p.cm)+' cm</b>. This adult estimate can be off by several percentage points. Skip during pregnancy.</p>'+
 '<div class="tapeHead"><label>Formula<select name="formula">'+selectOptions({'':'Choose…',male:'Male',female:'Female'},({man:'male',woman:'female'})[p.gender]||'')+'</select></label>'+
 '<label>Units<select name="measure"><option value="cm">cm</option><option value="in">inches</option></select></label></div>'+
 '<div id="tapeDetails"><p>Stand relaxed. Keep the tape snug without pressing into your skin. Measure around your torso after a normal breath out.</p>'+
 field('neck','Neck','Just below the voice box.')+
 field('waist','Abdomen','Level with your belly button.')+
 field('hip','Hips','Around the widest part of your buttocks.')+
 '<button class="action" type="submit">Calculate estimate'+icon('arrow-right')+'</button></div>'+
 '<div id="tapeResult" role="status" aria-live="polite" tabindex="-1"></div>'+
 '<p class="tapeNote">Traditional U.S. Navy tape method. For general fitness only. Closing this window clears the tape values and result.</p></form>')
 const form=$('#tape'),f=form.elements,result=$('#tapeResult')
 let unit='cm'
 function update(){
  const female=f.formula.value==='female'
  $('#tapeDetails').hidden=!f.formula.value
  $('#field-hip').hidden=f.hip.disabled=!female
  $('#field-waist strong').textContent=female?'Waist':'Abdomen'
  $('#field-waist small').textContent=female?'At your natural waist, usually the narrowest point.':'Level with your belly button.'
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
  const v=tapeEstimate({formula:f.formula.value,unit,heightCm:p.cm,neck:f.neck.valueAsNumber,waist:f.waist.valueAsNumber,hip:f.hip.valueAsNumber})
  if(v.error)result.textContent=v.error
  else result.innerHTML='<b>≈ '+v.percent+'%</b><span>Estimated body fat</span>'
  result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'})
 }
}
