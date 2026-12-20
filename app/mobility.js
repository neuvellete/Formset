// Gentle, equipment-free mobility guides. The timer handles both sides
// separately when a guide demonstrates a single side.
window.mobilityMoves = (() => {
  function guide(code, key, title, muscles, seconds, each, tip, steps) {
    const cue = steps[1]
    if (each) steps.push('Switch sides and repeat at the same easy pace.')
    return { id:'flex_'+key, family:'mobility', code, title, gear:'Bodyweight',
      equipment:'home', level:'start', category:'Mobility', muscles,
      seconds, each, timed:true, met:2.3, tip, cue, steps }
  }
  return [
    guide(1, 'angel', 'Supine floor angel', 'Chest and shoulders', 5, false,
      'Keep your lower ribs relaxed. Your wrists can float above the floor.', [
        'Lie on your back with your legs long and palms facing up near your hips.',
        'Sweep both arms out to the sides and toward your ears in a wide arc.',
        'Stop before your back arches. Slowly sweep your arms down again.'
      ]),
    guide(2, 'goalpost', 'Standing goalpost slides', 'Shoulders and upper back', 4, false,
      'Keep your chin level and avoid shrugging toward your ears.', [
        'Stand tall. Raise your elbows out to the sides and point your forearms up like goalposts.',
        'Slide your hands higher in a wide V, gradually straightening your elbows.',
        'Return to the goalpost position with control. Keep the movement comfortable.'
      ]),
    guide(3, 'prayer', 'Prayer wrist glide', 'Wrists and forearms', 4, false,
      'Use light contact between the palms. Stop if you feel tingling or pain.', [
        'Stand tall and place your palms together in front of your chest, fingertips pointing up.',
        'Lower both hands a little while keeping your palms together and your shoulders relaxed.',
        'Pause at a mild forearm stretch. Bring your hands back up slowly.'
      ]),
    guide(4, 'ankles', 'Seated ankle pumps', 'Ankles, calves and shins', 3, false,
      'Keep your knees relaxed and move only as far as your ankles allow.', [
        'Sit on the floor with both legs forward and your hands behind you for support.',
        'Draw both sets of toes toward your shins, keeping your heels down.',
        'Point your toes away gently and repeat without bouncing.'
      ]),
    guide(5, 'rock', 'All-fours hip rock-back', 'Hips and back', 4, false,
      'Keep your spine long. Shorten the movement if your hips pinch.', [
        'Start on hands and knees with your palms under your shoulders and knees under your hips.',
        'Keep your hands planted as you ease your hips back toward your heels.',
        'Pause before your back rounds, then glide forward to the starting position.'
      ]),
    guide(6, 'weight', 'Side-to-side weight shift', 'Hips, ankles and balance', 5, false,
      'Keep both feet flat. Use a wall for balance if needed.', [
        'Stand with feet a little wider than your hips. Soften both knees and open your arms slightly.',
        'Shift your weight slowly onto one foot while the other foot stays on the ground.',
        'Return through the middle and shift to the other foot. Keep your chest upright.'
      ]),
    guide(7, 'balance', 'Alternating heel taps', 'Ankles, shins and balance', 4, false,
      'Use short taps near a wall. Steady yourself before changing feet.', [
        'Stand with your feet hip-width apart and your knees soft.',
        'Reach one foot a short distance forward and touch your heel down with the toes up.',
        'Bring that foot back under you. Repeat on the other side and continue alternating.'
      ]),
    guide(8, 'slide', 'Supine heel slide', 'Knees and hips', 4, true,
      'Keep your pelvis still and your heel in contact with the floor.', [
        'Lie on your back with both legs long and your arms beside you.',
        'Slide one heel toward your hips, bending your knee while the other leg stays still.',
        'Gently slide your heel back out. Stop short of locking your knee.'
      ]),
    guide(9, 'kneel', 'Half-kneeling ankle glide', 'Ankles and calves', 4, true,
      'Keep the front heel down and the knee in line with the middle toes.', [
        'Kneel on a comfortable surface. Put one foot flat in front with your knee over the ankle.',
        'Glide your hips and front knee forward a little while keeping the front foot flat.',
        'Pause at a gentle calf stretch and move back. Use a shorter glide if needed.'
      ]),
    guide(10, 'arc', 'Seated side arc', 'Side body, shoulders and ribs', 5, true,
      'Keep both sitting bones grounded. Shorten the reach if your shoulder feels tight.', [
        'Sit cross-legged on the floor. Rest one hand on the floor beside you.',
        'Sweep the other arm up and lean gently toward your supporting hand.',
        'Breathe into your raised side. Sit tall again and lower your arm with control.'
      ]),
    guide(11, 'swing', 'Standing arm pendulum', 'Shoulders and upper back', 3, true,
      'Keep the swing small and easy. Let the arm hang without forcing the shoulder.', [
        'Stagger your feet and soften your knees. Hinge at the hips and rest one hand on your front thigh.',
        'Let your free arm hang clear of your knee and swing it gently forward and back in a small arc.',
        'Slow the swing to a stop before standing up again.'
      ]),
    guide(12, 'toe', 'Three-point toe taps', 'Hips, ankles and balance', 6, true,
      'Keep your standing knee soft. Use a wall for balance and shorten the taps if needed.', [
        'Stand tall and shift most of your weight onto one foot. Extend your arms slightly for balance.',
        'Tap the other foot a short distance forward, out to the side, then diagonally back.',
        'Return that foot under your hip after each tap. Keep your torso upright throughout.'
      ])
  ]
})()
