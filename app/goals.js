'use strict'

// Labels also appear in the training plan and profile. Keep the purpose here
// so the goal buttons and their accessible descriptions always agree.
const goalInfo = {
 lean:         ['🔥','Reduce body fat','Build active habits'],
 muscle:       ['💪','Increase muscle size','Practise resistance exercises'],
 strength:     ['🏋️','Improve physical strength'],
 endurance:    ['❤️','Increase stamina'],
 maintain:     ['⚖️','Stay at your current weight','Keep a regular routine'],
 gain:         ['📈','Support healthy weight gain','Build strength gradually'],
 recomp:       ['🔄','Lose fat and build muscle','Combine strength and cardio'],
 mobility:     ['🧘','Improve movement and flexibility'],
 athletic:     ['⚡','Improve speed, agility and power'],
 abs:          ['🎯','Build core strength and definition','Develop core control'],
 fitness:      ['🌿','Improve overall health'],
 calisthenics: ['🤸','Master bodyweight exercises']
}
function goalPurpose(id,age){
 const [,adult,teen]=goalInfo[id]
 return age>0&&age<18&&teen?teen:adult
}
function goalNote(age){
 if(age>0&&age<18)return 'Focus on strength and skills as you grow. These goals set no weight or calorie targets.'
 if(draft.goal==='abs')return 'Core exercises build strength. Visible definition varies from person to person.'
 return 'Your goal guides the workout mix. Results vary. You can switch goals in Edit plan.'
}
function goalChoices(){
 const items=Object.keys(goalInfo).map(id=>{
  const active=draft.goal===id
  return '<button type="button" class="goalTile'+on(active)+'" data-a="select:goal:'+id+'" aria-pressed="'+active+'">'+
    '<span class="goalIcon" aria-hidden="true">'+goalInfo[id][0]+'</span>'+
    '<span class="goalLabel">'+esc(goalLabel[id])+'</span>'+
    '<span class="goalPurpose" data-purpose="'+id+'">'+goalPurpose(id,draft.age)+'</span>'+
    (active?'<span class="goalCheck" aria-hidden="true">'+icon('check')+'</span>':'')+'</button>'
 }).join('')
 return '<div class="goalGrid" role="group" aria-label="Main goal" aria-describedby="goalNote">'+items+
   '</div><p class="hint" id="goalNote">'+goalNote(draft.age)+'</p>'
}
// Changing age must leave the number field focused and the other entries intact.
document.addEventListener('input',event=>{
 if(!event.target.matches('#setup [name="age"]'))return
 const age=event.target.value
 for(const item of document.querySelectorAll('#setup [data-purpose]')){
   item.textContent=goalPurpose(item.dataset.purpose,age)
 }
 document.getElementById('goalNote').textContent=goalNote(age)
})
