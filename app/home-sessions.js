// Fixed, searchable sessions. Changing a weekly plan does not change these workouts.
;(() => {
  'use strict'
  const warm = {
    2: [['warmMarch',90],['armSwings',30]],
    3: [['warmMarch',110],['armSwings',40],['warmHinge',10]],
    5: [['warmMarch',150],['armSwings',60],['sideReach',60],['warmHinge',10]],
    6: [['warmMarch',180],['armSwings',60],['sideReach',60],['warmHinge',10],['armCircles',30]]
  }
  const cool = {
    2: [['easyWalk',90],['shoulderRoll',30]],
    3: [['easyWalk',120],['shoulderRoll',60]],
    5: [['easyWalk',150],['shoulderRoll',60],['flex_swing',30],['flex_prayer',30]],
    6: [['easyWalk',180],['shoulderRoll',60],['flex_swing',30],['flex_goalpost',60]]
  }
  const bookend=(rows,phase)=>rows.map(([id,n])=>dose(id,1,n,0,phase))

  // Each row gives the exercise, set count, seconds or reps per side, and
  // optional seconds per set including recovery. Rest follows both sides.
  function block([id,sets,qty,span=60]){
    const move=dose(id,sets,qty)
    move.rest=span-(move.seconds||move.reps*3)*(move.each?2:1)
    return move
  }
  function home(title,minutes,skill,focus,goal,photo,cue,rows,warmMinutes){
    const end={15:2,25:3,40:5,60:6}[minutes]
    return {title,type:'home',series:'Home sessions',minutes,skill,focus,goal,photo,
      description:'No equipment needed. '+cue,
      moves:[...bookend(warm[warmMinutes||end],'Warm-up'),...rows.map(block),...bookend(cool[end],'Cool-down')]}
  }

  routines.push(
    home('Quiet footwork',15,'start','Cardio','endurance','run',
      'Stay standing and keep one foot on the ground. Clear two steps of space on each side.',[
        ['cv_heelDig',2,35],['cv_sideTap',2,35],['cv_doubleStep',2,30],
        ['cv_vStep',2,30],['cv_backTap',2,35],['march',1,40]
      ]),
    home('Back & belly basics',15,'start','Core','abs','floor',
      'Use a comfortable floor. Breathe out as you brace your middle and keep your neck relaxed.',[
        ['bw_proneT',2,6],['bw_kneePlank',2,12],['birdDog',2,5],
        ['bw_heelBridge',2,8],['deadBug',2,5],['flex_angel',1,35]
      ]),
    home('Unwind at home',15,'start','Mobility','mobility','floor',
      'Begin standing, then sit down for the ankle and side movements. Keep the range gentle.',[
        ['flex_goalpost',2,35],['flex_swing',2,15],['flex_prayer',1,30],
        ['flex_ankles',2,35],['flex_arc',2,15],['flex_slide',2,15]
      ]),

    home('First strength day',25,'start','Full body','fitness','power',
      'Move slowly from standing to the floor. Take a longer pause before each set if needed.',[
        ['bw_squatCalf',2,6,90],['goodMorning',2,8,90],['cv_heelDig',1,35],
        ['kneePush',2,5,90],['bw_latPull',2,8,90],['bw_hipExtension',2,5,90],['heelTap',2,5,90]
      ]),
    home('Steady on one leg',25,'regular','Lower body','strength','power',
      'Stay within reach of a wall for balance. Finish both sides before each rest.',[
        ['flex_toe',1,20],['reverseLunge',2,6,90],['singleHinge',2,5,90],
        ['bw_singleCalf',2,6,90],['lateralLunge',2,5,90],['bw_heelBridge',2,10,90],['bw_hipExtension',2,6,90]
      ]),
    home('Boxer steps & jacks',25,'regular','Cardio','athletic','run',
      'Use a level, non-slip space. Land quietly during heel kicks and jacks or step instead of jumping.',[
        ['cv_slip',3,30],['cv_buttKick',2,15,90],['cv_doubleStep',3,35],
        ['cv_seal',2,15,90],['cv_kick',3,30],['stepJack',2,35]
      ],5),

    home('Reach, rock & balance',40,'start','Mobility','mobility','floor',
      'Keep a wall within reach for balance. Use a padded floor for kneeling. Ease out of any uncomfortable position.',[
        ['flex_goalpost',3,35],['flex_weight',3,35],['flex_balance',3,30],['flex_toe',3,15],
        ['flex_kneel',3,15],['flex_rock',3,35],['flex_arc',3,15],['flex_ankles',3,35],
        ['flex_slide',3,15],['flex_angel',3,35]
      ]),
    home('Press, pull & brace',40,'regular','Upper body','muscle','floor',
      'Practise each press on a level floor. Switch to knee push-ups if your hips start to drop.',[
        ['bw_release',2,5,90],['bw_latPull',3,8,90],['bw_shoulderTap',2,5,90],
        ['bw_proneT',3,8,90],['kneePush',3,8,90],['proneW',2,8,90],
        ['bw_tabletop',2,6,90],['deadBug',3,6,90]
      ]),
    home('Agility & soft landings',40,'regular','Cardio','athletic','run',
      'Use a non-slip floor. Keep the hops short and quiet. Switch to steps or slow calf raises if landings feel unsteady.',[
        ['cv_vStep',3,35],['cv_line',2,12,90],['cv_slip',3,30],['cv_pogo',2,10,90],
        ['skaterStep',3,30],['crossKnee',3,35],['cv_doubleStep',3,35],
        ['cv_backTap',3,35],['cv_sideTap',3,35],['march',3,40]
      ]),

    home('Hour of steady steps',60,'regular','Cardio','endurance','run',
      'Stay standing, with room for side steps. Keep a conversational pace and take extra water breaks as needed.',[
        ['cv_heelDig',3,50,80],['cv_doubleStep',3,50,80],['cv_slip',3,40,80],
        ['cv_backTap',3,50,80],['cv_vStep',3,45,80],['cv_kick',3,40,80],
        ['stepJack',3,45,80],['cv_sideTap',3,50,80],['crossKnee',3,45,80],
        ['skaterStep',3,40,80],['flex_weight',3,50,80],['march',3,60,80]
      ]),
    home('Full-body strength hour',60,'regular','Full body','strength','power',
      'Alternate legs, upper body and core. Keep a wall nearby for balance and leave a few reps in reserve.',[
        ['flex_toe',3,15],['squat',3,10,90],['singleHinge',3,5,90],
        ['cv_heelDig',3,35],['reverseLunge',3,6,90],['flex_kneel',3,15],
        ['pushup',3,6,90],['bw_latPull',3,8,90],['birdDog',3,6,90],
        ['bw_heelBridge',3,10,90],['deadBug',3,5,90],['flex_slide',3,15]
      ]),
    home('Power & plank control',60,'advanced','Full body','athletic','power',
      'Clear a non-slip landing area. Replace skier jumps with side steps if you cannot land softly. Stop plank sets before your hips sag.',[
        ['cv_doubleStep',3,45,90],['cv_ski',2,12,90],['cv_slip',3,35,90],
        ['splitSquat',2,6,90],['cv_kick',3,40,90],['singleHinge',3,6,90],
        ['bw_upDown',2,3,90],['bw_latPull',3,8,90],['bw_sideDip',2,4,90],
        ['bw_heelBridge',3,10,90],['deadBug',3,6,90],['flex_angel',3,45,90]
      ])
  )
})()
