// Additional regular gym-free guides. The number is the corresponding branch
// in src/poses-bodyweight.js. Repetitions marked "side" use both side timers.
window.bodyweightMoves = (() => {
 const legs='Legs and hips',core='Push and core',upper='Arms, shoulders and back'
 function movement(code,id,title,category,muscles,level,seconds,met,tip,steps,mode='reps'){
  return {id:'bw_'+id,family:'bodyweight',code,title,category,muscles,level,
   seconds,met,gear:'Bodyweight',equipment:'home',tip,cue:tip,steps,
   each:mode==='side',timed:mode==='hold'}
 }
 return [
  movement(1,'heelBridge','Heel-dig bridge',legs,'Glutes and hamstrings','start',4,3.5,
   'Keep the heels grounded and stop the lift before your back arches.',[
    'Lie on your back with knees bent and feet hip-width apart. Lift the toes so only your heels touch the floor.',
    'Press the heels down and gently draw them toward you without sliding them.',
    'Lift your hips until shoulders, hips and knees line up. Lower slowly, keeping the toes raised.']),
  movement(2,'squatCalf','Squat to calf raise',legs,'Thighs, glutes and calves','start',5,3.8,
   'Stand fully before lifting your heels. Keep both feet flat throughout the squat.',[
    'Start with feet about shoulder-width apart. Reach forward and sit back into a comfortable squat.',
    'Push through your whole feet to stand tall. Pause until you feel steady.',
    'Rise gently onto the balls of both feet. Lower your heels slowly before the next squat.']),
  movement(3,'proneT','Prone T raise',upper,'Upper back and rear shoulders','start',3,2.8,
   'Lift your arms just a few centimetres. Keep the shoulders away from your ears.',[
    'Lie face down with your neck relaxed. Stretch your arms out at shoulder height to form a T, thumbs up.',
    'Draw your shoulder blades gently together to lift both straight arms just off the floor.',
    'Pause, then lower both arms together. Keep your ribs and hips down throughout.']),
  movement(4,'latPull','Prone lat pull',upper,'Upper back, lats and rear shoulders','start',4,2.8,
   'Keep your gaze down and your lower back still as your elbows travel toward your ribs.',[
    'Lie face down with your arms reaching overhead in a comfortable wide V.',
    'Hover your hands slightly and bend both elbows, drawing them down beside your rib cage.',
    'Reach forward slowly, straighten your elbows and relax before the next pull.']),
  movement(5,'hipExtension','All-fours straight leg lift',legs,'Glutes, hamstrings and core','start',3,3.5,
   'Keep both hips facing the floor. Raise the heel only as high as the hip.',[
    'Set hands under your shoulders and knees under your hips. Extend one leg behind you with toes down.',
    'Brace lightly. Lift the straight leg to hip height without lifting your ribs or turning your pelvis.',
    'Touch your toes down slowly. Complete the set with the same leg, then switch.'],'side'),
  movement(6,'kneePlank','Forearm knee plank',core,'Abdominals and shoulders','start',5,2.8,
   'Breathe throughout the hold. Rest if your hips start to sag.',[
    'Start on your knees with your forearms resting on the floor in front of you.',
    'Shift forward until your shoulders sit over your elbows and your shoulders, hips and knees line up.',
    'Gently brace your middle and hold. Ease your hips back to release.'],'hold'),
  movement(7,'singleCalf','Single-leg calf raise',legs,'Calf and ankle stabilizers','regular',3,3.8,
   'Keep your ankle upright. Practise with both feet if your balance feels uncertain.',[
    'Stand tall on a flat floor. Spread your arms and bend one knee to lift that foot behind you.',
    'Press through the ball of your standing foot to raise your heel. Pause at a steady height.',
    'Lower the heel slowly. Finish on this foot, then switch legs.'],'side'),
  movement(8,'shoulderTap','High plank shoulder tap',core,'Core, chest and shoulders','regular',3,3.8,
   'Keep your pelvis level. Widen your stance if your hips turn during the tap.',[
    'Start in a high plank with hands under shoulders and feet a little wider than the hips.',
    'Shift pressure onto one palm. Lift the other hand and tap the opposite shoulder.',
    'Return your hand to its starting spot. Repeat with that hand for this set, then switch hands.'],'side'),
  movement(9,'tabletop','Reverse tabletop lift',legs,'Glutes, hamstrings and shoulders','regular',4,3.8,
   'Use a comfortable hand position and range. Stop if your wrists or shoulders hurt.',[
    'Sit with knees bent, feet flat and palms on the floor a little behind your hips.',
    'Press down through both palms and feet to lift your hips toward a line from shoulders to knees.',
    'Keep your neck comfortable and lower your hips gently back to the floor.']),
  movement(10,'release','Hand-release push-up',core,'Chest, triceps and core','regular',5,3.8,
   'Lift the chest and hips together on the press. Use a knee push-up if your trunk sags.',[
    'Start in a high plank with hands just outside shoulder width. Lower your body under control until your chest rests on the floor.',
    'Briefly lift both hands a little, keeping your neck in line with your spine.',
    'Plant both palms again, brace your trunk and push the floor away to return to a high plank.']),
  movement(11,'sideDip','Side plank hip dip',core,'Obliques, shoulder and outer hip','advanced',3,3.8,
   'Keep the lower shoulder active and your chest facing forward throughout.',[
    'Lie on your side. Stack your feet, place your bottom elbow under your shoulder and rest your top hand on your hip.',
    'Lift into a straight side plank. Lower the hip a short distance without letting it touch down.',
    'Press through the forearm and feet to lift back into line. Finish the set, lower gently and switch sides.'],'side'),
  movement(12,'upDown','Up-down plank',core,'Triceps, shoulders and abdominals','advanced',6,3.8,
   'Use a steady floor and keep your hips quiet. Slow down as you place each forearm.',[
    'Begin in a forearm plank with feet spread for balance and elbows beneath your shoulders.',
    'Plant one palm under its shoulder, then the other. Press into a high plank.',
    'Starting with the same arm, lower one forearm and then the other to finish one rep.',
    'Repeat with the same lead arm for this set, then switch the lead arm.'],'side')
 ]
})()
