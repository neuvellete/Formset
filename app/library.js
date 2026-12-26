const demo=formsetDemos()
const moves=demo.details, catalog=demo.catalogue
const eqLabel={home:'Bodyweight',db:'Dumbbells',gym:'Gym machines',bands:'Bands',kb:'Kettlebells',barbell:'Barbell',full:'Full gym'}
const goalLabel={lean:'Get lean',muscle:'Build muscle',strength:'Get stronger',endurance:'Endurance',
 maintain:'Maintain weight',gain:'Gain weight',recomp:'Body recomposition',mobility:'Flexibility & mobility',
 athletic:'Athletic performance',abs:'Six-pack abs',fitness:'General fitness',calisthenics:'Calisthenics'}
const levelLabel={start:'Beginner', regular:'Intermediate', advanced:'Advanced'}
const extraSupport={chairSquat:'Chair',inclinePush:'Fixed counter',wallPush:'Wall',calfStretch:'Wall',hamCurl:'Wall',wallSit:'Wall',dbOverheadExtension:'Dumbbell + chair'}
const bySide=new Set('kbRow kbSplit kbCarry bandSideStep forwardLunge sideLegRaise hamCurl donkeyKick heelTap dbOverheadExtension reverseLunge splitSquat dbLunge dbSplit singleHinge singleBridge lateralLunge birdDog deadBug sidePlank pallof calfStretch sideBend'.split(' '))
const timers=new Set('kbCarry wallSit flutterKick armSwings crossKnee sideReach highKnees shoulderRoll calfStretch plank mountainClimber bearHold sidePlank bike armCircles jumpingJack stepJack march warmMarch fastFeet easyWalk dbCarry inclineWalk skaterStep'.split(' '))
for(const d of catalog){
 d.equipment=d.id.startsWith('bb')?'barbell':d.id.startsWith('kb')?'kb':d.id.startsWith('band')?'bands':d.id.startsWith('db')||d.id==='gobletSquat'?'db':d.category==='Gym machines'||d.id==='inclineWalk'?'gym':'home'
 d.gear=extraSupport[d.id]||eqLabel[d.equipment]
 d.fresh=['bands','kb','barbell'].includes(d.equipment)||['calfPress','pecDeck'].includes(d.id)
}
const focusGroups=['All','Lower body','Push & core','Upper body','Gym machines','Cardio','Mobility','Chest & back']
const focusMap=['','Legs and hips','Push and core','Arms, shoulders and back','Gym machines','Warm-up and cardio','Mobility','Chest and back']
function dose(id,sets=1,qty,rest=25,phase='Workout'){
 const timed=timers.has(id),each=bySide.has(id)
 return {id,sets,rest,each,reps:timed?0:qty|| (each?6:8),seconds:timed?qty|| (each?15:25):0,phase}
}
const routines=[
 ['Morning reset','home','run','start','shoulderRoll armSwings sideBend warmHinge sideReach march',1],
 ['Low-impact cardio','home','floor','start','march sideReach stepJack crossKnee skaterStep',2],
 ['Core foundations','home','floor','start','heelTap bridge birdDog deadBug bearHold',2],
 ['Legs at home','home','power','start','chairSquat hamCurl sideLegRaise bridge calfRaise',2],
 ['Push-up practice','home','floor','start','wallPush inclinePush kneePush proneW plank',1],
 ['Glutes & legs','home','run','regular','sumoSquat forwardLunge donkeyKick singleBridge wallSit',2],
 ['Core control','home','floor','regular','crunch reverseCrunch legRaise flutterKick sidePlank',2],
 ['Cardio intervals','home','run','regular','jumpingJack fastFeet highKnees mountainClimber skaterStep',3],
 ['Arms & shoulders','db','lift','regular','dbPress dbLateralRaise dbHammerCurl dbKickback dbShrug',2],
 ['Dumbbell strength','db','row','regular','gobletSquat dbRow dbFloorPress dbRdl dbCarry',3],
 ['Machine basics','gym','gym','start','legPress seatedRow chestPress legCurl bike',1],
 ['Gym upper body','gym','lift','regular','pulldown chestPress seatedRow shoulderPress pallof',2]
].map(([title,type,photo,skill,ids,sets])=>{
 const rows=[dose('warmMarch',1,90,10,'Warm-up'),dose('armCircles',1,25,10,'Warm-up'),
 ...ids.split(' ').map(id=>dose(id,sets,null,sets===1?25:type==='home'?35:60)),
 dose('easyWalk',1,60,0,'Cool-down'),dose('calfStretch',1,20,0,'Cool-down')]
 return {title,type,photo,skill,moves:rows}
})
function estimate(s){
 return Math.round(s.moves.reduce((n,m)=>n+m.sets*((m.seconds||m.reps*(m.repSeconds||3))*(m.each?2:1)+m.rest),0)/60)
}
