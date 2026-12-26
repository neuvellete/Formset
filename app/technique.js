// Seek points are fractions of each rig's full loop, including its return.
// They are teaching poses. The workout clock determines actual hold times.
;(() => {
 'use strict'
 const guides = new Map()
 const add = (id, ...poses) => guides.set(id, poses)
 const rep = (id, setup, effort, finish) => add(id, [0, setup], [.5, effort], [.93, finish])
 const hold = (id, setup, move, check, exit) => add(id, [0, setup], [.15, move], [.5, check], [.98, exit])
 const sides = (id, setup, move, reset, change) => add(id, [0, setup], [.25, move], [.5, reset], [.75, change])

 // Skill sessions have distinct pauses, holds and exit paths.
 add('cal_press',
  [0, 'Set your hands just wider than your shoulders. Brace from head to heels.'],
  [.27, 'Bend your elbows slightly back as your chest and hips descend together.'],
  [.54, 'Pause above the floor. Keep your neck in line with your back.'],
  [.96, 'Press through both palms to return to a straight plank.'])
 add('cal_plus',
  [0, 'Set your hands below your shoulders in a high plank.'],
  [.26, 'Keep your elbows straight. Let your shoulder blades glide slightly together.'],
  [.66, 'Push the floor away to spread your shoulder blades. Keep your hips still.'],
  [.98, 'Ease back to the starting position.'])
 hold('cal_tuck',
  'Lie on your back with knees over hips and shins level.',
  'Press your lower back gently down and lift your shoulder blades.',
  'Reach toward your heels and breathe. Rest your head if your neck strains.',
  'Lower your shoulders gently before your back arches.')
 add('cal_squat',
  [0, 'Plant your feet about shoulder-width apart.'],
  [.27, 'Reach forward and sit down slowly. Let your knees follow your toes.'],
  [.55, 'Pause at a comfortable depth with your heels down.'],
  [.97, 'Press the floor away with both feet and stand tall.'])
 add('cal_swim',
  [0, 'Lie face down with arms overhead. Look at the floor.'],
  [.26, 'Lift your hands just off the floor and sweep your arms out wide.'],
  [.5, 'Reach toward your hips. Keep your ribs and legs down.'],
  [.91, 'Reverse the sweep slowly and rest your hands.'])
 rep('cal_extend',
  'Start tucked, shoulders raised and lower back gently pressed down.',
  'Reach overhead and lengthen both legs. Shorten the reach if your back lifts.',
  'Draw your knees back above your hips and reach toward your heels.')
 rep('cal_single',
  'Secure a sturdy chair against a wall. Stand in front with one foot lifted.',
  'Sit back on the standing leg until you touch the chair. Keep your heel down.',
  'Press through your planted foot to stand. Repeat on the other side after the set.')
 rep('cal_wrist',
  'Kneel on all fours with fingers spread and palms under shoulders.',
  'Shift forward slightly with palms flat. Stop for wrist pain or tingling.',
  'Rock gently back until your shoulders are over your wrists.')
 rep('cal_lean',
  'Lift your hips into a pike. Keep your arms straight and neck long.',
  'Shift forward until your shoulders approach your wrists. Keep hips high.',
  'Push through your palms to shift back into the pike.')
 add('cal_shrug',
  [0, 'Raise your hips into a pike with hands shoulder-width apart.'],
  [.23, 'Let your shoulders settle a little. Keep your elbows straight.'],
  [.66, 'Push the floor away. Keep your head clear of the floor.'],
  [.98, 'Return slowly using just your shoulder blades.'])
 hold('cal_box',
  'With a coach, place your feet on a low, fixed box and hands on a non-slip floor.',
  'Lift your hips toward the space above your hands. Soften your knees as needed.',
  'Press tall through straight arms. Keep breathing and look between your hands.',
  'Walk your hands out before stepping down with your coach.')
 rep('cal_boxPress',
  'Master the hold first. Use a low, secure box and a coach.',
  'Bend your elbows slightly. Guide your head forward, well clear of the floor.',
  'Press back to straight arms. Come down with your coach before you tire.')
 add('cal_wallL',
  [0, 'Rehearse the exit with a coach. Kneel with toes at a clear wall, hands under shoulders.'],
  [.085, 'Press through both palms. Lift your knees and place one foot low on the wall.'],
  [.277, 'Take small steps upward, one foot at a time. Keep both hands planted.'],
  [.5, 'Stop at an L if comfortable. Push tall, hips over hands. Breathe through the hold.'],
  [.73, 'With your coach spotting, step one foot lower while the other stays on the wall.'],
  [1, 'Return both feet to the floor and lower your knees gently.'])
 add('cal_walk',
  [0, 'Practise walking down with your spotter first. Start in a plank, feet at the wall.'],
  [.073, 'Step one foot up at a time. Keep your arms straight and press the floor away.'],
  [.312, 'Take short hand steps toward the wall. Move only one hand or foot at a time.'],
  [.5, 'Pause below vertical at an angle you control. Breathe and keep your head clear.'],
  [.73, 'Reverse the steps with your spotter. Move hands away as you step your feet down.'],
  [1, 'Finish in a stable plank with both feet back on the floor. Rest before repeating.'])
 add('cal_handstand',
  [0, 'Rehearse the exit with a qualified spotter. Begin in a plank, feet at a clear wall.'],
  [.084, 'Step your feet up the wall one at a time. Never kick up.'],
  [.294, 'Step one hand closer while both feet and the other hand stay planted.'],
  [.5, 'Stop where you have control. Press tall, breathe and keep light foot contact.'],
  [.73, 'Exit early with your spotter. Walk hands out and feet down, moving one limb at a time.'],
  [1, 'Plant both feet on the floor. Settle in a plank before lowering your knees.'])
 rep('cal_line',
  'Stand tall with your back near a wall and your feet slightly forward.',
  'Reach up alongside your ears without arching your back. Stay in a pain-free range.',
  'Keep your ribs down as your arms return to your sides.')

 // Squats, lunges and hip hinges.
 add('squat',
  [0, 'Stand with feet about shoulder-width apart. Keep the whole foot planted.'],
  [.25, 'Bend your knees and send your hips back as you reach forward.'],
  [.5, 'Stop at a comfortable depth. Keep heels down and knees in line with toes.'],
  [.93, 'Press through both feet. Raise your hips and chest together.'])
 rep('chairSquat',
  'Set a sturdy chair against a wall. Stand just in front of the seat.',
  'Bend your knees and sit back slowly until you lightly touch the seat.',
  'Press through your feet to stand without rocking forward.')
 rep('sumoSquat',
  'Stand wider than shoulder width with toes turned out slightly.',
  'Lower your hips between your feet. Keep your knees pointing along your toes.',
  'Push through both feet and stand tall.')
 rep('gobletSquat',
  'Cup one end of a light dumbbell in both hands at chest height.',
  'Sit between your hips, keeping heels down and the weight close.',
  'Drive through both feet and bring your chest and hips up together.')
 rep('kbGoblet',
  'Hold the sides of a light kettlebell handle close to your chest.',
  'Squat to a comfortable depth with heels planted and knees following your toes.',
  'Stand tall, keeping the bell close to your chest.')
 rep('bandSquat',
  'Loop a light mini band around your thighs just above your knees.',
  'Maintain gentle outward tension as you sit back. Let knees track over toes.',
  'Push through both feet to stand without letting your knees drift inward.')
 rep('bbFrontSquat',
  'Set rack safeties. Rest a light bar on the front of your shoulders, elbows lifted.',
  'Sit between your feet, keeping your elbows up. Stop if your wrists hurt.',
  'Stand through both feet, keeping the bar on your shoulders.')
 hold('wallSit',
  'Place your back against a wall. Walk your feet slightly forward.',
  'Slide down slowly to a comfortable depth.',
  'Keep your back supported, knees over ankles and feet flat. Keep breathing.',
  'Press through your feet and slide back up.')
 add('forwardLunge',
  [0, 'Stand tall with feet hip-width apart.'],
  [.25, 'Step forward, keeping some width between your feet for balance.'],
  [.5, 'Bend both knees. Let your rear heel lift and keep your front heel down.'],
  [.96, 'Push through your front foot to step back. Alternate legs.'])
 for (const id of ['reverseLunge','dbLunge']) add(id,
  [0, id==='dbLunge'?'Stand with light dumbbells by your sides. Practise without weights first.':'Stand tall with feet hip-width apart.'],
  [.25, 'Step one foot back onto the ball of the foot. Keep your stance hip-width.'],
  [.5, 'Bend both knees, lowering the back knee gently. Keep the front heel down.'],
  [.97, 'Push through the front foot to stand and step in. Alternate legs.'])
 rep('lateralLunge',
  'Set your feet wide with both soles flat.',
  'Bend one knee and sit back over that foot. Keep the other leg long.',
  'Push the floor away to return to center. Repeat on the other side.')
 for (const [id,setup] of [
  ['splitSquat','Stagger your feet hip-width apart. Lift your back heel.'],
  ['dbSplit','Stagger your feet, holding light dumbbells at your sides.'],
  ['kbSplit','Stagger your feet and hold a light bell close to your chest.']
 ]) rep(id,setup,'Lower straight down by bending both knees. Keep your front heel planted.',
  'Straighten both legs without moving your feet. Switch sides after the set.')
 rep('calfRaise',
  'Stand tall beside a stable support. Rest a hand on it if needed.',
  'Rise onto the balls of both feet. Pause with weight spread evenly.',
  'Lower your heels slowly without bouncing.')
 for (const [id,setup,move] of [
  ['warmHinge','Place your hands at your hips and soften your knees.','Slide your hips back more than down. Keep your spine long.'],
  ['goodMorning','Stand with knees soft and hands near your chest.','Fold at the hips, sending them back. Stop before your back rounds.'],
  ['dbRdl','Start with light dumbbells against your thighs and knees soft.','Push your hips back. Keep weights close and stop at a gentle hamstring stretch.'],
  ['bbRdl','Hold a light bar against your thighs with arms long and knees soft.','Hinge back as the bar slides down your legs. Stop before your back rounds.']
 ]) rep(id,setup,move,'Press through your feet and bring your hips forward to stand tall.')
 rep('singleHinge',
  'Balance on one leg with a soft knee. Use a wall for support if needed.',
  'Tip forward at the hip as your free heel reaches back. Keep hips level.',
  'Drive the planted foot down to stand. Change sides after the set.')
 rep('bbDeadlift',
  'Set a light bar over midfoot. Hinge, bend your knees and grip just outside your legs.',
  'Brace and push the floor away. Stand tall with the bar close and arms long.',
  'Send hips back, then bend knees to set the bar down. Use blocks if your back rounds.')
 rep('kbDeadlift',
  'Stand wide over a light bell. Hinge and bend your knees to grip with both hands.',
  'Brace and press the floor away to stand. Keep the bell close and arms long.',
  'Push your hips back and bend your knees to set the bell down gently.')
 add('bw_squatCalf',
  [0, 'Plant your feet about shoulder-width apart.'],
  [.32, 'Squat to a comfortable depth, keeping heels on the floor.'],
  [.65, 'Stand up fully before lifting your heels.'],
  [.82, 'Rise onto the balls of both feet. Lower gently before your next squat.'])

 // Floor work and pushing.
 rep('pushup',
  'Start on palms and toes with hands just wider than shoulders. Brace your middle.',
  'Lower your chest between your hands. Point elbows slightly back, hips in line.',
  'Press the floor away so your chest and hips rise together.')
 rep('closePush',
  'Place your hands just inside shoulder width in a high plank.',
  'Keep your elbows close to your ribs as your chest lowers.',
  'Press through your palms and lift your body in one line.')
 rep('kneePush',
  'Start on hands and knees. Walk hands out until shoulders, hips and knees line up.',
  'Angle your elbows back a little and lower your chest between your hands.',
  'Press up from your palms without letting your hips lag behind.')
 rep('inclinePush',
  'Place hands on a fixed counter or sturdy bench. Step back into a straight line.',
  'Bend your elbows and lower your chest toward the edge. Keep your hips in line.',
  'Push the surface away until your arms straighten.')
 rep('wallPush',
  'Place your palms on a wall at chest height. Step back onto secure footing.',
  'Bend your elbows and let your chest approach the wall. Keep your body straight.',
  'Press through both palms to return to the starting angle.')
 rep('pikePush',
  'Lift your hips into an inverted V. Put weight through your hands and feet.',
  'Bend your elbows and guide your head forward. Stop well above the floor.',
  'Press through both hands to straighten your arms, keeping your hips high.')
 add('bw_release',
  [0, 'Set a high plank with your hands just beyond shoulder width.'],
  [.36, 'Lower your chest, hips and thighs to the floor together.'],
  [.5, 'Lift your palms briefly while your body rests on the floor.'],
  [.94, 'Replant your palms, brace and push your body up as one unit.'])
 hold('plank',
  'Kneel with your elbows directly under your shoulders. Rest on your forearms.',
  'Brace your middle and lift both knees onto your toes.',
  'Keep a straight line from your head to your heels. Breathe steadily.',
  'Lower both knees to the floor before your hips start to sag.')
 hold('sidePlank',
  'Lie on one side with your elbow under your shoulder.',
  'Press your forearm down and lift your hips.',
  'Stack your hips and align your shoulders, hips and ankles. Keep breathing.',
  'Lower your hips gently and change sides.')
 hold('bearHold',
  'Kneel with hands under shoulders, knees under hips and toes tucked.',
  'Brace and raise your knees a few centimeters.',
  'Hold your back steady and breathe. Keep your weight on hands and toes.',
  'Lower both knees gently to the floor.')
 sides('mountainClimber',
  'Start in a high plank. Stack your shoulders above your wrists.',
  'Drive one knee toward your chest without swinging your hips.',
  'Step back into your plank before changing legs.',
  'Bring the other knee forward. Slow down if your hips start to wobble.')
 sides('birdDog',
  'Start on all fours with hands under shoulders and knees under hips.',
  'Reach one arm forward and the opposite heel back. Keep your hips square.',
  'Pause, then bring your hand and knee gently back to the floor.',
  'Repeat with the other arm and leg. Reach long without arching your back.')
 rep('donkeyKick',
  'Set your hands under your shoulders and knees below your hips.',
  'Keep one knee bent and lift that heel until your thigh is in line with your back.',
  'Lower without turning your hips. Change legs after the set.')
 rep('bw_shoulderTap',
  'Set your feet apart in a high plank. Brace your middle.',
  'Shift your weight slightly and touch the opposite shoulder. Keep your hips still.',
  'Replace your palm under your shoulder, then change hands.')
 add('bw_upDown',
  [0, 'Start on your forearms with elbows under your shoulders.'],
  [.2, 'Plant one palm beneath that shoulder. Keep your hips facing down.'],
  [.47, 'Plant your other palm and press into a high plank.'],
  [.89, 'Return to your forearms one at a time. Alternate the leading hand.'])
 rep('bridge',
  'Lie on your back with knees bent, feet flat and arms at your sides.',
  'Press through both feet. Lift until shoulders, hips and knees line up.',
  'Lower your hips gently with your feet still planted.')
 rep('singleBridge',
  'Lie on your back with one foot flat. Extend your other leg.',
  'Push through the planted foot to lift your hips. Keep your pelvis level.',
  'Lower slowly, keeping your free leg long. Repeat on the other side.')
 rep('dbBridge',
  'Lie with knees bent and feet flat. Secure a light padded dumbbell over your hip crease.',
  'Hold the weight steady with both hands. Press through your feet and lift your hips.',
  'Lower slowly, avoiding a back arch. Keep both hands on the weight.')
 rep('crunch',
  'Lie on your back with feet flat and knees bent. Relax your neck.',
  'Breathe out and curl your shoulder blades up. Reach toward your knees.',
  'Lower gently. Keep your lower back down and leave space beneath your chin.')
 rep('reverseCrunch',
  'Lie on your back with knees bent above your hips.',
  'Breathe out and lift your tailbone slightly. Bring knees toward ribs without swinging.',
  'Uncurl slowly until your knees are above your hips again.')
 rep('legRaise',
  'Lie on your back with legs pointing up and knees soft.',
  'Lower both legs together. Stop before your lower back begins to arch.',
  'Raise your legs together without using momentum.')
 sides('deadBug',
  'Lie on your back with knees over hips, shins level and arms reaching up.',
  'Extend one leg as the opposite arm reaches overhead. Keep your lower back down.',
  'Bring your knee over your hip and your hand over your shoulder.',
  'Repeat on the other side. Shorten the reach if your back lifts.')
 sides('heelTap',
  'Lie on your back with hips and knees bent to right angles.',
  'Lower one heel toward the floor while keeping that knee bent.',
  'Bring the knee back over the hip. Keep your lower back down.',
  'Repeat on the other side. Use a smaller movement if necessary.')

 // Freestanding weights, cables and machines.
 for (const [id,setup] of [
  ['dbCurl','Stand tall with light dumbbells at your sides and palms facing forward.'],
  ['dbHammerCurl','Hold light dumbbells with palms facing your thighs. Keep thumbs up.'],
  ['bbCurl','Hold a light bar with palms up and hands about shoulder-width apart.'],
  ['kbCurl','Hold the sides of a light kettlebell handle in both hands, wrists straight.'],
  ['bandCurl','Check the band for tears. Stand on its center in shoes, one end in each hand.']
 ]) rep(id,setup,'Bend your elbows to curl up. Keep your upper arms by your ribs.',
  'Lower slowly without swinging or leaning back.')
 rep('dbFloorPress',
  'Lie on your back with feet flat and light dumbbells above your chest.',
  'Lower until upper arms gently meet the floor. Keep wrists over elbows.',
  'Press both weights up over your chest without bouncing off the floor.')
 rep('dbPress',
  'Stand with weights by your shoulders and wrists over your elbows.',
  'Press overhead, keeping ribs over hips. Stop before your back arches.',
  'Lower slowly to shoulder height with wrists straight.')
 rep('dbLateralRaise',
  'Stand tall with light dumbbells at your sides and elbows soft.',
  'Raise both arms out to your sides, stopping around shoulder height.',
  'Lower slowly without shrugging or swinging.')
 rep('dbFrontRaise',
  'Stand tall with light dumbbells in front of your thighs.',
  'Raise both arms forward to shoulder height without leaning back.',
  'Lower slowly, keeping your wrists straight.')
 for (const [id,setup] of [
  ['dbRow','Hinge with a long back. Let the weights hang below your shoulders.'],
  ['bbRow','Hinge with knees soft and a light bar hanging just below your knees.']
 ]) rep(id,setup,'Draw your elbows back. Pull toward your lower ribs with your torso still.',
  'Lower slowly, keeping your back at the same angle.')
 rep('kbRow',
  'Stagger your feet and hinge. Brace one hand on a stable bench.',
  'Draw the bell toward your lower ribs. Keep hips level and chest facing down.',
  'Lower with control. Switch arms after the set.')
 rep('seatedRow',
  'Sit tall with your feet braced. Reach forward for the handles.',
  'Draw your elbows back toward your lower ribs. Keep your shoulders down.',
  'Straighten your arms gently without rocking forward.')
 rep('pulldown',
  'Secure your thighs. Grip the bar slightly wider than shoulder width.',
  'Pull elbows down toward your sides. Bring the bar toward your upper chest.',
  'Let the bar rise slowly, keeping your torso steady.')
 rep('chestPress',
  'Adjust the seat until the handles are near mid-chest. Rest against the pad.',
  'Press forward with wrists straight and shoulders against the pad.',
  'Bring the handles back slowly. Keep your shoulders comfortable.')
 rep('shoulderPress',
  'Sit against the pad with handles around shoulder height.',
  'Press upward with ribs down and your back supported.',
  'Return slowly to shoulder height without letting the weights slam.')
 rep('legPress',
  'Adjust the seat and plant both feet shoulder-width apart on the platform.',
  'Press through both feet. Keep your hips on the seat and your knees slightly soft.',
  'Bend your knees slowly. Stop before your hips roll off the pad.')

 // Rhythmic movements.
 add('jumpingJack',
  [0, 'Stand with feet close together, arms down and knees soft.'],
  [.25, 'Hop your feet apart as you sweep both arms out and up.'],
  [.5, 'Land softly in a wider stance with a slight bend in your knees.'],
  [.96, 'Hop your feet together as your arms come down. Use step jacks for less impact.'])
 sides('stepJack',
  'Stand tall with relaxed shoulders and knees slightly bent.',
  'Step one foot out as both arms sweep up.',
  'Bring the foot in as your arms lower.',
  'Repeat on the other side. Keep one foot on the floor throughout.')
 for (const id of ['march','warmMarch']) sides(id,
  'Stand tall and relax your shoulders.',
  'Raise one knee comfortably as your opposite arm swings forward.',
  'Place your foot down gently under your hip.',
  'Lift the other knee. Maintain a steady pace that lets you talk.')
 sides('highKnees',
  'Jog lightly in place with elbows bent.',
  'Drive one knee toward hip height as your opposite arm swings forward.',
  'Switch feet with a quick, light step under your hips.',
  'Raise the other knee. Slow to a march for less impact.')
 sides('skaterStep',
  'Stand tall with your knees soft.',
  'Step to the side and tap the free foot diagonally behind you.',
  'Return through the center with control.',
  'Shift to the other side. Keep your supporting knee in line with your toes.')

 // Balance, resistance and additional gym work.
 add('bandSideStep',
  [0, 'Check the band, then place it just above your knees. Hold a shallow squat.'],
  [.25, 'Step sideways with toes forward and knees in line with your toes.'],
  [.5, 'Bring your other foot in without losing band tension.'],
  [.75, 'Travel back the other way, staying at the same height.'])
 rep('sideLegRaise',
  'Stand beside a wall with one hand on it for balance.',
  'Raise the outside leg sideways. Keep your pelvis level and toes facing forward.',
  'Lower slowly. Turn around and repeat on the other side.')
 rep('hamCurl',
  'Stand facing a wall and steady yourself with your hands.',
  'Bend one knee to lift the heel toward your seat. Keep your thighs side by side.',
  'Lower the foot slowly. Switch legs after your set.')
 hold('calfStretch',
  'Face a wall, hands supported and one foot behind you.',
  'Bend your front knee as your body moves forward.',
  'Keep your rear heel down and toes forward. Hold a gentle stretch without bouncing.',
  'Ease back and repeat with the other foot behind.')
 rep('bandPress',
  'Check the band and secure it to a rated chest-high anchor behind you. Stagger feet.',
  'Press both hands forward from your chest with straight wrists.',
  'Let your hands come back slowly while keeping your torso steady.')
 rep('bandRow',
  'Check the band and chest-high anchor. Face it with staggered feet and arms long.',
  'Bring hands toward your lower ribs. Keep elbows close and torso still.',
  'Straighten both arms slowly without letting the band snap back.')
 rep('bandPullApart',
  'Check the band. Hold it at chest height, hands just beyond shoulder width.',
  'Open your arms until the band nears your chest. Keep elbows soft and shoulders down.',
  'Bring your arms forward slowly, keeping control of the band.')
 rep('calfPress',
  'Set the pad just above your knees. Plant the balls of your feet on the platform.',
  'Release the safety as instructed. Lift your heels without bouncing.',
  'Lower your heels slowly. Re-engage the safety before standing.')
 rep('pecDeck',
  'Adjust handles to chest height. Sit back against the pad with elbows soft.',
  'Sweep the handles together in front of your chest.',
  'Open slowly. Stop when your upper arms line up with your torso.')
 rep('legCurl',
  'Align knees with the pivot. Secure the thigh pad and place the roller above your heels.',
  'Curl your heels down and back without lifting your hips.',
  'Slowly return to the start, keeping your thighs secured.')
 rep('legExtension',
  'Line knees up with the pivot. Set the pad across your lower shins.',
  'Raise the pad until your knees are almost straight. Keep your back supported.',
  'Lower slowly without letting the weight stack slam.')
 rep('cablePullThrough',
  'Face away from a low pulley. Hold the rope between your legs.',
  'Soften your knees and push your hips back. Keep your arms long and spine neutral.',
  'Drive through both feet to stand tall. Let the rope follow your hips.')
 rep('pallof',
  'Stand side-on to a chest-high cable. Hold the handle close with both hands.',
  'Press straight forward. Pause without letting the cable turn your chest.',
  'Draw both hands back to your chest. Turn around for the other side.')
 for (const [id,setup] of [
  ['bbShrug','Hold a light bar in front of your thighs with your arms long.'],
  ['dbShrug','Stand tall with a light weight in each hand at your sides.']
 ]) rep(id,setup,'Raise both shoulders straight toward your ears. Keep your head still.',
  'Lower slowly. Avoid rolling your shoulders or bending your elbows.')
 rep('dbKickback',
  'Hinge forward with light weights. Draw your elbows back alongside your ribs.',
  'Straighten your arms behind you without moving your upper arms.',
  'Keep your back long as you slowly bend both elbows.')
 rep('dbOverheadExtension',
  'Sit on a stable chair and hold one light weight overhead.',
  'Keep your upper arm beside your ear and bend the elbow to lower the weight behind you.',
  'Straighten the arm in a comfortable range. Repeat on the other side.')
 rep('dbReverseFly',
  'Hinge forward with your back long. Let light weights hang below your shoulders.',
  'Sweep your arms apart with elbows soft. Stop around shoulder height.',
  'Lower slowly toward the floor without swinging.')
 for (const [id,setup] of [
  ['ref_Pullups','Use a secure bar. Grip slightly wider than shoulders with palms facing away.'],
  ['ref_Chin_Up','Use a secure bar. Grip about shoulder-width apart with palms facing you.']
 ]) add(id,
  [0,setup],
  [.25,'Brace and pull elbows toward your ribs. Keep legs quiet.'],
  [.5,'Rise until your chin clears the bar if comfortable. Keep your neck long.'],
  [.95,'Lower smoothly until your arms are long. Step down using a stable platform.'])

 // Supported floor exercises.
 sides('flutterKick',
  'Lie on your back with arms by your sides. Lift both legs.',
  'Raise one leg slightly as the other lowers, moving from your hips.',
  'Pass through the middle with your lower back gently pressed down.',
  'Reverse the kick. Keep both legs higher if your back starts to arch.')
 for (const [id,setup] of [
  ['proneY','Lie face down with your forehead supported and arms in a Y, thumbs up.'],
  ['proneW','Lie face down and bend both elbows to form a W. Relax your neck.'],
  ['bw_proneT','Lie face down with both arms out at shoulder height in a T.']
 ]) rep(id,setup,'Lift your arms just a few centimeters. Keep your shoulders away from your ears.',
  'Pause, then gently lower both arms. Keep your neck relaxed.')
 rep('reverseAngel',
  'Lie face down, arms hovering beside your hips.',
  'Sweep your arms out wide toward overhead. Stay within a comfortable range.',
  'Reverse the arc slowly while keeping your legs and ribs down.')
 rep('bw_heelBridge',
  'Lie on your back with bent knees and heels planted. Lift the fronts of your feet.',
  'Press through your heels to lift your hips. Stop before your back arches.',
  'Lower gently while keeping both heels grounded.')
 rep('bw_latPull',
  'Lie face down with your arms reaching overhead. Keep your gaze down.',
  'Hover your hands and draw both elbows back toward your ribs.',
  'Reach forward again without arching your back.')
 rep('bw_hipExtension',
  'Start on all fours. Stretch one leg back with the toes touching down.',
  'Keep hips facing the floor as you raise the straight leg to hip height.',
  'Lower gently and repeat. Switch legs after the set.')
 hold('bw_kneePlank',
  'Rest on your knees and forearms. Keep your elbows shoulder-width apart.',
  'Move forward until your shoulders are above your elbows.',
  'Brace and breathe with shoulders, hips and knees in one line.',
  'Ease back to rest before your hips sag.')
 rep('bw_singleCalf',
  'Stand on one foot near a stable support. Use both feet if balance is difficult.',
  'Raise your heel and balance on the ball of your foot. Keep the ankle upright.',
  'Lower slowly. Repeat on the other leg.')
 rep('bw_tabletop',
  'Sit with knees bent, feet flat and hands behind you in a comfortable position.',
  'Press through your palms and feet to raise your hips. Stop for wrist or shoulder pain.',
  'Lower slowly, keeping your neck comfortable.')
 rep('bw_sideDip',
  'Set your elbow under your shoulder and lift into a side plank.',
  'Dip your hips a short distance. Press through your forearm and keep hips stacked.',
  'Return to a straight line. Repeat on the other side after your set.')

 // Warm-ups, walking and carries.
 sides('sideBend',
  'Stand with feet slightly wider than your hips.',
  'Slide one hand down the outside of your thigh with your chest facing forward.',
  'Stand tall with your weight shared evenly across both feet.',
  'Repeat on the other side. Keep both feet planted.')
 sides('armSwings',
  'Stand tall. Soften your elbows and relax your shoulders.',
  'Swing one arm forward as the other reaches back.',
  'Let both arms pass your sides smoothly.',
  'Swap the reach, keeping your movements comfortable.')
 sides('crossKnee',
  'Stand tall with your feet about hip-width apart.',
  'Lift one knee and reach across with your opposite hand.',
  'Place your foot down and steady yourself.',
  'Change sides. Only raise your knee as high as you can balance.')
 sides('sideReach',
  'Start with feet under hips and knees soft.',
  'Step to one side as the opposite arm reaches across your chest.',
  'Bring your foot back in and lower your arm.',
  'Change sides, reaching at shoulder height.')
 add('shoulderRoll',
  [0,'Stand tall with your arms hanging loosely.'],
  [.23,'Roll both shoulders forward and up, keeping your head still.'],
  [.5,'Sweep back and down to finish the circle.'],
  [.75,'Reverse direction with small, smooth movements.'])
 add('armCircles',
  [0,'Hold your arms out to your sides around shoulder height.'],
  [.25,'Trace small circles in the air with both hands. Keep your shoulders relaxed.'],
  [.72,'Reverse direction without forcing your shoulders.'])
 sides('fastFeet',
  'Soften your knees and lean forward slightly.',
  'Take one short, low step in place.',
  'Change feet quickly with light, quiet steps.',
  'Repeat on the other side. Slow down if you lose control.')
 for (const [id,setup,walk,finish] of [
  ['easyWalk','Keep your head up, shoulders loose and steps short.','Let your arms swing naturally as you step.','Roll gently through the opposite foot at a comfortable pace.'],
  ['inclineWalk','Attach the safety clip. Start the treadmill slowly at a gentle incline.','Keep your gaze ahead and take a short step.','Repeat with the other foot, matching the belt at an easy pace.'],
  ['dbCarry','Stand tall with a light weight beside each thigh.','Take short steps without swaying. Keep the weights close.','Continue with even steps. Set the weights down carefully after the walk.'],
  ['kbCarry','Hold a light bell beside one thigh with shoulders level.','Take small steps without leaning to either side.','After the walk, set the bell down safely and switch hands.']
 ]) add(id,[0,setup],[.25,walk],[.75,finish])
 add('bike',
  [0,'Set the seat so your knee stays slightly bent at the bottom of the stroke.'],
  [.25,'Hold the bars lightly. Begin pedaling against low resistance.'],
  [.5,'Keep your knees tracking forward as the opposite pedal moves down.'],
  [.75,'Continue in smooth circles without rocking your hips.'])

 // Mobility and low-impact conditioning.
 rep('flex_angel',
  'Lie on your back with arms beside you. Keep your lower ribs relaxed.',
  'Sweep both arms wide toward your ears. Let your wrists float if needed.',
  'Reverse slowly before your back begins to arch.')
 rep('flex_goalpost',
  'Stand tall with your arms bent like goalposts and chin level.',
  'Slide your hands up into a wide V. Keep shoulders away from your ears.',
  'Bend the elbows and return to the goalpost position.')
 rep('flex_prayer',
  'Bring your palms gently together at chest height with fingers up.',
  'Lower both hands a little. Stop for pain or tingling.',
  'Raise your palms back to chest level, keeping shoulders relaxed.')
 rep('flex_ankles',
  'Sit with legs out and heels down. Draw toes toward your shins.',
  'Point your toes gently away from you with knees relaxed.',
  'Draw your toes back without lifting your heels.')
 rep('flex_rock',
  'Start on all fours with hands under shoulders and knees under hips.',
  'Keep your palms down and ease your hips toward your heels. Stop before any pinching.',
  'Rock forward gently with a long spine.')
 sides('flex_weight',
  'Stand with feet apart and both soles flat. Use a wall for balance if needed.',
  'Shift your weight onto one leg, leaving both feet planted.',
  'Move smoothly through the middle.',
  'Shift your weight to the opposite leg without lifting your feet.')
 sides('flex_balance',
  'Stand near a wall and soften your knees.',
  'Tap one heel just ahead of you, toes up.',
  'Bring the foot back and steady yourself.',
  'Repeat with the other heel. Use short taps.')
 rep('flex_slide',
  'Lie on your back with both legs extended and heels down.',
  'Slide one heel toward your hips. Keep your pelvis and other leg still.',
  'Slide your heel back out along the floor. Switch sides after the set.')
 rep('flex_kneel',
  'Kneel on a padded surface with one foot flat in front of you.',
  'Glide forward slightly with your knee following the middle toes and heel down.',
  'Ease back from the gentle stretch. Switch legs after your set.')
 rep('flex_arc',
  'Sit cross-legged with one hand resting on the floor beside you.',
  'Sweep your other arm up. Lean toward the supporting hand, keeping both hips down.',
  'Come upright slowly. Repeat on the other side.')
 add('flex_swing',
  [0,'Stagger your feet, hinge forward and support one hand on your thigh.'],
  [.25,'Let your free arm swing gently forward, clear of your knee.'],
  [.75,'Let the arm swing back. Keep the arc small and switch arms after the set.'])
 add('flex_toe',
  [0,'Stand near a wall for support. Shift weight to one foot with a soft knee.'],
  [1/6,'Tap the other foot a short distance forward, then bring it back.'],
  [.5,'Tap out to the side and return through the middle.'],
  [5/6,'Tap diagonally back and reset. Switch feet after the set.'])
 for (const [id,setup,move,reset] of [
  ['cv_heelDig','Stand with feet below hips and arms reaching in front.',
   'Tap one heel ahead, toes up, while pulling both elbows toward your ribs.',
   'Bring that foot back and reach forward with both hands.'],
  ['cv_sideTap','Stand with feet hip-width apart and knees soft.',
   'Keep your pelvis level. Shift onto one foot and tap the other toes to the side.',
   'Return the tapping foot to the middle.'],
  ['cv_backTap','Stand tall and clear the space behind you.',
   'Tap one foot back as you raise both arms. Keep the front heel planted.',
   'Lower your arms and step back in.'],
  ['cv_slip','Stand with feet wide, hands up and knees soft.',
   'Bend your knees slightly and shift your shoulders to one side. Keep feet planted.',
   'Move through center with your neck relaxed.'],
  ['cv_kick','Stand tall with open space in front of you.',
   'Lift one knee and extend into a low kick. Keep your knee soft.',
   'Bend the knee again and place your foot under you.'],
  ['cv_buttKick','Start jogging lightly in place.',
   'Bend one knee to lift the heel behind you. Swing your opposite arm forward.',
   'Switch feet with a soft step under your hips.']
 ]) sides(id,setup,move,reset,'Repeat on the other side at a pace you can control.')
 add('cv_doubleStep',
  [0,'Clear room for two steps on either side. Keep your toes forward.'],
  [.125,'Step to one side and bring the other foot in.'],
  [.5,'Repeat once more in the same direction with feet uncrossed.'],
  [.625,'Reverse the pattern for two steps, leading with your other foot.'])
 add('cv_vStep',
  [0,'Stand with feet close and space in front.'],
  [.125,'Step diagonally forward with one foot.'],
  [.25,'Step out with the other foot to make a wide V. Stay facing forward.'],
  [.5,'Take two steps back to your narrow stance. Switch the leading foot.'])
 add('cv_line',
  [0,'Stand just behind a line on a clear, non-slip floor. Soften your knees.'],
  [.25,'Hop a short distance forward over the line with both feet.'],
  [.5,'Land quietly with knees tracking over toes.'],
  [.75,'Hop back the same way. Step across for less impact.'])
 rep('cv_seal',
  'Start with feet close and arms reaching forward at shoulder height.',
  'Hop your feet wider and open your arms to the sides. Land softly.',
  'Hop back in as your arms come together. Step instead for less impact.')
 add('cv_pogo',
  [0,'Stand on a flat, non-slip surface and soften your knees.'],
  [.25,'Push gently through the balls of both feet for a small vertical bounce.'],
  [.5,'Land softly with knees unlocked. Use slow calf raises for less impact.'])
 add('cv_ski',
  [0,'Clear space on both sides. Bend your knees and hips a little.'],
  [.25,'Spring a short distance sideways with both feet. Swing your bent arms forward.'],
  [.5,'Land softly with both knees aligned over your toes.'],
  [.75,'Hop back with control. Use side steps for less impact.'])

 window.poseSteps = d => guides.get(d.id) || null
})()
