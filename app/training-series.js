// Append fixed programs so every previously saved routine index stays valid.
// A row is one workout family. Each skill has a different opening block, and
// each time option has its own complementary block. No random draws on load.
;(() => {
  'use strict'
  const series = 'Training series'
  routineFocus.splice(2, 0, series)
  const words = value => value.split(' ')
  const levels = ['start', 'regular', 'advanced']
  const focus = {total:'Full body', upper:'Upper body', lower:'Lower body',
    trunk:'Core', tempo:'Cardio', build:'Full body'}
  const pictures = {upper:'row', lower:'power', trunk:'floor', tempo:'run', build:'lift'}
  // The first options stay on the feet, the others move toward floor work.
  // When a main exercise already covers a slot, use its next complement.
  const finish = {
    total:[
      ['steps','fitness','cv_vStep cv_doubleStep cv_heelDig crossKnee skaterStep'],
      ['balance','athletic','flex_toe flex_weight birdDog bw_hipExtension flex_balance deadBug flex_rock'],
      ['floor work','recomp','bw_latPull bw_heelBridge bw_proneT deadBug birdDog heelTap bw_kneePlank flex_slide bridge proneW']
    ],
    upper:[
      ['reach','fitness','flex_goalpost flex_swing ref_Dynamic_Chest_Stretch flex_arc'],
      ['posture','muscle','bw_proneT proneW bw_latPull flex_angel proneY reverseAngel birdDog'],
      ['core','strength','birdDog deadBug bw_kneePlank bw_heelBridge flex_slide heelTap flex_rock flex_angel reverseAngel']
    ],
    lower:[
      ['footwork','athletic','cv_doubleStep cv_backTap cv_sideTap cv_vStep'],
      ['stability','strength','flex_toe flex_weight flex_balance bw_hipExtension birdDog deadBug flex_rock'],
      ['hips','muscle','bridge donkeyKick bw_hipExtension birdDog deadBug flex_rock flex_kneel flex_slide heelTap ref_Seated_Glute']
    ],
    trunk:[
      ['knee drives','maintain','crossKnee cv_slip flex_weight cv_backTap'],
      ['bracing','abs','deadBug bw_kneePlank heelTap birdDog bearHold flex_rock bw_heelBridge proneW'],
      ['control','strength','bw_latPull bw_heelBridge proneW birdDog bearHold deadBug bw_hipExtension flex_slide flex_arc reverseAngel']
    ],
    tempo:[
      ['rhythm','lean','cv_heelDig cv_sideTap cv_vStep march cv_backTap'],
      ['agility','athletic','cv_vStep cv_slip skaterStep cv_doubleStep cv_sideTap cv_kick stepJack crossKnee'],
      ['stamina','endurance','cv_backTap stepJack cv_kick cv_doubleStep crossKnee cv_heelDig cv_sideTap skaterStep march cv_vStep']
    ],
    build:[
      ['balance','strength','flex_balance flex_toe flex_weight cv_backTap'],
      ['back','muscle','bw_latPull proneW bw_proneT flex_angel reverseAngel proneY birdDog'],
      ['legs','gain','calfRaise squat goodMorning bw_heelBridge bw_hipExtension deadBug birdDog flex_slide flex_kneel heelTap']
    ]
  }
  const hint = {
    total:'Alternate upper and lower body work. Leave a few smooth reps in reserve.',
    upper:'Keep your neck relaxed. Control both the lift and the return.',
    lower:'Keep the feet planted during lifts. Choose a range you can reverse smoothly.',
    trunk:'Exhale through the effort. End holds before your lower back arches.',
    tempo:'Set down all weights before footwork. Keep a conversational pace.',
    build:'Rehearse each lift unloaded. Keep the last rep as controlled as the first.'
  }
  const setup = {
    home:'No equipment needed. Use a clear, non-slip floor.',
    db:'Choose light dumbbells and clear a path for loaded walks.',
    gym:'Adjust the seats and pads. Ask staff to check unfamiliar machines.',
    bands:'Check mini and long bands for damage. Secure any anchor at the height in the guide.',
    kb:'Use a light bell, keep a clear path and set it down with both hands.',
    barbell:'Use a light training bar with coaching. Check collars and set safeties for rack lifts.',
    full:'Check each station first and have a coach check unfamiliar lifts.'
  }
  // A longer session can devote more work to the selected equipment.
  // Use light accessories here. Main lifts always come before these slots.
  const accessory = {
    db:{total:'dbCarry dbHammerCurl',upper:'dbLateralRaise dbHammerCurl',lower:'ref_Standing_Dumbbell_Calf_Raise',trunk:'dbCarry',build:'dbShrug dbHammerCurl'},
    gym:{total:'ref_Thigh_Abductor calfPress',upper:'ref_Machine_Triceps_Extension ref_Machine_Bicep_Curl',lower:'ref_Thigh_Abductor calfPress',trunk:'pallof',build:'legExtension calfPress'},
    bands:{total:'bandPullApart bandCurl',upper:'bandPullApart bandCurl',lower:'bandSideStep',trunk:'bandPullApart',build:'bandSideStep bandCurl'},
    kb:{total:'kbCarry kbCurl',upper:'kbCurl',lower:'kbCarry',trunk:'kbCarry',build:'kbCarry kbCurl'},
    barbell:{total:'bbShrug bbCurl',upper:'bbCurl bbShrug',trunk:'bbShrug',build:'bbCurl bbShrug'},
    full:{total:'dbCarry calfPress',upper:'ref_Machine_Bicep_Curl dbLateralRaise',lower:'calfPress ref_Thigh_Abductor',trunk:'pallof',build:'dbCarry calfPress'}
  }
  const holds = new Set(words('bw_kneePlank bearHold plank sidePlank'))
  const heavy = new Set(words('bbFrontSquat bbDeadlift bbRow bbRdl ref_Barbell_Squat ref_Trap_Bar_Deadlift'))
  const technical = new Set(words('pushup closePush bw_release bw_upDown bw_sideDip'))
  function block(id, sets, span, level, goal){
    const move=dose(id,sets)
    if(move.seconds){
      const hold=holds.has(id), carry=id==='kbCarry'||id==='dbCarry'
      const base=hold?[12,20,25]:carry?[20,25,30]:goal==='endurance'?[35,45,50]:[30,35,40]
      move.seconds=Math.floor(base[level]/(move.each?2:1))
    }else{
      const counts=heavy.has(id)?[4,5,5]:technical.has(id)?[4,5,6]:
        (goal==='muscle'||goal==='gain')?[6,8,10]:goal==='strength'?[5,6,7]:[6,8,8]
      const count=counts[level]
      move.reps=move.each?Math.max(3,count-2):count
    }
    move.rest=span-(move.seconds||move.reps*3)*(move.each?2:1)
    return move
  }
  function list(items){
    return items.length<3?items.join(' and '):items.slice(0,-1).join(', ')+', and '+items.at(-1)
  }
  function guidance(type, key, ids){
    const parts=[setup[type],hint[key]]
    const gear=new Set()
    if(ids.includes('bw_singleCalf'))parts.push('Keep a wall nearby if you need help balancing.')
    if(type==='full'){
      const stations=[...new Set(ids.map(id=>moves[id].equipment).filter(k=>k!=='home'))]
      parts.push('Use '+list(stations.map(k=>k==='barbell'?'a barbell':eqLabel[k].toLowerCase()))+'.')
    }
    for(const id of ids){
      for(const item of moves[id].gear.split(' + ').slice(1))gear.add(item)
      if(id==='kbRow')gear.add('stable bench')
      if(id==='dbBridge')gear.add('weight pad')
      if(id==='singleHinge'||id==='flex_balance')gear.add('wall for balance')
      if(id==='pallof')gear.add('chest-height pulley')
      if(id==='bbFrontSquat')gear.add('rack with safeties')
      if(id==='bandPress'||id==='bandRow')gear.add('secure anchor')
      if(/^ref_(Alternating_Kettlebell|Two_Arm_Kettlebell|Alternating_Floor|Front_Squats_With_Two)/.test(id))gear.add('two bells')
    }
    if(type==='home'&&(gear.size||ids.includes('bw_singleCalf')))parts[0]='Use a clear, non-slip floor.'
    if(gear.size)parts.push('You’ll also need '+list([...gear].map(item=>
      item==='two bells'||item==='dual pulleys'?item:(/^[aeiou]/i.test(item)?'an ':'a ')+item))+'.')
    return parts.join(' ')
  }
  const prepare={
    total:['armSwings','ref_Standing_Hip_Circles'],
    build:['ref_Dynamic_Chest_Stretch','ref_Standing_Hip_Circles'],
    upper:['armSwings','armCircles'],
    lower:['ref_Standing_Hip_Circles','armSwings'],
    trunk:['armCircles','ref_Standing_Hip_Circles'],
    tempo:['armSwings','armCircles']
  }
  const release={
    total:['shoulderRoll','sideReach'],
    build:['shoulderRoll','ref_90_90_Hamstring'],
    upper:['shoulderRoll','ref_Upper_Back_Stretch'],
    lower:['ref_Ankle_Circles','ref_90_90_Hamstring'],
    trunk:['sideReach','ref_Cat_Stretch'],
    tempo:['shoulderRoll','ref_Ankle_Circles']
  }
  function session(type,key,level,name,base,variant){
    const [suffix,goal,extras]=finish[key][variant]
    const ids=words(base)
    const minutes=(level?[25,40,60]:[15,25,40])[variant]
    const count={15:5,25:6,40:8,60:10}[minutes]
    const add=accessory[type]?.[key]
    if(add&&minutes>=40){
      const options=words(add).filter(id=>!ids.includes(id))
      ids.push(...options.slice(0,minutes===40?1:2))
    }
    for(const id of words(extras)){
      if(ids.length===count)break
      if(!ids.includes(id))ids.push(id)
    }
    const main=ids.map((id,i)=>{
      if(minutes===15)return block(id,2,60,level,goal)
      if(minutes===25)return block(id,2,i<4?100:70,level,goal)
      if(minutes===40){
        if(!level)return block(id,2,i<4?120:105,level,goal)
        return i<4?block(id,3,100,level,goal):block(id,2,75,level,goal)
      }
      return block(id,3,i<4?120:80,level,goal)
    })
    const seconds={15:180,25:240,40:300,60:360}[minutes]
    const warm=(id,n)=>dose(id,1,n,0,'Warm-up')
    const cool=(id,n)=>dose(id,1,n,0,'Cool-down')
    const warmup=[warm('warmMarch',seconds-90),...prepare[key].map(id=>warm(id,30)),warm('warmHinge',10)]
    const cooldown=[cool('easyWalk',seconds-(minutes<=25?120:60)),...release[key].map(id=>cool(id,bySide.has(id)?15:30))]
    routines.push({type,series,skill:levels[level],minutes,focus:focus[key],goal,
      title:name+' · '+suffix,description:guidance(type,key,ids),
      photo:pictures[key]||(type==='gym'?'gym':'lift'),moves:[...warmup,...main,...cooldown]})
  }
  function family(type,key,...rows){
    rows.forEach((row,level)=>{
      if(!row)return
      const [name,base]=row.split('|')
      for(let i=0;i<3;i++)session(type,key,level,name,base,i)
    })
  }

  // The legacy bodyweight collection already has 46 beginner workouts.
  // Add short skill practices and more experienced options to even the mix.
  session('home','total',0,'Bodyweight basics','squat kneePush bw_proneT bridge',0)
  for(const i of [0,1]){
    session('home','total',1,'Split stance','splitSquat pushup bw_latPull singleHinge',i)
    session('home','trunk',2,'Plank transitions','bw_shoulderTap bw_sideDip singleBridge bw_upDown',i)
  }
  session('home','build',2,'Push and pull','closePush bw_latPull reverseLunge singleHinge',1)
  for(const i of [0,1,2]){
    session('home','total',2,'Floor power','reverseLunge bw_release singleBridge bw_shoulderTap',i)
    session('home','lower',2,'Single-leg strength','splitSquat singleHinge bw_singleCalf singleBridge',i)
  }

  family('db','total',
    'Goblet basics|gobletSquat dbFloorPress dbRow dbBridge',
    'Step and press|dbLunge dbPress dbRdl dbRow',
    'One side at a time|dbSplit ref_One_Arm_Dumbbell_Row ref_One_Arm_Dumbbell_Bench_Press singleHinge')
  family('db','upper',
    'Floor press basics|dbFloorPress dbRow dbHammerCurl ref_Dumbbell_Scaption',
    'Bench partners|ref_Dumbbell_Bench_Press ref_One_Arm_Dumbbell_Row dbLateralRaise dbKickback',
    'Incline pairs|ref_Incline_Dumbbell_Press ref_Dumbbell_Incline_Row ref_Incline_Hammer_Curls ref_Dumbbell_Lying_Rear_Lateral_Raise')
  family('db','lower',
    'Goblet and bridge|gobletSquat dbBridge ref_Standing_Dumbbell_Calf_Raise goodMorning',
    'Step and hinge|ref_Dumbbell_Step_Ups dbRdl ref_Standing_Dumbbell_Calf_Raise dbBridge',
    'Unilateral legs|dbSplit dbRdl ref_Dumbbell_Seated_One_Leg_Calf_Raise singleBridge')
  family('db','trunk',
    'Carry basics|dbCarry dbBridge bw_kneePlank birdDog',
    null,
    'Offset press|ref_One_Arm_Dumbbell_Bench_Press dbCarry sidePlank bw_upDown')
  session('db','trunk',0,'Core and curls','dbHammerCurl dbCarry deadBug bw_kneePlank',1)
  for(const i of [1,2])session('db','trunk',1,'Brace and walk','gobletSquat dbCarry plank bw_shoulderTap',i)
  family('db','tempo',
    'Farmers and steps|dbCarry cv_doubleStep dbHammerCurl cv_sideTap',
    'Dumbbell rhythm|gobletSquat cv_heelDig dbCarry crossKnee',
    'Lunge intervals|dbLunge skaterStep dbCarry cv_slip')
  family('db','build',
    'Dumbbell base|gobletSquat dbRow dbFloorPress dbHammerCurl',
    'Wide stance|ref_Plie_Dumbbell_Squat dbPress dbRow dbCarry',
    'Neutral grip|dbRdl ref_Dumbbell_Bench_Press_with_Neutral_Grip ref_One_Arm_Dumbbell_Row dbSplit')

  family('gym','total',
    'Machine tour|legPress chestPress seatedRow legCurl',
    'Cable and sled|ref_Hack_Squat ref_Cable_Chest_Press ref_Leverage_High_Row cablePullThrough',
    'Independent sides|ref_Single_Leg_Leg_Extension ref_Leverage_Iso_Row ref_Alternating_Cable_Shoulder_Press ref_Standing_Leg_Curl')
  family('gym','upper',
    'First stations|chestPress pulldown ref_Machine_Bicep_Curl ref_Reverse_Machine_Flyes',
    'Upper cables|ref_Cable_Chest_Press ref_Kneeling_High_Pulley_Row ref_Cable_Rear_Delt_Fly ref_Cable_Hammer_Curls___Rope_Attachment',
    'Crossed cables|ref_Standing_Cable_Chest_Press ref_One_Arm_Lat_Pulldown ref_Cable_Rope_Rear_Delt_Rows ref_Cable_One_Arm_Tricep_Extension')
  family('gym','lower',
    'Seat and sled|legPress legCurl ref_Thigh_Abductor calfPress',
    'Hack squat day|ref_Hack_Squat ref_Lying_Leg_Curls ref_Thigh_Adductor ref_Standing_Calf_Raises',
    'Hip cable day|ref_Leverage_Deadlift ref_Single_Leg_Leg_Extension ref_One_Legged_Cable_Kickback ref_Cable_Hip_Adduction')
  family('gym','trunk',
    'Core stations|pallof ref_Ab_Crunch_Machine bridge birdDog',
    'Cable stability|ref_Standing_Cable_Lift pallof sidePlank bw_heelBridge',
    'Diagonal pulls|ref_Standing_Cable_Wood_Chop ref_Cable_Crunch bw_shoulderTap sidePlank')
  family('gym','tempo',
    'Cycle and stride|bike cv_sideTap inclineWalk cv_heelDig',
    'Row and ride|ref_Rowing_Stationary cv_backTap ref_Recumbent_Bike stepJack',
    'Climb and cycle|ref_Step_Mill cv_doubleStep ref_Fan_Bike cv_vStep')
  family('gym','build',
    'Machine pairs|legPress ref_Leverage_Incline_Chest_Press ref_Leverage_High_Row ref_Lying_Leg_Curls',
    'Pulley strength|ref_Cable_Deadlifts ref_Standing_Cable_Chest_Press ref_Leverage_Iso_Row legExtension',
    'Machine drive|ref_Narrow_Stance_Leg_Press ref_Leverage_Decline_Chest_Press ref_Full_Range_Of_Motion_Lat_Pulldown cablePullThrough')

  family('bands','total',
    'Band basics|bandSquat bandPress bandRow bandSideStep',
    'Long band pulls|ref_Band_Good_Morning bandPress bandRow reverseLunge',
    'Loop and anchor|bandSquat ref_Shoulder_Press___With_Bands ref_Back_Flyes___With_Bands ref_Hip_Extension_with_Bands')
  family('bands','upper',
    'Anchor basics|bandRow bandPress bandCurl ref_External_Rotation_with_Band',
    'Band shoulder day|ref_Shoulder_Press___With_Bands bandRow ref_Lateral_Raise___With_Bands bandPullApart',
    'Back and pecs|bandRow ref_Cross_Over___With_Bands ref_Back_Flyes___With_Bands bandCurl')
  family('bands','lower',
    'Loop basics|bandSquat bandSideStep ref_Seated_Band_Hamstring_Curl calfRaise',
    'Lateral band day|ref_Monster_Walk ref_Band_Good_Morning splitSquat ref_Calf_Raises___With_Bands',
    'Anchor and stride|ref_Band_Good_Morning_Pull_Through lateralLunge ref_Hip_Extension_with_Bands ref_Band_Hip_Adductions')
  family('bands','trunk',
    'Resist the pull|bandPress bandPullApart bw_kneePlank deadBug',
    'Loop and brace|ref_Monster_Walk bandRow bw_shoulderTap sidePlank',
    'Split stance press|bandPress ref_Hip_Flexion_with_Band bw_sideDip bw_upDown')
  family('bands','tempo',
    'Loop intervals|bandSideStep bandSquat cv_heelDig cv_vStep',
    'Band footwork|ref_Monster_Walk bandSideStep cv_backTap cv_doubleStep',
    'Lateral speed|bandSquat ref_Monster_Walk skaterStep cv_kick')
  family('bands','build',
    'Band essentials|bandSquat bandRow bandPress ref_Seated_Band_Hamstring_Curl',
    'Hinge and row|ref_Band_Good_Morning bandRow ref_Shoulder_Press___With_Bands splitSquat',
    'Anchored sets|ref_Band_Good_Morning_Pull_Through bandPress ref_Back_Flyes___With_Bands ref_Monster_Walk')

  family('kb','total',
    'One bell basics|kbGoblet kbRow kneePush kbDeadlift',
    'Staggered stance|kbSplit ref_One_Arm_Kettlebell_Floor_Press kbRow kbCarry',
    'Double bell day|ref_Front_Squats_With_Two_Kettlebells ref_Two_Arm_Kettlebell_Row ref_Alternating_Floor_Press kbDeadlift')
  family('kb','upper',
    'Row and squeeze|kbRow kneePush kbCurl ref_Isometric_Chest_Squeezes',
    'Kettlebell pairs|ref_Two_Arm_Kettlebell_Row ref_Alternating_Floor_Press kbCurl bw_proneT',
    'Alternating bells|ref_Alternating_Kettlebell_Press ref_Alternating_Kettlebell_Row kbCurl bw_release')
  family('kb','lower',
    'Lower body basics|kbGoblet kbDeadlift calfRaise bridge',
    'Stance and hinge|kbSplit kbDeadlift bw_singleCalf singleBridge',
    'Bell balance|ref_Kettlebell_One_Legged_Deadlift kbGoblet lateralLunge bw_singleCalf')
  family('kb','trunk',
    'Suitcase basics|kbCarry kbGoblet birdDog bw_kneePlank',
    'Carry and press|kbCarry ref_One_Arm_Kettlebell_Floor_Press bw_shoulderTap deadBug',
    'Single bell brace|ref_Kettlebell_One_Legged_Deadlift kbCarry bw_sideDip bw_shoulderTap')
  family('kb','tempo',
    'Carry intervals|kbCarry cv_heelDig kbCurl stepJack',
    'Bell and steps|kbGoblet cv_doubleStep kbCarry skaterStep',
    'Split squat rhythm|kbSplit cv_backTap kbCarry cv_slip')
  family('kb','build',
    'Bell essentials|kbDeadlift kbRow kbGoblet kbCurl',
    'Press and carry|kbGoblet ref_Kettlebell_Seated_Press kbRow kbCarry',
    'Two bell strength|ref_Front_Squats_With_Two_Kettlebells ref_Two_Arm_Kettlebell_Military_Press ref_Two_Arm_Kettlebell_Row kbSplit')

  family('barbell','total',
    'First bar day|squat bbCurl kneePush bbShrug',
    'Light bar sets|bbRdl ref_Floor_Press bbRow reverseLunge',
    'Squat and bench|ref_Barbell_Squat ref_Barbell_Bench_Press___Medium_Grip bbRow ref_Barbell_Glute_Bridge')
  family('barbell','upper',
    'Short bar basics|bbCurl kneePush bbShrug bw_proneT',
    'Bench and row|ref_Barbell_Bench_Press___Medium_Grip bbRow ref_Reverse_Barbell_Curl bw_latPull',
    'Incline bar day|ref_Barbell_Incline_Bench_Press___Medium_Grip ref_Reverse_Grip_Bent_Over_Rows bbCurl ref_Barbell_Rear_Delt_Row')
  // Beginner barbell workouts keep leg and hinge rehearsal unloaded. The
  // light bar is used for simple standing exercises only.
  family('barbell','lower',
    'Hinge rehearsal|goodMorning squat bbShrug bw_heelBridge',
    'Bridge and hinge|bbRdl reverseLunge ref_Barbell_Glute_Bridge ref_Barbell_Seated_Calf_Raise',
    'Front rack day|bbFrontSquat bbRdl ref_Barbell_Seated_Calf_Raise singleBridge')
  family('barbell','trunk',
    'Standing brace|bbShrug bbCurl birdDog bw_kneePlank',
    'Row and brace|bbRow ref_Barbell_Glute_Bridge sidePlank deadBug',
    'Front rack brace|bbFrontSquat ref_Barbell_Glute_Bridge bw_shoulderTap bw_sideDip')
  family('barbell','tempo',
    'Light bar rhythm|bbCurl cv_doubleStep bbShrug stepJack',
    'Steps and curls|ref_Reverse_Barbell_Curl cv_sideTap bbShrug cv_slip',
    'Bar and stride|ref_Drag_Curl cv_vStep bbShrug skaterStep')
  family('barbell','build',
    'Training bar day|goodMorning bbCurl squat bbShrug',
    'Barbell base|ref_Trap_Bar_Deadlift ref_Floor_Press ref_Barbell_Rear_Delt_Row ref_Barbell_Seated_Calf_Raise',
    'Pull from the floor|bbDeadlift ref_Barbell_Bench_Press___Medium_Grip ref_Incline_Bench_Pull splitSquat')

  family('full','total',
    'Station basics|legPress dbFloorPress seatedRow kbDeadlift',
    'Mix and move|kbSplit chestPress dbRow cablePullThrough',
    'Gym strength mix|bbFrontSquat ref_Dumbbell_Bench_Press ref_Leverage_Iso_Row legCurl')
  family('full','upper',
    'Free and fixed|dbFloorPress seatedRow dbHammerCurl ref_Reverse_Machine_Flyes',
    'Cables and bells|ref_Kettlebell_Seated_Press ref_Full_Range_Of_Motion_Lat_Pulldown dbKickback ref_Cable_Rear_Delt_Fly',
    'Bench and pulleys|ref_Barbell_Bench_Press___Medium_Grip ref_Dumbbell_Incline_Row ref_Cable_Rope_Rear_Delt_Rows dbHammerCurl')
  family('full','lower',
    'Squat stations|gobletSquat legCurl ref_Thigh_Abductor calfPress',
    'Split work|kbSplit dbRdl ref_Standing_Leg_Curl calfPress',
    'Free weight legs|ref_Barbell_Squat ref_Kettlebell_One_Legged_Deadlift ref_Thigh_Abductor ref_Dumbbell_Seated_One_Leg_Calf_Raise')
  family('full','trunk',
    'Cable and carry|pallof dbCarry bw_kneePlank birdDog',
    'Balanced stations|kbCarry ref_Standing_Cable_Lift plank bw_shoulderTap',
    'Twist and brace|ref_Standing_Cable_Wood_Chop dbCarry bw_sideDip singleBridge')
  family('full','tempo',
    'Ride and carry|bike dbCarry cv_heelDig cv_sideTap',
    'Stride and carry|inclineWalk kbCarry cv_vStep stepJack',
    'Engine room|ref_Fan_Bike dbCarry cv_slip skaterStep')
  family('full','build',
    'Mixed resistance|kbGoblet chestPress dbRow ref_Lying_Leg_Curls',
    'Press stations|ref_Hack_Squat dbPress ref_Leverage_High_Row dbBridge',
    'Compound mix|bbDeadlift ref_Incline_Dumbbell_Press ref_Leverage_Iso_Row kbSplit')

  // Two additional sessions for categories that had no legacy short routines.
  session('kb','total',0,'Carry and pull','kbCarry kbRow kneePush bridge',1)
  session('kb','lower',1,'Wide and split','kbDeadlift kbSplit bw_singleCalf bridge',1)
  session('bands','total',0,'Unanchored bands','bandSquat bandPullApart kneePush bandCurl',1)
  session('bands','lower',1,'Mini band day','bandSideStep bandSquat singleHinge singleBridge',1)
  session('barbell','upper',0,'Curl basics','bbCurl bbShrug ref_Isometric_Chest_Squeezes bw_latPull',1)
  session('barbell','total',1,'Trap bar pairs','ref_Trap_Bar_Deadlift pushup bbCurl reverseAngel',1)
  session('full','upper',0,'First cable day','chestPress ref_Leverage_High_Row dbCurl dbKickback',1)
  session('full','total',1,'Gym foundations','dbSplit ref_Cable_Chest_Press kbRow legCurl',1)
})()
