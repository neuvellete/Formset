'use strict'

// Historical weight formulas use the number of inches above five feet.
// Calculations stay in kg and cm until the last display step.
function heightComparison(age,cm,formula){
 if(!Number.isInteger(age)||age<18||age>99)return {error:'Adult formulas do not account for growth.'}
 if(!Number.isFinite(cm)||cm<99.8||cm>250.2)return {error:'Check your height and units. Enter a height between 100 and 250 cm.'}
 const range=age>=20?[18.5*(cm/100)**2,25*(cm/100)**2]:null
 if(cm<152.4)return {rows:[],range}
 if(!['male','female'].includes(formula))return {error:'Choose the male or female formula to compare estimates.'}
 const inches=cm/2.54-60
 const rows=[
  ['Robinson',1983,52,1.9,49,1.7],
  ['Miller',1983,56.2,1.41,53.1,1.36],
  ['Devine',1974,50,2.3,45.5,2.3],
  ['Hamwi',1964,48,2.7,45.5,2.2]
 ].map(([name,year,m,b,f,c])=>({name,year,kg:formula==='male'?m+b*inches:f+c*inches}))
 return {rows,range}
}
function openHeight(){
 const p=state.profile
 if(!p)return
 if(!(p.age>=18)){
  openDialog('Height & growth','<p>At age '+esc(p.age)+', height alone can’t tell you what you should weigh. During adolescence, your growth pattern, age and stage of development all matter.</p>'+
   '<p>For help understanding your growth, ask a health professional to review your growth chart with you. Focus on regular meals, rest and getting stronger at your own pace.</p>')
  return
 }
 const pick=p.gender==='man'?'male':p.gender==='woman'?'female':''
 const field=(name,title,step)=>'<label>'+title+'<input type="number" min="0" step="'+step+'" inputmode="'+(step===1?'numeric':'decimal')+'" name="'+name+'" autocomplete="off"></label>'
 openDialog('Height & weight',
  '<form id="heightForm" novalidate autocomplete="off">'+
  '<p class="heightAge">'+icon('user-round')+'Age '+esc(p.age)+' · Your profile stays unchanged.</p>'+
  '<div class="heightRow"><label>Formula<select name="formula">'+selectOptions({'':'Choose…',male:'Male',female:'Female'},pick)+'</select></label>'+
  '<label>Units<select name="unit"><option value="metric">cm / kg</option><option value="imperial">ft, in / lb</option></select></label></div>'+
  '<div id="heightMetric">'+field('cm','Height (cm)','any')+'</div>'+
  '<div id="heightImperial" class="heightRow" hidden>'+field('ft','Feet',1)+field('inches','Inches','any')+'</div>'+
  '<div class="heightActions"><button type="submit" class="action">Calculate'+icon('arrow-right')+'</button><button type="button" id="heightClear" class="link">Clear</button></div>'+
  '<div id="heightResults" role="status" aria-live="polite" tabindex="-1"></div>'+
  '<p class="heightDisclaimer">“Ideal weight” formulas are historical estimates. They can’t tell you what you should weigh or account for muscle mass, pregnancy or medical needs.</p></form>')
 const form=$('#heightForm'),f=form.elements,out=$('#heightResults')
 let imperial=false,cm=p.cm
 function fill(){
  const valid=Number.isFinite(cm)
  f.cm.value=valid?+cm.toFixed(3):''
  const total=valid?Math.round(cm/2.54*1000):0
  f.ft.value=valid?Math.floor(total/12000):''
  f.inches.value=valid?(total%12000)/1000:''
  $('#heightImperial').hidden=f.ft.disabled=f.inches.disabled=!imperial
  $('#heightMetric').hidden=f.cm.disabled=imperial
 }
 function read(){
  if(!imperial)return f.cm.valueAsNumber
  const ft=f.ft.valueAsNumber,inches=f.inches.valueAsNumber
  return Number.isInteger(ft)&&ft>=0&&inches>=0&&inches<12?(ft*12+inches)*2.54:NaN
 }
 function show(){
  const result=heightComparison(p.age,cm,f.formula.value)
  if(result.error){
   out.textContent=imperial&&!Number.isFinite(cm)?'Use whole feet and fewer than 12 inches. Enter 0 for no extra inches.':result.error
   return
  }
  const value=kg=>(kg*(imperial?1/0.45359237:1)).toFixed(1)
  const unit=imperial?'lb':'kg'
  const table=result.rows.length?
   '<table aria-label="Historical weight formulas"><thead><tr><th scope="col">Formula</th><th scope="col">Estimate</th></tr></thead><tbody>'+
   result.rows.map(r=>'<tr><th scope="row">'+r.name+' <small>'+r.year+'</small></th><td>'+value(r.kg)+' '+unit+'</td></tr>').join('')+
   '</tbody></table>':'<p>These four formulas start at 5 ft (152.4 cm). They don’t apply below that height.</p>'
  const range=result.range?'<div class="heightRange"><span>Adult BMI range</span><strong>'+value(result.range[0])+'–'+value(result.range[1])+' '+unit+'</strong></div>'+
   '<p>Approximate weight boundaries for a BMI of 18.5 to below 25. BMI is a screening measure.</p>':
   '<p>Through age 19, BMI is interpreted using age and sex on a growth chart. Ask a health professional about your growth.</p>'
  out.innerHTML=table+range
 }
 fill()
 if(pick||cm<152.4)show()
 for(const input of [f.cm,f.ft,f.inches])input.oninput=()=>{cm=read();out.replaceChildren()}
 f.formula.onchange=()=>{out.replaceChildren();if(f.formula.value&&Number.isFinite(cm))show()}
 f.unit.onchange=()=>{
  imperial=f.unit.value==='imperial'
  fill()
  if(Number.isFinite(cm)&&(f.formula.value||cm<152.4))show()
  else out.replaceChildren()
 }
 $('#heightClear').onclick=()=>{
  cm=NaN;fill();out.replaceChildren();(imperial?f.ft:f.cm).focus()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  show()
  out.focus({preventScroll:true});out.scrollIntoView({block:'nearest'})
 }
}
