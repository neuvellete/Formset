// Equipment-free conditioning. One timer covers both directions or sides.
// These MET values are broad effort estimates for the workout summary.
window.cardioMoves = (() => {
  function drill(code,id,title,seconds,level,met,muscles,steps,tip){
    return {id:'cv_'+id,family:'cardio',code,title,seconds,level,met,muscles,steps,tip,
      cue:steps[1],category:'Warm-up and cardio',gear:'Bodyweight',equipment:'home',timed:true,each:false}
  }
  return [
    drill(1,'heelDig','Heel digs with rows',2.5,'start',3.8,'Shins, thighs and upper back',[
      'Stand with feet under your hips and reach both hands forward at chest height.',
      'Tap one heel in front with toes up as you pull both elbows back alongside your ribs.',
      'Step back to center and reach forward again. Alternate heels at a comfortable pace.'
    ],'Keep most of your weight on the standing leg and tap lightly with a soft knee.'),
    drill(2,'sideTap','Alternating side toe taps',2.5,'start',3.8,'Outer hips, thighs and calves',[
      'Stand with feet hip-width apart, hands on your hips and knees soft.',
      'Shift your weight over one foot and tap the other toes out to the side.',
      'Bring the foot back underneath you and switch sides. Keep a steady rhythm.'
    ],'Keep your pelvis level. Shorten the tap if you need to lean to reach.'),
    drill(3,'backTap','Step-back overhead reach',3,'start',3.8,'Shoulders, hips and calves',[
      'Stand tall with space behind you and arms relaxed by your sides.',
      'Tap one foot behind you on its toes while sweeping both hands up in front of you.',
      'Lower your arms and bring the foot back. Step back with the other foot on the next reach.'
    ],'Keep your front heel down and ribs over your hips. Stop the reach where your shoulders feel comfortable.'),
    drill(4,'doubleStep','Double side step',4,'start',3.8,'Hips, thighs and calves',[
      'Clear room for two short steps on each side. Face forward with soft knees.',
      'Step right, bring the left foot in and repeat once more to the right.',
      'Lead with your left foot for two steps back. Keep your elbows bent and let your arms swing.'
    ],'Move your feet one at a time without crossing them. Keep your toes facing forward.'),
    drill(5,'slip','Boxer slips',2.5,'start',3.8,'Thighs, hips and core',[
      'Stand a little wider than your hips with soft knees and loose fists near your cheeks.',
      'Bend your knees slightly and shift your shoulders a little to one side of an imaginary center line.',
      'Return to the middle and repeat to the other side, keeping your eyes forward.'
    ],'Keep your hands up and feet planted. Move from your hips and knees without jerking your neck.'),
    drill(6,'vStep','V-step',4,'start',3.8,'Hips, thighs and calves',[
      'Stand with your feet close under you. Imagine a V opening out on the floor ahead.',
      'Step one foot forward and out, then the other. Take two small steps back to your narrow stance.',
      'Repeat leading with the opposite foot. Let your arms swing naturally.'
    ],'Stay facing forward. Walk the pattern slowly before picking up speed.'),
    drill(7,'kick','Alternating low kicks',2.7,'start',3.8,'Front thighs, hip flexors and core',[
      'Clear the space ahead. Stand tall with elbows bent and knees relaxed.',
      'Raise one knee a little, then extend the lower leg into a low, controlled kick.',
      'Bend the knee again and put the foot down before kicking with the other leg.'
    ],'Keep the kick below hip height. Avoid snapping the knee straight or leaning back.'),
    drill(8,'line','Forward-back line hops',1.8,'regular',6,'Calves, thighs and ankles',[
      'On a non-slip floor, imagine a line just in front of both feet. Bend your knees slightly.',
      'Hop forward over the line with both feet. Land quietly and let your ankles, knees and hips bend.',
      'Make a small hop back to the starting side and repeat with control.'
    ],'Keep the hops short and knees aligned with your toes. Step over the line instead for less impact.'),
    drill(9,'buttKick','Jogging heel kicks',1.5,'regular',6,'Hamstrings, calves and hips',[
      'Start with a light jog in place, elbows bent and shoulders loose.',
      'Bend one knee to lift the heel behind you as the opposite arm swings forward.',
      'Land lightly under your hips and alternate legs without trying to touch your glutes.'
    ],'Keep your knees pointing down. Try alternating standing curls if jogging feels too intense.'),
    drill(10,'seal','Seal jacks',2,'regular',7.5,'Calves, hips, chest and shoulders',[
      'Stand with your feet close together and arms reaching forward at chest height.',
      'Hop both feet wider as you open your arms out to the sides at shoulder height.',
      'Hop back in, bringing your palms toward each other in front. Soften both landings.'
    ],'Keep your arms below any uncomfortable range. Step one foot out at a time for a quieter version.'),
    drill(11,'pogo','Pogo hops',1.5,'regular',6,'Calves and ankles',[
      'Stand on a level, non-slip surface with feet hip-width apart and hands on your hips.',
      'Push gently through the balls of both feet to bounce a few centimeters straight up.',
      'Land softly with a small bend in your knees. Let your heels settle and repeat in place.'
    ],'Keep the bounce small and your knees unlocked. Use slow calf raises for a no-jump alternative.'),
    drill(12,'ski','Skier jumps',2,'advanced',7.5,'Thighs, glutes, calves and core',[
      'Clear the space on both sides. Start with feet close together, hips slightly back and knees soft.',
      'Spring a short distance sideways with both feet and swing your bent arms forward.',
      'Land on both feet, bending at your hips and knees. Regain balance and jump back the other way.'
    ],'Keep knees in line with toes. Stop if you cannot control each landing. Use side steps for less impact.')
  ]
})()
