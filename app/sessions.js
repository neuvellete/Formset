// Curated sessions share Formset's exercise IDs, demonstrations and workout player.
;(() => {
  'use strict'
  const skills = ['start', 'regular', 'advanced']
  const goals = ['strength', 'muscle', 'lean', 'endurance']
  const full = 'Full body', upper = 'Upper body', lower = 'Lower body'
  const core = 'Core', cardio = 'Cardio', mobility = 'Mobility'
  const sessions = []
  const groups = new Map()
  const words = ids => new Set(ids.split(' '))
  const holds = words('bearHold sidePlank wallSit plank flutterKick')
  const pace = words('highKnees fastFeet jumpingJack skaterStep mountainClimber stepJack crossKnee sideReach')
  const steady = words('bike inclineWalk march')
  const carry = words('kbCarry dbCarry')
  const technical = words('bbFrontSquat bbDeadlift bbRdl bbRow closePush pikePush')
  const mainLifts = words('gobletSquat dbFloorPress dbPress dbRow dbRdl dbLunge dbSplit dbBridge kbGoblet kbDeadlift kbSplit kbRow bandSquat bandPress bandRow chestPress seatedRow pulldown shoulderPress legPress cablePullThrough pushup splitSquat reverseLunge squat sumoSquat')
  const strengthWork = new Set([...mainLifts, ...technical])
  const support = words('wallPush inclinePush chairSquat wallSit sideLegRaise hamCurl calfRaise calfStretch')
  const cues = {
    [full]: 'Keep the last rep as smooth as the first. Pause to reset between movements.',
    [upper]: 'Move your shoulders through a comfortable range. Keep your neck relaxed.',
    [lower]: 'Use a stable stance and a comfortable depth. Slow down as you lower.',
    [core]: 'Breathe through each rep or hold. Stop the set if your back starts to arch.',
    [cardio]: 'Settle into a pace that lets you speak in short sentences. Slow down between efforts.',
    [mobility]: 'Move slowly through a comfortable range and avoid forcing a stretch.'
  }
  const gearCue = {
    db: 'Use light dumbbells you can set down safely.',
    gym: 'Adjust each seat and pad before adding resistance.',
    bands: 'Check the band for tears and keep it away from your face.',
    kb: 'Start with a light bell and clear a path around you.',
    barbell: 'Learn the lifts with a coach and a light training bar. Avoid maximal loads.',
    full: 'Set up each station before lifting. Get coaching for unfamiliar lifts.'
  }

  function setupNote(type, ids) {
    if (type === 'home') return ids.some(id => support.has(id))
      ? 'Check the exercise guides for a stable support.'
      : 'No equipment needed. Clear some floor space.'
    const tips = [gearCue[type]]
    if (ids.includes('kbRow')) tips.push('Use a stable bench for rows.')
    if (ids.includes('bandPress') || ids.includes('bandRow')) tips.push('Secure a long band to a rated anchor.')
    if (ids.includes('bbFrontSquat')) tips.push('Set rack safeties before squatting.')
    return tips.join(' ')
  }

  function prescription(id, level, goal, light) {
    const move = dose(id)
    const first = level === 0
    const strength = goal === 'strength'
    const endurance = goal === 'endurance'
    const easy = first || light
    if (move.seconds) {
      if (holds.has(id)) {
        move.seconds = [12, 20, 25][level] - (move.each ? 5 : 0)
        move.rest = 45
      } else if (carry.has(id)) {
        move.seconds = [15, 20, 25][level]
        move.rest = 60
      } else if (steady.has(id)) {
        move.seconds = easy ? 50 : endurance ? 90 : 60
        move.rest = 30
      } else {
        move.seconds = easy ? 25 : pace.has(id) && endurance ? 40 : 30
        move.rest = first ? 45 : 35
      }
    } else {
      const lift = strengthWork.has(id)
      const target = technical.has(id) ? (first ? 4 : 6)
        : easy ? 6 : strength && lift ? 6 : endurance || goal === 'muscle' ? 10 : 8
      move.reps = target - (move.each ? 2 : 0)
      move.rest = technical.has(id) ? 100 : lift ? (strength ? 90 : 75) : light ? 35 : 50
    }
    return move
  }

  const cost = move => (move.seconds || move.reps * 3) * (move.each ? 2 : 1) + move.rest
  function fit(plan, minutes) {
    const {skill, goal, focus, ids} = plan
    const level = skills.indexOf(skill)
    const light = focus === mobility || focus === cardio
    const size = [15, 25, 40].indexOf(minutes)
    const start = dose('warmMarch', 1, [90, 150, 240][size], 0, 'Warm-up')
    const prep = focus === lower || focus === full ? 'warmHinge'
      : ['armCircles', 'armSwings', 'shoulderRoll'].find(id => !ids.includes(id))
    const warm = [start]
    if (prep && !ids.includes(prep)) warm.push(dose(prep, 1, prep === 'warmHinge' ? 8 : 30, 0, 'Warm-up'))
    const end = dose('easyWalk', 1, [60, 120, 240][size], 0, 'Cool-down')
    const cool = [end]
    if (focus === lower && ids.some(id => support.has(id))) cool.push(dose('calfStretch', 1, 20, 0, 'Cool-down'))
    const main = ids.map(id => prescription(id, level, goal, light))
    let remaining = minutes * 60 - [...warm, ...main, ...cool].reduce((total, m) => total + cost(m), 0)

    // Keep every movement and every rest. Spread sets evenly before adding easy activity.
    for (let round = 2; round <= 4; round++) {
      for (const move of main) {
        const limit = !level || light ? 2 : level === 2 && mainLifts.has(move.id) ? 4 : 3
        if (round <= limit && round === move.sets + 1 && remaining >= cost(move)) {
          move.sets++
          remaining -= cost(move)
        }
      }
    }
    // Stay on the bike, treadmill or marching interval for longer aerobic days.
    for (const move of main) {
      if (remaining <= 210) break
      const continuous = steady.has(move.id)
      if (!continuous && !(light && pace.has(move.id))) continue
      const cap = continuous ? 120 : 45
      const seconds = Math.min(cap - move.seconds, Math.floor((remaining - 90) / move.sets))
      move.seconds += seconds
      remaining -= seconds * move.sets
      const limit = continuous ? 4 : 3
      while (move.sets < limit && remaining >= cost(move) + 90) {
        move.sets++
        remaining -= cost(move)
      }
    }
    // Give longer sessions complementary work. The original exercise sequence stays
    // intact, and a beginner does at most two sets of any strength exercise.
    const supportMoves = {
      [full]: ['birdDog', 'bridge', 'reverseAngel', 'heelTap'],
      [upper]: ['proneW', 'deadBug', 'reverseAngel', 'heelTap'],
      [lower]: ['bridge', 'birdDog', 'donkeyKick', 'heelTap'],
      [core]: ['birdDog', 'bridge', 'heelTap', 'proneW'],
      [cardio]: ['goodMorning', 'birdDog', 'bridge', 'proneW'],
      [mobility]: ['sideBend', 'shoulderRoll', 'goodMorning', 'armSwings']
    }
    const used = new Set([...ids, ...warm.map(m => m.id)])
    for (const id of supportMoves[focus]) {
      if (remaining <= 240 || main.length >= 7) break
      if (used.has(id)) continue
      const extra = prescription(id, level, goal, true)
      if (remaining < cost(extra) * 2) continue
      extra.sets = 2
      main.push(extra)
      used.add(id)
      remaining -= cost(extra) * 2
    }
    // Fill the balance with low-impact activity. Use short, conversational intervals.
    for (const id of ['march', 'sideReach', 'crossKnee', 'stepJack', 'skaterStep']) {
      if (remaining <= 210) break
      if (used.has(id)) continue
      const cap = id === 'march' ? 120 : 45
      const sets = Math.min(id === 'march' ? 3 : 2, Math.ceil((remaining - 120) / (cap + 30)))
      const seconds = Math.min(cap, Math.floor((remaining - 90) / sets) - 30)
      const interval = dose(id, sets, seconds, 30)
      main.push(interval)
      remaining -= sets * cost(interval)
    }
    if (remaining > 0) {
      start.seconds += Math.ceil(remaining / 2)
      end.seconds += Math.floor(remaining / 2)
    }
    const session = {
      title: plan.title, type: plan.type, skill, focus, goal, photo: plan.photo,
      description: plan.description, moves: [...warm, ...main, ...cool]
    }
    session.minutes = estimate(session)
    return session
  }

  // Each block has three opening sequences (one per level), followed by four
  // complementary sequences (strength, muscle, lean and endurance in that order).
  // The first blocks of each focus suit a short visit, the second a longer one.
  const shortDurations = [[15, 15, 15, 15], [15, 25, 15, 25], [25, 15, 15, 25]]
  const longDurations = [[25, 25, 25, 40], [40, 40, 40, 40], [40, 40, 40, 40]]
  function block(type, focus, text) {
    const rows = text.trim().split('\n').map(line => {
      const [label, ids] = line.trim().split('|')
      return { label, moves: ids.split(' ') }
    })
    const key = type + '/' + focus
    const group = groups.get(key) || []
    const alternative = group.length > 0
    for (const [i, skill] of skills.entries()) {
      for (const [j, goal] of goals.entries()) {
        const a = rows[i], b = rows[j + 3]
        const ids = a.moves.concat(b.moves)
        const title = a.label + ' & ' + b.label
        const photo = focus === cardio ? 'run' : focus === core || focus === mobility ? 'floor'
          : type === 'gym' ? 'gym' : focus === lower ? 'power' : type === 'home' ? 'floor'
          : focus === upper ? 'row' : 'lift'
        const tip = setupNote(type, ids)
        const plan = { type, skill, focus, goal, title, photo, ids, description: cues[focus] + ' ' + tip }
        const duration = focus === mobility ? 15 : focus === cardio || focus === core ? i ? 25 : 15
          : (alternative ? longDurations : shortDurations)[i][j]
        group.push(plan)
        sessions.push(fit(plan, duration))
      }
    }
    groups.set(key, group)
  }

  block('home', full, `
    Chair squats|chairSquat wallPush
    Reverse lunges|reverseLunge pushup
    Split squats|splitSquat closePush
    back control|proneW goodMorning birdDog
    glute work|bridge proneY donkeyKick
    step jacks|reverseAngel deadBug stepJack
    lateral steps|goodMorning proneY skaterStep`)
  block('home', full, `
    Knee push-ups|kneePush bridge
    Push-ups|pushup singleBridge
    Pike presses|pikePush singleHinge
    squat practice|squat proneY plank
    sumo squats|sumoSquat proneW heelTap
    knee taps|squat reverseAngel crossKnee
    side reaches|sumoSquat birdDog sideReach`)
  block('home', upper, `
    Wall presses|wallPush proneW
    Push-ups|pushup proneY
    Narrow push-ups|closePush reverseAngel
    shoulder stability|birdDog plank
    knee push-ups|kneePush deadBug
    trunk control|heelTap crossKnee
    moving arms|armCircles stepJack`)
  block('home', upper, `
    Incline presses|inclinePush reverseAngel
    Plank practice|pushup plank
    Pike push-ups|pikePush bearHold
    W raises|proneW deadBug
    Y raises|proneY heelTap
    arm sweeps|proneW armSwings
    reach steps|proneY sideReach`)
  block('home', lower, `
    Basic squats|squat bridge
    Step-back lunges|reverseLunge singleHinge
    Forward lunges|forwardLunge singleBridge
    hip hinges|goodMorning birdDog
    calf raises|donkeyKick calfRaise
    standing curls|hamCurl crossKnee
    side steps|sideLegRaise stepJack`)
  block('home', lower, `
    Wide squats|sumoSquat goodMorning
    Split stance|splitSquat bridge
    Side lunges|lateralLunge singleHinge
    wall sits|wallSit deadBug
    hip extensions|donkeyKick sideLegRaise
    skater steps|heelTap skaterStep
    marching|hamCurl march`)
  block('home', mobility, `
    Easy shoulders|shoulderRoll armCircles
    Hip mobility|warmHinge sideBend
    Back mobility|proneW reverseAngel
    gentle hinges|goodMorning birdDog
    floor bridges|bridge proneY
    arm swings|armSwings proneY
    easy walking|march crossKnee`)
  block('home', core, `
    Heel taps|heelTap birdDog
    Reverse crunches|reverseCrunch plank
    Leg raises|legRaise sidePlank
    back support|bridge proneW
    curl practice|crunch donkeyKick
    cross-body taps|deadBug crossKnee
    side reaches|bearHold sideReach`)
  block('home', cardio, `
    Marching|march stepJack
    Quick feet|fastFeet mountainClimber
    High knees|highKnees jumpingJack
    squat steps|squat skaterStep
    wide squats|sumoSquat sideReach
    quick reaches|bridge sideReach
    knee drives|skaterStep crossKnee`)

  block('db', full, `
    Goblet squat|gobletSquat dbFloorPress
    Loaded lunges|dbLunge dbPress
    Split squat|dbSplit pushup
    dumbbell rows|dbRow goodMorning deadBug
    hamstrings|dbRdl dbReverseFly birdDog
    farmer’s carries|proneW dbBridge dbCarry
    steady steps|dbRow bridge stepJack`)
  block('db', full, `
    Floor press|dbFloorPress dbBridge
    Dumbbell hinge|dbRdl dbPress
    Dumbbell steps|dbLunge closePush
    squat strength|squat dbRow plank
    wide stance|sumoSquat dbReverseFly dbCurl
    step and reach|gobletSquat proneY sideReach
    cross-body steps|squat dbRow crossKnee`)
  block('db', upper, `
    Lying presses|dbFloorPress dbRow
    Shoulder presses|dbPress dbReverseFly
    Push-up sets|pushup dbRow
    grip work|dbShrug dbCarry
    elbow control|dbHammerCurl dbKickback
    curl practice|dbCurl stepJack
    side raises|dbLateralRaise sideReach`)
  block('db', upper, `
    Row practice|dbRow kneePush
    Overhead work|dbPress proneW
    Close grips|closePush dbReverseFly
    biceps|dbCurl birdDog
    triceps|dbOverheadExtension dbHammerCurl
    braced carries|dbLateralRaise dbCarry
    arm intervals|dbKickback crossKnee`)
  block('db', lower, `
    Goblet squats|gobletSquat dbBridge
    Dumbbell lunges|dbLunge dbRdl
    Split squat sets|dbSplit singleBridge
    wall sits|wallSit deadBug
    hips and calves|donkeyKick calfRaise
    skater steps|sideLegRaise skaterStep
    knee lifts|hamCurl crossKnee`)
  block('db', lower, `
    Weighted bridges|dbBridge squat
    Dumbbell hinges|dbRdl splitSquat
    Split stance|dbSplit singleHinge
    floor stability|birdDog plank
    standing curls|hamCurl calfRaise
    farmer’s walks|sideLegRaise dbCarry
    side steps|donkeyKick stepJack`)
  block('db', core, `
    Carry basics|dbCarry birdDog
    Weighted bridges|dbBridge sidePlank
    Row stability|dbRow flutterKick
    trunk stability|deadBug plank
    ab curls|crunch heelTap
    knee taps|deadBug crossKnee
    marching steps|heelTap march`)

  block('gym', full, `
    Seated presses|legPress chestPress
    Pull-throughs|cablePullThrough shoulderPress
    Split squats|splitSquat shoulderPress
    cable rows|seatedRow legCurl pallof
    lat pulls|pulldown legExtension bridge
    bike intervals|seatedRow deadBug bike
    hill walking|pulldown birdDog inclineWalk`)
  block('gym', full, `
    Lat pulldowns|pulldown sumoSquat
    Leg presses|legPress seatedRow
    Cable hinges|cablePullThrough pulldown
    chest strength|chestPress bridge plank
    chest flyes|pecDeck legCurl calfPress
    treadmill walks|shoulderPress pallof inclineWalk
    cycling|chestPress legExtension bike`)
  block('gym', upper, `
    Chest press|chestPress seatedRow
    Overhead presses|pulldown shoulderPress
    Push-up sets|pushup seatedRow
    cable stability|pallof birdDog
    chest flyes|pecDeck proneW
    hills|deadBug inclineWalk
    easy spins|heelTap bike`)
  block('gym', upper, `
    Machine rows|seatedRow wallPush
    Incline pushes|inclinePush pulldown
    Close presses|closePush pulldown
    core bracing|proneY pallof
    shoulder strength|shoulderPress reverseAngel
    cycling breaks|proneW bike
    walking intervals|birdDog inclineWalk`)
  block('gym', lower, `
    Seated leg press|legPress legCurl
    Cable hip hinge|cablePullThrough squat
    Leg curl sets|splitSquat legCurl
    standing core|calfPress pallof
    quads|legExtension donkeyKick
    incline intervals|calfPress inclineWalk
    bike pace|sideLegRaise bike`)
  block('gym', lower, `
    Leg extensions|legExtension bridge
    Hamstring curls|legCurl lateralLunge
    Cable hip work|cablePullThrough reverseLunge
    press sets|legPress deadBug
    calf presses|calfPress hamCurl
    bike recovery|pallof bike
    hill steps|birdDog inclineWalk`)
  block('gym', cardio, `
    Easy pedaling|bike sideReach
    Treadmill walk|inclineWalk stepJack
    Walk and ride|inclineWalk bike
    cable presses|pallof birdDog
    calf work|calfPress bridge
    knee intervals|crossKnee sideLegRaise
    lateral steps|skaterStep march`)

  block('bands', full, `
    Band squats|bandSquat wallPush
    Reverse steps|reverseLunge bandPress
    Banded walks|bandSideStep closePush
    standing rows|bandRow bridge deadBug
    back and biceps|bandPullApart goodMorning bandCurl
    diagonal taps|bandRow birdDog crossKnee
    stepping drills|bandPullApart squat stepJack`)
  block('bands', full, `
    Band chest press|bandPress squat
    Staggered squats|splitSquat kneePush
    Banded squats|bandSquat pushup
    row control|bandRow goodMorning plank
    glute bridges|bandPullApart bridge donkeyKick
    band walks|bandRow bandSideStep sideReach
    quick steps|bandPullApart heelTap skaterStep`)
  block('bands', upper, `
    Banded presses|bandPress bandRow
    Push-up practice|pushup bandPullApart
    Pike presses|pikePush bandRow
    back raises|proneW birdDog
    band curls|bandCurl proneY
    cross steps|deadBug crossKnee
    shoulder sweeps|reverseAngel sideReach`)
  block('bands', upper, `
    Pull-aparts|bandPullApart inclinePush
    Band row sets|bandRow kneePush
    Close push-ups|closePush bandPullApart
    plank work|plank proneY
    elbow flexion|bandCurl reverseAngel
    light feet|proneW stepJack
    walking breaks|birdDog march`)
  block('bands', lower, `
    Mini band squats|bandSquat bridge
    Banded side steps|bandSideStep reverseLunge
    Band leg day|bandSquat singleBridge
    hinge work|goodMorning birdDog
    rear leg lifts|donkeyKick calfRaise
    hamstring work|hamCurl stepJack
    knee drives|deadBug crossKnee`)
  block('bands', lower, `
    Lateral walks|bandSideStep chairSquat
    Band squats|bandSquat lateralLunge
    Split-leg balance|bandSideStep splitSquat
    bridge holds|wallSit bridge
    side leg lifts|sideLegRaise donkeyKick
    side steps|goodMorning skaterStep
    calf work|calfRaise march`)
  block('bands', mobility, `
    Light band pulls|bandPullApart armSwings
    Shoulder range|bandPullApart reverseAngel
    Lateral mobility|bandSideStep sideBend
    easy back work|proneW birdDog
    easy hip work|bridge warmHinge
    step reaches|sideReach shoulderRoll
    slow knee taps|crossKnee march`)

  block('kb', full, `
    Kettlebell squats|kbGoblet kneePush
    Bell deadlifts|kbDeadlift pushup
    Split stance|kbSplit closePush
    supported rows|kbRow goodMorning plank
    arms and hips|proneW bridge kbCurl
    suitcase carries|reverseAngel deadBug kbCarry
    cross-body work|kbRow heelTap crossKnee`)
  block('kb', full, `
    Kettlebell rows|kbRow squat
    Goblet stance|kbGoblet proneY
    Bell split squats|kbSplit reverseAngel
    steady pressing|kneePush bridge birdDog
    horn curls|inclinePush goodMorning kbCurl
    side steps|wallPush kbCarry stepJack
    knee taps|kneePush deadBug crossKnee`)
  block('kb', upper, `
    Bell rows|kbRow wallPush
    Single-arm rows|kbRow pushup
    Pike push-ups|kbRow pikePush
    trunk control|proneW plank
    arm work|kbCurl reverseAngel
    loaded walks|kbCarry crossKnee
    standing curls|kbCurl stepJack`)
  block('kb', upper, `
    Horn curls|inclinePush kbCurl
    Bell curls|kneePush kbCurl
    Narrow presses|closePush kbCurl
    braced rows|kbRow birdDog
    upper back|proneY reverseAngel
    suitcase steps|proneW kbCarry
    low steps|kbRow sideReach`)
  block('kb', lower, `
    Bell squats|kbGoblet bridge
    Split stance work|kbSplit goodMorning
    Sumo deadlifts|kbDeadlift lateralLunge
    wall holds|wallSit birdDog
    calf work|donkeyKick calfRaise
    loaded carries|sideLegRaise kbCarry
    reaching steps|hamCurl sideReach`)
  block('kb', lower, `
    Wide deadlift|kbDeadlift chairSquat
    Goblet position|kbGoblet singleHinge
    Split squats|kbSplit singleBridge
    hip control|goodMorning plank
    hamstring curls|hamCurl donkeyKick
    knee taps|heelTap crossKnee
    leg endurance|calfRaise stepJack`)
  block('kb', core, `
    Suitcase carry|kbCarry heelTap
    Bear hovers|kbCarry bearHold
    Side planks|kbCarry sidePlank
    spine control|birdDog bridge
    abdominal curls|crunch deadBug
    moving knees|birdDog crossKnee
    leg work|deadBug march`)

  block('barbell', full, `
    Light bar hinge|bbRdl wallPush
    Barbell hinge|bbRdl pushup
    Front squats|bbFrontSquat closePush
    upper back work|proneW bridge birdDog
    bar curls|reverseAngel bridge bbCurl
    step intervals|proneY heelTap stepJack
    knee drives|proneW deadBug crossKnee`)
  block('barbell', full, `
    Light bar rows|bbRow chairSquat
    Bent rows|bbRow reverseLunge
    Deadlift day|bbDeadlift proneW
    chest practice|inclinePush bridge deadBug
    arm work|kneePush bbCurl bridge
    grip control|wallPush bbShrug sideReach
    light intervals|kneePush birdDog skaterStep`)
  block('barbell', upper, `
    Training bar rows|bbRow wallPush
    Barbell rows|bbRow pushup
    Row strength|bbRow closePush
    shoulder control|proneY birdDog
    elbow strength|bbCurl proneW
    loaded shrugs|bbShrug stepJack
    diagonal steps|reverseAngel crossKnee`)
  block('barbell', upper, `
    Light bar curls|kneePush bbCurl
    Barbell curls|inclinePush bbCurl
    Pike strength|pikePush bbCurl
    forearm planks|proneW plank
    upper traps|bbShrug reverseAngel
    sweeping steps|proneY sideReach
    active steps|proneW march`)
  block('barbell', lower, `
    Hinge practice|bbRdl chairSquat
    Barbell hinges|bbRdl splitSquat
    Front squat sets|bbFrontSquat goodMorning
    floor bridges|bridge birdDog
    glute work|donkeyKick sideLegRaise
    calf endurance|calfRaise crossKnee
    light leg work|hamCurl stepJack`)
  block('barbell', lower, `
    Romanian pulls|bbRdl sumoSquat
    Bar hinge sets|bbRdl reverseLunge
    Deadlifts|bbDeadlift lateralLunge
    static holds|wallSit plank
    glutes|bridge calfRaise
    lateral movement|sideLegRaise skaterStep
    leg curls|hamCurl sideReach`)
  block('barbell', core, `
    Light shrugs|bbShrug heelTap
    Shrug sets|bbShrug bearHold
    Barbell bracing|bbShrug sidePlank
    trunk balance|birdDog plank
    curl-ups|bridge crunch
    marching drills|deadBug march
    easy steps|birdDog stepJack`)

  block('full', full, `
    Press practice|legPress dbFloorPress
    Front holds|kbGoblet chestPress
    Front squat sets|bbFrontSquat dbPress
    cable pulls|seatedRow bridge pallof
    lat strength|pulldown legCurl dbHammerCurl
    suitcase walks|seatedRow deadBug kbCarry
    cycling intervals|pulldown birdDog bike`)
  block('full', full, `
    Dumbbell squats|gobletSquat seatedRow
    Kettlebell pulls|kbDeadlift pulldown
    Barbell pulls|bbDeadlift seatedRow
    overhead pressing|shoulderPress bridge plank
    chest work|dbFloorPress legExtension bandPullApart
    carries|chestPress heelTap dbCarry
    incline walks|bandPress deadBug inclineWalk`)
  block('full', upper, `
    Cable row day|seatedRow dbFloorPress
    Overhead presses|dbPress pulldown
    Bar row day|bbRow chestPress
    anti-rotation|pallof proneY
    arm work|dbCurl bandPress
    front raises|dbFrontRaise dbCarry
    steady cycling|dbHammerCurl bike`)
  block('full', upper, `
    Band rows|bandRow chestPress
    Supported rows|kbRow shoulderPress
    Machine pulls|pulldown closePush
    back work|dbReverseFly birdDog
    curls|dbKickback bbCurl
    one-sided carries|pallof kbCarry
    incline steps|dbLateralRaise inclineWalk`)
  block('full', lower, `
    Leg press day|legPress dbBridge
    Kettlebell hinge|kbDeadlift legExtension
    Bar squat day|bbFrontSquat legCurl
    cable control|pallof birdDog
    lower leg work|bandSideStep calfPress
    cycling sets|deadBug bike
    treadmill steps|sideLegRaise inclineWalk`)
  block('full', lower, `
    Band squat day|bandSquat legCurl
    Reverse lunges|dbLunge cablePullThrough
    Barbell deadlifts|bbDeadlift legPress
    loaded walks|kbCarry plank
    bridges|dbBridge calfPress
    band steps|bandSideStep crossKnee
    loaded steps|dbCarry stepJack`)
  block('full', cardio, `
    Easy cycling|bike bandPullApart
    Walking pace|inclineWalk bandRow
    Mixed stations|bike kbCarry
    cable core|pallof birdDog
    active hips|bandSideStep bridge
    reaching steps|deadBug sideReach
    moving feet|stepJack crossKnee`)

  const schedules = {
    2: [full, full],
    3: [full, upper, lower],
    4: [lower, upper, 'recovery', full],
    5: [lower, upper, 'recovery', lower, upper]
  }
  function findSession(p, dayIndex) {
    const schedule = schedules[p.days]
    const slot = schedule && schedule[dayIndex]
    const skill = +p.age < 18 || +p.age >= 65 ? 'start' : p.skill
    const minutes = Number(p.minutes)
    if (!slot || !skills.includes(skill) || !goals.includes(p.goal) || ![15, 25, 40].includes(minutes)) {
      throw new RangeError('Invalid session preferences')
    }
    const focus = slot === 'recovery'
      ? [mobility, cardio, core].find(f => groups.has(p.type + '/' + f))
      : slot
    const group = groups.get(p.type + '/' + focus)
    if (!group) throw new RangeError('Unknown equipment')
    const matches = group.filter(plan => plan.skill === skill && plan.goal === p.goal)
    // Both tracks use the exact same eligibility rules. Only the order changes.
    const previous = schedule.slice(0, dayIndex).filter(f => f === slot).length
    const rotation = p.gender === 'woman' ? 1 : p.gender === 'man' ? 0 : (+p.days + goals.indexOf(p.goal)) % 2
    const index = (previous + rotation) % matches.length
    return fit(matches[index], minutes)
  }

  window.newSessions = sessions
  window.findSession = findSession
})()
