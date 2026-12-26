// Private to the skill sessions. Never add these records to the regular catalogue.
window.calisDrills = (() => {
 const floor='Clear, non-slip floor',box='Low fixed box · Coach',wall='Clear wall · Coach'
 function drill(family,code,id,title,seconds,gear,muscles,tip,steps,flags=''){
  return {id:'cal_'+id,title,family,code,seconds,gear,muscles,tip,steps,cue:tip,calisOnly:true,
   level:family==='invert'&&code>=3&&code<=7?'advanced':'regular',
   each:flags.includes('side'),timed:flags.includes('hold'),
   met:flags.includes('warm')?2.3:flags.includes('hold')?3:3.8}
 }
 return [
  drill('skill',1,'press','Paused push-up',4,floor,'Chest, triceps and core',
   'Keep your chest and hips moving as one unit.',[
    'Start in a full plank with hands just wider than your shoulders.',
    'Lower your chest between your hands with elbows angled slightly back.',
    'Pause briefly above the floor, then push up to a straight plank.']),
  drill('skill',2,'plus','Scapular push-up',3,floor,'Shoulder blades and core',
   'Keep your elbows straight and your hips still.',[
    'Set your hands under your shoulders in a high plank.',
    'Let your shoulder blades slide slightly together.',
    'Push the floor away so the blades spread, then return to neutral.']),
  drill('skill',3,'tuck','Tucked hollow hold',4,floor,'Core',
   'Keep breathing. Rest your head if your neck feels strained.',[
    'Lie on your back and bend your hips and knees to right angles.',
    'Gently press your lower back into the floor and lift your shoulder blades.',
    'Reach toward your heels and hold. Lower slowly before your back arches.'],'hold'),
  drill('skill',4,'squat','Tempo air squat',4,floor,'Thighs and glutes',
   'Let your knees track in the direction of your toes.',[
    'Stand with feet about shoulder-width apart and feet flat.',
    'Reach forward as you bend your knees and sit down under control.',
    'Pause at a comfortable depth, then stand by pressing through both feet.']),
  drill('skill',5,'swim','Prone arm sweep',4,floor,'Upper back and shoulders',
   'Keep the motion small and your neck relaxed.',[
    'Lie face down, looking at the floor, with arms reaching overhead.',
    'Lift your hands slightly and sweep them out toward your hips.',
    'Reverse the arc slowly, keeping your ribs and legs on the floor.']),
  drill('skill',6,'extend','Hollow body extension',4,floor,'Core',
   'Extend only as far as you can keep your lower back down.',[
    'Start in a tucked hollow hold with your shoulders lifted.',
    'Reach overhead and gradually straighten both legs away from you.',
    'Return to the tuck under control. Shorten the reach if your back lifts.']),
  drill('skill',7,'single','Single-leg chair squat',4,'Stable chair against a wall','Thighs, glutes and balance',
   'Use a higher seat or a stable hand support as needed.',[
    'Stand in front of a fixed chair and extend one foot forward.',
    'Bend your standing leg and lower slowly to touch the seat.',
    'Press through the standing foot to rise. Finish the set on each side.'],'side'),
  drill('skill',8,'wrist','Gentle wrist rocks',3,floor,'Wrists and forearms',
   'Stay within a comfortable range. Stop for wrist pain or tingling.',[
    'Kneel on all fours with fingers spread and hands under shoulders.',
    'Keep palms flat and shift your shoulders a little forward.',
    'Rock back gently without forcing a wrist stretch.'],'warm'),
  drill('invert',1,'lean','Pike shoulder shift',4,floor,'Shoulders and core',
   'Keep the elbows straight and the neck long.',[
    'Start on hands and feet, lifting your hips into a pike.',
    'Shift forward a little until your shoulders approach your wrists.',
    'Press back through the palms and return to the pike.']),
  drill('invert',2,'shrug','Pike shoulder shrug',3,floor,'Upper back and shoulders',
   'Use your shoulder blades while keeping the elbows straight.',[
    'Place your hands shoulder-width apart and raise your hips into a pike.',
    'Let your shoulders settle slightly, keeping your head clear of the floor.',
    'Press the floor away to lift through your shoulders. Return slowly.']),
  drill('invert',3,'box','Box pike hold',4,box,'Shoulders and core',
   'Start on a low platform secured against a wall. Never use a loose chair.',[
    'With a coach, place both hands on a non-slip floor and feet on a low, stable box.',
    'Walk your hands toward the box in short steps as your hips rise above your hands. Soften your knees as needed.',
    'Press through straight arms, breathe and hold. Walk your hands out before stepping down.'],'hold'),
  drill('invert',4,'boxPress','Shallow box pike press',4,box,'Shoulders and triceps',
   'Use only after a steady box hold. Keep your head well clear of the floor.',[
    'Set up a box pike with a coach and a secure low platform.',
    'Bend your elbows a little, guiding your head slightly forward without touching down.',
    'Push back to straight arms. Step down before fatigue changes your form.']),
  drill('invert',5,'wallL','Wall L hold',4,wall,'Shoulders, balance and core',
   'Have a qualified coach spot you and practise stepping down first.',[
    'Start on hands and knees facing away from a clear wall, hands about a leg length away.',
    'Keep your palms planted. With your coach spotting, lift your knees and step one foot at a time up the wall to about hip height.',
    'Press tall with hips over hands and legs horizontal. Start the hold once steady. Breathe, then walk your feet down and lower your knees gently.'],'hold'),
  drill('invert',6,'walk','Partial wall walk',14,wall,'Shoulders and core',
   'Move in small steps with a spotter. Stay below vertical and stop well before fatigue.',[
    'Begin in a high plank with your feet at a clear wall and your coach beside you.',
    'Step your feet a little up the wall, then take short hand steps toward it. Keep three points of contact throughout.',
    'Pause at a comfortable angle. Reverse the steps until both feet are back on the floor.']),
  drill('invert',7,'handstand','Wall-supported handstand',5,wall,'Balance, shoulders and core',
   'Use a qualified spotter and a practised exit. Never kick up or put weight on your head.',[
    'Rehearse walking back down with your coach. Clear the wall and surrounding floor.',
    'From a plank with feet at the wall, take small steps up the wall as your hands move closer.',
    'Stop at an angle you can control. Begin the hold once steady, with straight arms, light foot contact and room to breathe.',
    'Exit early by walking your hands away and your feet down with your spotter.'],'hold'),
  drill('invert',8,'line','Standing handstand line',4,'Clear wall','Shoulders and trunk',
   'Keep your ribs down and reach only through a pain-free range.',[
    'Stand tall with your back near a wall and feet slightly forward.',
    'Keep your pelvis steady and raise both arms toward your ears.',
    'Reach tall without arching your back. Lower your arms slowly.'],'warm')
 ]
})()
