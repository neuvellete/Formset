// Local game scores. The player calls record once after the last side of a set.
const trainingXP = (() => {
  const step = 50
  const attributes = {
    strength: ['Strength','dumbbell','Presses, rows and squats'],
    endurance: ['Endurance','heart-pulse','Marches, cardio and carries'],
    core: ['Core','target','Planks, crunches and anti-rotation work'],
    mobility: ['Mobility','stretch-horizontal','Stretches and joint movement'],
    balance: ['Balance','person-standing','Weight shifts and single-leg drills'],
    power: ['Power','zap','Quick steps and jumping exercises']
  }
  const keys = Object.keys(attributes)
  const tagged = new Map()
  function tag(primary,secondary,ids) {
    for (const id of ids.split(/\s+/)) tagged.set(id,[primary,secondary])
  }
  tag('mobility',null,'calfStretch armCircles armSwings shoulderRoll sideReach sideBend warmHinge cal_wrist cal_line')
  tag('endurance',null,'bike inclineWalk easyWalk warmMarch march')
  tag('endurance','core','crossKnee mountainClimber dbCarry kbCarry cv_slip')
  tag('endurance','balance','stepJack skaterStep bandSideStep cv_heelDig cv_sideTap cv_backTap cv_doubleStep cv_vStep cv_kick')
  tag('power','endurance','highKnees fastFeet jumpingJack cv_line cv_buttKick cv_seal cv_pogo cv_ski')
  tag('balance','mobility','flex_weight flex_balance flex_toe ref_Balance_Board')
  tag('balance','strength','singleHinge bw_singleCalf cal_single cal_box cal_walk cal_handstand cal_wallL cal_lean')
  tag('strength','balance','dbLunge dbSplit kbSplit forwardLunge reverseLunge lateralLunge splitSquat singleBridge bw_squatCalf')
  tag('core',null,'crunch heelTap flutterKick legRaise reverseCrunch deadBug plank bearHold pallof bw_kneePlank cal_tuck cal_extend')
  tag('core','balance','birdDog sidePlank bw_shoulderTap bw_sideDip')
  tag('strength','core','pushup closePush pikePush bw_upDown bw_tabletop bw_release cal_press cal_boxPress')
  function classify(m) {
    const pair=tagged.get(m.id)
    if(pair)return pair
    const d=moves[m.id]
    if (d.family==='flex'||d.category==='Mobility')return ['mobility']
    if (/jump|bound|hops|fast skipping|acceleration|wall pass|burpees/i.test(d.title))return ['power','endurance']
    if (d.category==='Warm-up and cardio'||d.family==='cardio')return ['endurance']
    if (d.family==='core')return ['core']
    if (/lunge|step[- ]up|split squat|single[- ]leg/i.test(d.title))return ['strength','balance']
    return ['strength']
  }
  function record(w,m) {
    if(!moves[m.id])return
    const [primary,secondary]=classify(m)
    const light=m.phase==='Warm-up'||m.phase==='Cool-down'
    const xp=w.xp??={}
    const add=(k,n)=>{xp[k]=(xp[k]||0)+n}
    add(primary,light?1:secondary?3:5)
    if(!light&&secondary)add(secondary,2)
  }
  function totals(history) {
    const points=Object.fromEntries(keys.map(k=>[k,0]))
    for (const entry of history) {
      if(!entry.xp)continue
      for (const k of keys){
        const n=entry.xp[k]
        if(Number.isSafeInteger(n)&&n>0)points[k]+=n
      }
    }
    return points
  }
  const sum=points=>keys.reduce((n,k)=>n+points[k],0)
  const level=n=>1+Math.floor(n/step)
  const format=n=>n.toLocaleString('en-US')
  function track(key,total) {
    const [title,glyph]=attributes[key], value=total%step
    return '<div class="xpRow xp-'+key+'" data-stat="'+key+'">'+
      '<div class="xpIcon">'+icon(glyph)+'</div>'+
      '<div class="xpInfo"><div class="xpLine"><h3>'+title+'</h3><b>Lv. '+format(level(total))+'</b></div>'+
      '<div class="xpLine"><progress aria-label="'+title+' progress to next level" value="'+value+'" max="'+step+'"></progress>'+
      '<small>'+value+' / '+step+' XP</small></div></div></div>'
  }
  function panel(history) {
    const points=totals(history), total=sum(points)
    return '<section class="xpPanel" aria-label="Training attributes">'+
      '<div class="xpHeading"><h2>Training attributes</h2><b>'+icon('sparkles')+format(total)+' XP</b></div>'+
      '<p>'+(total?'These levels reflect your logged training.':'Finish sets to earn experience points (XP).')+
      ' Each attribute levels up every '+step+' XP.</p>'+
      '<div class="xpGrid">'+keys.map(k=>track(k,points[k])).join('')+'</div>'+
      '<details><summary>How you earn XP'+icon('chevron-down')+'</summary>'+
      '<p>Each completed working set earns 5 XP. A set can split those points between two attributes (3 + 2). Warm-up and cool-down sets earn 1 XP each.</p>'+
      '<ul>'+keys.map(k=>'<li><b>'+attributes[k][0]+'</b> · '+attributes[k][2]+'</li>').join('')+'</ul>'+
      '<p>Finish both sides when prompted. Skips earn no points. Saved workouts count when you finish them. Older workouts without XP stay in your history.</p>'+
      '<p>XP tracks practice only. It cannot measure fitness or tell you when to increase difficulty. Rest days keep all your points.</p>'+
      '</details></section>'
  }
  function summary(result,history) {
    if(!result.xp)return ''
    const delta=totals([result]), total=sum(delta), points=totals(history)
    if(!total)return ''
    const gains=keys.filter(k=>delta[k]).sort((a,b)=>delta[b]-delta[a])
    return '<section class="xpEarned" aria-label="Training XP earned">'+
      '<div class="xpHeading"><h2>Training XP</h2><b>'+icon('sparkles')+'+'+format(total)+' XP</b></div>'+
      gains.map(k=>{
        const n=points[k],up=level(n)>level(n-delta[k])
        return '<div class="xpGain xp-'+k+'">'+icon(attributes[k][1])+'<b>'+attributes[k][0]+'</b>'+
          (up?'<span class="xpUp">Level up · '+level(n)+'</span>':'')+'<strong>+'+format(delta[k])+'</strong></div>'
      }).join('')+'</section>'
  }
  return Object.freeze({record,panel,summary})
})()
