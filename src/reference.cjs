// Build with node src/reference.cjs path/to/exercises.json (see docs/exercises.md).
// Free Exercise DB supplies movement identities and muscle tags under the Unlicense.
// The allowlist, equipment requirements and coaching text are local to Formset.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const digest = '11a126919fd0778c7fc9b696ecee9f003876bd854f830d9def5fe02727884755'
const bytes = fs.readFileSync(process.argv[2])
assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'), digest,
  'Source snapshot changed. Re-audit the selections and equipment before updating the digest.')
const db = JSON.parse(bytes)
const gear = {
  home: 'Bodyweight', db: 'Dumbbells', gym: 'Machine', cable: 'Cable machine',
  barbell: 'Barbell', bands: 'Resistance band', kb: 'Kettlebells',
  med: 'Medicine ball', ball: 'Stability ball', roller: 'Foam roller', ez: 'EZ bar'
}
const kinds = {
  'body only':'home', dumbbell:'db', machine:'gym', cable:'cable', barbell:'barbell',
  bands:'bands', kettlebells:'kb', 'medicine ball':'med', 'exercise ball':'ball',
  'foam roll':'roller', 'e-z curl bar':'ez'
}
const mapKind = { cable:'gym', med:'ball', roller:'other', ez:'barbell' }
const props = {
  b:'flat bench', i:'incline bench', d:'decline bench', s:'seat', p:'preacher bench',
  r:'rack with safety bars', x:'spotter', h:'pull-up bar', g:'secure anchor',
  t:'low step', u:'pull-up station', l:'landmine base', z:'sturdy chair', f:'foot strap',
  a:'ankle cuff', o:'rope', w:'wall', v:'V-handle', n:'straight handle', y:'D-handle',
  j:'dual pulleys', k:'back support', q:'low box', '-':''
}
const body = {
  abdominals:'Abs', quadriceps:'Quads', hamstrings:'Hamstrings', calves:'Calves',
  'middle back':'Mid-back', 'lower back':'Lower back', glutes:'Glutes',
  abductors:'Outer hips', adductors:'Inner thighs', traps:'Traps'
}
const label = s => body[s] || s[0].toUpperCase() + s.slice(1)
const all = [], seen = new Set()
const sections = {
  m:'Mobility', w:'Warm-up and cardio', p:'Push and core', l:'Legs and hips',
  a:'Arms, shoulders and back', c:'Chest and back'
}
// Each line gives the source offset, flags, props and the setup. An optional
// pipe introduces a display name. Flags: u = each side, t = seconds,
// a = advanced, s = introductory. Motion and form cue are shared by family.
function group(family, section, movement, cue, rows) {
  for (const row of rows.trim().split('\n')) {
    const [spec, custom, targets] = row.split('|')
    const [,number,flags,items,setup] = spec.match(/^(\d+)([utas]*) (\S+) (.+)$/)
    const i = Number(number), ex = db[i]
    assert(!seen.has(i), 'Repeated exercise ' + i)
    seen.add(i)
    const [override, ...codes] = items.startsWith('=') ? items.slice(1).split(',') : [null,...items.split(',')]
    const key = override || kinds[ex.equipment] || 'other'
    const extra = codes.map(c=> (props[c] ?? c.replaceAll('_',' '))).filter(Boolean)
    const equipment = mapKind[key] || (key==='home' && extra.some(x=>x!=='wall') ? 'other' : key)
    const gearText = [gear[key], ...extra].filter(Boolean).join(' + ').replace(/^./, c=>c.toUpperCase())
    const title = custom || ex.name.replaceAll(' - ',' · ').replaceAll('_',' ')
    const id = 'ref_' + ex.id.replace(/[^A-Za-z0-9_]/g,'_')
    const level = flags.includes('a') ? 'advanced' : flags.includes('s') ? 'start' : 'regular'
    const timed = flags.includes('t'), each = flags.includes('u')
    const muscles = (targets || [...new Set([...ex.primaryMuscles,...ex.secondaryMuscles])].slice(0,4).map(label).join(', '))
    const category = equipment==='gym' && !'mw'.includes(section) ? 'Gym machines' : sections[section]
    const met = section==='m' ? 2.3 : section==='w' ? level==='advanced' ? 7 : level==='start' ? 4 : 5.5
      : level==='advanced' ? 5 : level==='start' ? 3 : 3.5
    const steps = [setup, ...movement.split('|')]
    if (each) steps.push('Switch sides and repeat with the same control.')
    const tip = cue
    assert(gearText && title && muscles && category && steps.every(s=>s.trim()===s && s.endsWith('.')),row)
    assert(['home','other','kb','bands','db','ball','gym','barbell'].includes(equipment),row)
    all.push({id,code:i,family,seconds:family==='flex'?4:section==='w'?2:3,title,gear:gearText,equipment,category,muscles,level,steps,tip,cue:movement.split('|')[0],each,timed,met})
  }
}

group('press','a','Bend at the elbows, curling toward shoulder height.|Lower slowly until the arms are nearly straight.','Keep elbows steady and wrists aligned with your forearms.',`
11u i Recline with palms forward. Work one arm at a time.
46 i Lie face down on the incline, bar hanging below shoulders.
115s o Face a low pulley, holding both rope ends with thumbs up.
124 p,n Rest upper arms on the pad, palms up toward a low pulley.
176 =ez Stand upright holding the inner angled grips palms up.
179 - Stand holding the bar palms forward, just inside shoulder width.
182us s Sit and brace one upper arm against your inner thigh.
239 i Lie chest down with arms hanging, palms forward.
254s - Stand holding the outer angled grips palms up.
343 i Recline with arms hanging freely and palms forward.
347 i Recline with arms at your sides and thumbs pointing up.
348 i Recline, palms up and forearms angled slightly outward.
443 n Lie on your back facing a low pulley, bar in an underhand grip above thighs.
454 high_bench Lie face down with a light bar hanging below the bench.
460 b Lie face up, elbows beside your ribs and weights just below bench height.
464s - Align elbows with the machine pivots and take the handles palms up.
465s - Rest upper arms on the sloped pad and align elbows with the hinges.
516u p Support one upper arm on the pad, palm up.
561 p Sit with upper arms flat against the pad, palms up.|Barbell preacher curl
562u p Rest one upper arm on the pad with thumb pointing up.
592 - Stand holding a light bar palms down.
593 p Support upper arms on the sloped pad, palms down.|EZ-bar reverse preacher curl
594 n Take the low handle with palms down and stand tall.
602 =other,weight_plate Grip a light plate securely by its top rim, palms down.
638 s Sit with elbows inside thighs and a narrow underhand grip.
639s s Sit tall with arms hanging and palms forward.
736 p Face the steep side of the pad with upper arms vertical and palms up.|EZ-bar spider curl
755s n Stand facing the low pulley, palms up.
762u - Hinge at the hips and brace one elbow inside the thigh.
765 - Stand with light weights, knuckles facing forward.
775 - Stand with palms up, forearms angled slightly outward.
783us y Face a low pulley holding one handle palm up.
784u i Stand behind the bench, resting one upper arm on its incline.
843 p Set both upper arms on the pad, palms up.
874 - Stand with an underhand grip slightly wider than shoulders.
`)
group('press','a','Curl toward the opposite shoulder.|Lower beside your thigh before repeating.','Hold the elbow near your ribs.',`
184us - Stand with the weight beside one hip, palm facing in.
`)
group('press','a','Slide elbows back as the bar rises along your torso.|Pause below the chest and reverse slowly.','Avoid tipping your chest forward.',`
220 - Stand with an underhand grip, bar close to thighs.|Barbell drag curl
`)
group('press','a','Curl your hands toward the sides of your head.|Ease back to nearly straight arms.','Keep your shoulders relaxed and upper arms still.',`
325 j Stand between shoulder-height pulleys, arms out to the sides, palms up.
445 b,n Lie on a bench facing a high pulley with hands close together and palms toward you.
`)
group('press','a','Curl with palms up, then turn palms down at the top.|Lower slowly and rotate back to palms up.','Use light weights so your wrists stay straight.',`
885 - Stand upright with elbows beside your waist.
886 p Support both upper arms on the sloped pad.
`)
group('press','a','Lift your knuckles using just your wrists.|Pause and lower the hands slowly.','Use a small, comfortable arc without lifting your forearms.',`
134s s,n Sit facing a low pulley, forearms palms up on thighs, wrists free.|Cable wrist curl on thighs
535s b Kneel with forearms supported and palms down, wrists past edge.
536 b Kneel with forearms supported and palms down, bar beyond edge.
537 b Kneel with forearms supported and palms up, bar beyond edge.
538s b Kneel with forearms supported and palms up, wrists past edge.
662 b,n Rest forearms on a bench facing the low cable, palms up and wrists free.|Bench-supported cable wrist curl
`)
group('press','a','Slowly loosen your grip just enough for the bar to move toward your fingers.|Close your hands firmly around the bar.','Keep all fingers wrapped around the bar.',`
272 b Support forearms on a bench with a very light bar across upturned palms.
`)
group('press','a','Turn the handle hand over hand.|Reverse slowly.','Keep elbows in close and the load light.',`
881 =other,wrist_roller Hold the roller at waist height with the cord hanging clear of your feet.
882 - Hold a light bar in front of your waist with palms down.
`)
group('press','a','Squeeze the rim and hold it at your side.|Lower fully before releasing.','Keep toes well away from the plate.',`
547ut =other,weight_plate Take a light plate between your fingers and thumb.
`)
group('press','a','Turn the palm down slowly.|Bring it back to face inward.','Use a very light weight and keep the elbow planted.',`
233us b Lie on your side, top elbow bent at a right angle and supported at the waist.
`)
group('press','a','Turn the palm upward slowly.|Return to neutral.','Let the forearm rotate without bending the wrist.',`
235us b Lie on your side with top elbow tucked at a right angle, thumb up.
`)

group('press','c','Lower toward the chest until elbows reach roughly torso level.|Press back over your shoulders and pause.','Stack wrists above elbows. Use safety stops and a spotter for bar presses.',`
15u - Lie on the floor with bells above shoulders, working one side at a time.|Alternating kettlebell floor press
44 b,r,x Lie flat and unrack over your chest using a medium grip.
53 i,r,x Set a low incline and take a medium grip over the upper chest.
172 b,r,x Lie flat with hands shoulder width apart, elbows tucked in.
173 b Lie flat, holding weights together with palms facing inward.
175 =ez,b,r,x Lie flat and grip the inner bends above your chest.
196a d,r,x Secure ankles and use a shallow decline with a medium grip.
199a d,x Secure ankles and start with light weights above your chest.
223 b Lie flat with feet planted and palms facing feet.
224 b Lie flat with feet planted and palms facing each other.
278 r,x Lie on the floor and unrack over the chest. Stop when elbows touch down.|Barbell floor press
340 i,j Lie between low pulleys on the incline, handles above upper chest.
342 i Recline and hold both weights above your shoulders, palms facing in.
346 i Recline and hold weights above your shoulders, palms forward.
496u - Lie on the floor with one bell above the shoulder and other arm spread for support.
515u b Lie flat with feet wide, weight over one shoulder. Brace against twisting.
708 b,x Set safety stops and lie under the bar at mid-chest height.
711 b,x Set safety stops and grip at shoulder width with elbows tucked.
712a d,x Set stops, secure ankles and begin above lower chest.|Smith decline bench press
715 i,x Set safety stops and align the bar over your upper chest.
`)
group('press','c','Push the handles away until your arms are nearly straight.|Slowly draw elbows back level with your sides.','Keep shoulders down and wrists straight.',`
111s s,j Sit between pulleys with handles at chest height.|Seated cable chest press
423s - Adjust the seat to align handles with lower chest and press slightly downward.
425s - Adjust the seat to align handles with upper chest and press slightly upward.
758 j Stand facing away from chest-height cables in a staggered stance.
`)
group('press','c','Squeeze inward as you press straight ahead.|Bring the plate back to your chest.','Wrap fingers around the rim and keep the load very light.',`
820 =other,weight_plate Stand with a small plate held between your hands at chest level.
`)
group('press','a','Press upward without leaning back.|Lower slowly to shoulder height.','Keep ribs over hips and stop before the shoulders pinch.',`
13u j Stand between low pulleys with handles beside shoulders. Alternate sides.
17u - Stand with bells resting against forearms at shoulders. Press one at a time.
59 r,s,x Sit upright with bar just in front of shoulders.|Seated barbell shoulder press
132 j Stand upright holding both low pulley handles at your shoulders.
236u - Stand tall with one weight by the shoulder, palm forward.
386 s Sit upright with bells at shoulders, handles angled across palms.
635 s,j Sit midway between low pulleys with handles by shoulders.
667 - Stand securely on an intact band with ends at shoulder height.
718 s,x Sit with the bar in front of your shoulders and stops in place.
750u - Stand with both weights at shoulders and alternate full presses.
787u - Stand with one weight beside the shoulder and palm turned inward.
788 - Stand with weights beside shoulders and palms facing each other.
846 - Stand holding both bells at shoulder height with forearms vertical.
`)
group('press','a','Press one arm up while the other comes down.|Reverse smoothly, trading positions at the same pace.','Stay upright without swaying from side to side.',`
387a - Start with one bell overhead and the other at shoulder level.
663 - Start with one weight overhead and the other at your shoulder.|Seesaw dumbbell press
`)
group('press','a','Press up, turning palms forward as you rise.|Reverse the rotation on the descent.','Move only through a comfortable shoulder range.',`
26 s Sit with light weights at the front of your shoulders, palms toward you.
375u - Stand with one light bell by your shoulder, palm inward.
`)
group('press','p','Bend your elbows until chest nears hand level.|Press back to a straight line from shoulders to heels.','Keep elbows angled slightly back and hips steady.',`
171a - Take a high plank. Move one hand a short step around an imaginary clock between reps.
204 t Set toes on a stable low step and hands on the floor.
350 b Set hands just inside shoulder width on a fixed bench.
354s b Set hands just beyond shoulder width on a fixed bench.
365a - At the bottom of a wide push-up, shift chest a little to each side before pressing.|Side-shift push-up
568 - Take a plank with hands slightly wider than usual.
571a - Set shins on the ball and spread fingers on a clear floor.
574au - Start in a high plank. Rotate into a side plank after each press.
816a =other,suspension_straps,g Lean forward holding secure handles at chest level, feet wide.
`)
group('press','p','Bend the elbows to lower only as far as comfortable.|Push through the bars to return.','Keep shoulders away from ears. Stay above a deep dip.',`
210a =other,parallel_bars Start supported on straight arms with a slight forward lean.|Chest-focused dip
211a =other,parallel_bars Support yourself upright on the bars with elbows close.|Upright triceps dip
`)
group('press','a','Straighten the elbows and pause briefly.|Bend them slowly back to a comfortable right angle.','Keep upper arms still and avoid locking the elbows hard.',`
41 g,b Lie face up with a low anchor behind you. Hold band ends beside ears, elbows up.|Lying band triceps extension
91a - Start on forearms and toes. Press up to your palms without lifting hips.|Plank triceps press
92 fixed_bar Lean forward with hands on a secure chest-high bar, elbows bent toward floor.|Standing bodyweight triceps press
118 i,o Recline facing away from the low pulley, elbows up, rope ends near ears.
122 b,o Lie flat with the low pulley behind you, elbows up and rope ends by ears.
123us y Face the high pulley holding one handle palm down, elbow beside ribs.|Single-arm cable pushdown
127 o Face away from the pulley with rope behind you and elbows pointing upward.
201a d Secure your ankles and hold light weights beside ears, elbows up.
202a =ez,d,x Secure ankles and take a light bar behind the crown, elbows pointing up.
209s - Sit against the pad and take the dip handles beside your waist.
251 b Lie flat with palms toward feet and light weights outside ears, elbows up.|Lying palms-forward triceps extension
255a b,x Lie flat with elbows up and a light bar just beyond the crown.|Lying EZ-bar triceps extension
338a i,x Recline with a light bar behind the crown, elbows pointing up.
401 b,o Kneel facing away from a high pulley with elbows on a bench and rope ends beside ears.
436 o Face away from a low cable with rope behind your head, elbows up.|Low-cable overhead triceps extension
449 b Lie flat, elbows up and palms facing each other beside ears.
467s - Align elbows to pivots and hold handles with upper arms on the pads.
519u b Lie flat. Start with one elbow up, weight beside ear and palm toward feet.
520u b Lie flat. Start with one elbow up, weight outside ear and palm toward head.
599 n Face a high cable and take the bar palms up, elbows tucked in.
632 s Sit and hinge forward with elbows beside ribs and hands below elbows.
780u y Stand facing away from a low pulley, one hand near its ear and elbow up.|Single-arm overhead cable extension
786a r,x Stand with elbows up and a light bar just behind your head.
838s n Face a high cable with palms down and elbows tucked against your ribs.
839s o Face the high cable holding the rope ends with thumbs up and elbows in.
`)
group('press','a','Bend at the elbows to bring the weight behind your head.|Extend your arms back upward.','Keep ribs down and a secure two-handed grip.',`
382 - Hold a light bell by both horns above your shoulders.
767 - Hold one light dumbbell securely with both hands overhead.|Two-hand dumbbell overhead extension
`)

group('pull','c','Draw elbows back toward lower ribs.|Squeeze the shoulder blades gently, then lengthen your arms.','Keep your back long and avoid turning your torso.',`
18u - Hinge at hips with bells hanging by knees. Alternate arms.
19au - Hold a wide-foot plank over broad, stable bells. Row one at a time.|Kettlebell renegade row
83u l Stand beside the secured bar, hinge and grasp its free end.
84 l Straddle the anchored bar, hinge and grasp its end with both hands.
229 i Lie chest down with weights below shoulders.
260 s,n Sit upright facing a high cable, hands over the bar.|High-to-low seated cable row
339 i Support chest on incline with bar hanging, palms back.|Incline barbell row
403 n Kneel facing the high pulley with an overhand grip.
406u y Kneel facing the high pulley and hold one handle.
424s - Set chest against the pad and reach up to both handles.
426us - Sit with chest supported. Use one independent handle at a time.
444 high_bench Lie face down above a cambered bar with hands outside shoulder width.
461 - Rest chest on the machine pad and wrap thumbs around handles.
490u b Brace a hand and knee on the bench, weight below opposite shoulder.
598 - Hinge with soft knees holding the bar palms forward.
656u s,y Sit with feet braced and hold one low cable handle.
665u y Face a chest-height cable in a split stance with opposite foot forward.|Standing single-arm cable row
709 - Set stops and hinge forward with bar just below knees.
825 l,v Straddle a secured bar and hinge over a V-handle at its free end.
847 - Hinge with feet hip width, both bells hanging under shoulders.
`)
group('pull','a','Pull elbows out and back to bring the load toward upper chest.|Pause and return slowly.','Keep shoulders low and elbows below shoulder height.',`
56 - Hinge forward with a wide overhand grip on a light bar.
128 o Face a chest-height pulley and hold both rope ends.
268 o Face a high cable, thumbs toward you. Draw rope ends toward the sides of your face.|Rope face pull
`)
group('pull','c','Pull chest toward the handles or bar.|Lower under control, keeping your body in a straight line.','Start more upright for less resistance.',`
358 =other,fixed_bar Get under a secure waist-high bar with heels planted and hands over the bar.
359 =other,suspension_straps,g Lean back holding fixed straps, palms facing inward.
`)
group('pull','c','Draw elbows down toward your sides to raise your chest.|Pause and lower smoothly until your arms are nearly straight.','Avoid swinging or reaching up with your chin.',`
36 =bands,h Loop a rated pull-up band securely over the bar and support one knee. Grip overhand.
161a h Hang with palms facing you, hands shoulder width apart.
567a h Hang with palms forward, hands just outside shoulders.|Overhand pull-up
856a h,v Grip the fixed V-handle with palms facing in. Alternate head clearance each rep.|V-handle pull-up
`)
group('pull','c','Keep elbows straight as you draw shoulders away from ears.|Allow a small controlled descent.','Only the shoulder blades move.',`
624 h Hang with an overhand grip and feet clear of the ground.
`)
group('pull','c','Draw elbows down to your sides, bringing the handle toward upper chest.|Return smoothly until arms are long.','Keep your torso quiet and elbows in front of your body.',`
177s n Secure thighs under the pad and take a narrow overhand grip.
300 j Sit between two high pulleys with arms crossed overhead holding opposite handles.|Crossed-cable pulldown
518u y Sit with legs secured and reach up for one handle.
848s n Sit with knees secured, palms toward you at shoulder width.
855s v Set the thigh pad and grasp the V-handle with palms facing in.
`)
group('pull','c','Sweep hands toward thighs with elbows slightly bent.|Return slowly until upper arms approach your ears.','Keep ribs stacked over hips.',`
117 i,n Recline facing away from a high cable, bar above head.
616 o Stand facing a high pulley with rope ends in extended hands.
804 n Face the high pulley with a wide overhand grip and soft knees.
`)
group('pull','c','Lower in an arc toward your ears, keeping the elbow angle constant.|Bring the weight back over your chest.','Use a light load and stop before ribs start to lift.',`
77a b,x Lie flat holding the bar above your chest, elbows bent.
78 b Lie flat with one weight held securely in both hands, elbows bent.
803 b Lie flat with a light dumbbell held in both hands above chest, arms nearly straight.
`)
group('pull','a','Spread arms out to the sides until level with your torso.|Pause and bring hands together slowly.','Leave a soft bend in the elbows and avoid shrugging.',`
31 g Face an intact band anchored at chest height, arms reaching forward.
82u y Hinge in front of a low cable holding the opposite handle.|Bent-over cable rear raise
125s j Stand between shoulder-height pulleys holding opposite handles.
232u i Lie chest down with one weight below the shoulder.
234 i Lie chest down with arms hanging and palms facing each other.
597 i Lie chest down with light weights. Turn thumbs up as arms rise.
601s - Sit facing the pad and grasp handles at shoulder height.
631 s Sit and hinge over the thighs with hands below the knees.
`)
group('pull','c','Sweep hands together in front of the chest.|Open slowly until upper arms line up with the torso.','Hold a slight bend at both elbows throughout.',`
112 j Stand in a staggered stance between high pulleys. Draw slightly down.
185 g Stand facing away from a chest-height anchor with an intact band in both hands.
200a d,x Secure ankles and hold light weights above lower chest.
228 b Lie flat with palms facing inward over chest.
273 b,j Lie between low pulleys with handles above chest.
341 i,j Lie on a low incline between two low pulleys.
344 i Recline with light weights above upper chest, palms in.
435 j Stand between low pulleys and sweep upward with palms up.
491u b Lie with feet wide and one light weight above chest. Brace against rolling.
683u y Stand side-on to a chest-height pulley and take one handle.
`)
group('pull','a','Lift shoulders straight upward.|Pause, then release slowly.','Let arms hang without rolling your shoulders.',`
133s n Stand over a low cable handle with palms toward thighs.
428s - Stand between the machine arms and grasp both handles.
668s - Stand tall with arms loose beside your body.|Unweighted shoulder shrug
`)
group('pull','a','Draw shoulder blades toward each other without bending elbows.|Pause and release.','Keep head in line with your back.',`
471 i Lie chest down with weights hanging under shoulders.|Incline scapular retraction
`)

group('legs','l','Bend hips and knees together, lowering as far as comfortable.|Press through the whole foot to stand tall again.','Keep knees tracking with toes. Set safety stops before loaded squats.',`
64a r Rest a light bar across upper back, feet shoulder width.
102a r,q Set a box behind you. Rest bar on upper back and lightly touch the box at the bottom.|Barbell box squat
248 - Stand with weights at sides and feet outside hip width.
249 b Hold weights at sides, with a bench just behind you. Touch it gently on each rep.
288a r,b Support the bar on front shoulders, elbows up. Tap the bench lightly at the bottom.
298a - Rest both bells at your shoulders, handles angled across palms.
310 - Plant both feet on the sled plate and fit shoulders snugly under pads.
456 - Recline on the machine sled with feet flat on the platform and back against pad.
479 - On the hack sled, set feet just inside hip width with heels planted.
481a r Support a bar across upper back with feet slightly closer than shoulder width.
550 - Take a wide stance with toes angled out and a weight hanging between thighs.
687u =other,high_box Stand on one foot with a high box just behind you. Touch down gently.|Single-leg box squat
721 r Set Smith stops and place bar on upper back with feet slightly forward.
748 - Stand on an intact long band and hold the ends at shoulders.|Long-band resisted squat
875a r Rest bar on upper back with feet a little wider than shoulders.
`)
group('legs','l','Lower by bending both knees until the back knee nears the floor.|Push through the front foot and come up in control.','Use a hip-width stance and keep the front heel down.',`
55au r Rest a light bar across upper back. Step forward and push back to standing each time.
67au r Clear a walking lane. Rest a light bar on upper back, stepping forward each rep.
96u - Step forward and let the trailing leg come through for the next step.
186u - Step one foot back just across your midline and return each rep.|Curtsy lunge|Glutes, Quads
231u - Hold weights at sides. Step forward and return to standing on each rep.
259au r,t Rest a light bar across upper back. Start on a low platform and step back to floor.
440au - Step back holding a light bell. Pass under front thigh at the bottom, then return to standing.
724au - Set stops. Place Smith bar across upper back and keep feet staggered in place.
819au =other,suspension_straps,g Secure one back foot in a low strap and stand on the other.
`)
group('legs','l','Shift hips back over one knee and let the opposite leg lengthen.|Push through the bent leg to return to center.','Keep both heels grounded.',`
63au r Rest a light bar on your upper back and take a wide stance.
`)
group('legs','l','Plant the whole lead foot on the step.|Push through it to rise, then step back down slowly.','Keep the knee in line with your toes.',`
66au t,r Rest a light bar on upper back and face a fixed platform.
250u t Stand facing the step with weights at your sides.
797u t Face the platform. At the top, lift the trailing knee to hip height.
`)
group('legs','l','Sit hips back with knees soft until your hamstrings tighten gently.|Drive the floor away to stand again.','Brace your middle and stop before your back rounds.',`
37 - Stand on an intact band with ends held at shoulders.|Standing band good morning
38 g Secure the band low behind you, then hold both ends between legs.|Band pull-through
305a r Place a light training bar across your upper back.
381u - Balance on one leg with a bell in opposite hand. Reach free leg behind as hips hinge.
722 - Set Smith stops. Hold bar at thigh level, knees slightly bent.|Smith machine hip hinge
`)
group('legs','l','Bend hips and knees to reach the handles with a long back.|Push through both feet to stand, arms long. Reverse slowly.','Maintain even foot pressure and avoid leaning back at the top.',`
114 n Face a low pulley with a straight bar and feet under hips.
422 - Center yourself between the machine arms with handles next to shins.
583a r Set bar on rack supports just below knees with shins close.|Barbell rack pull
808a - Stand wide with toes out and bar over midfoot. Grip inside knees.|Barbell sumo deadlift
834 =barbell,trap_bar Stand inside the trap bar with high handles beside your legs.
`)
group('legs','l','Press heels into the support and lift hips until torso and thighs align.|Squeeze glutes, then lower slowly.','Keep ribs down and finish before the back arches.',`
49 pad Lie with knees bent, feet flat and padded bar across the hips.
52 b,pad Brace upper back on a fixed bench with feet flat and a padded bar at hip crease.
329 g Lie beneath an intact band anchored across the hips at floor level on both sides.
543 - Lie face up with calves resting on the ball and arms spread.|Stability ball hip bridge
`)
group('legs','l','Bend knees to draw heels toward your hips.|Extend slowly with hips held just off the ground.','Keep your pelvis level and move through a short range.',`
35 - Lie with heels on the ball, hands on floor for stability.|Stability ball hamstring curl
549 =other,floor_sliders Lie face up with heels on sliders and knees slightly bent.|Sliding hamstring curl
`)
group('legs','l','Draw the heels toward your seat by bending at the knees.|Return slowly without locking your knees.','Keep thighs and hips steady.',`
455s - Lie face down with machine pivots at knees and pad just above heels.
627s =bands,z,g Sit facing a secure low anchor with a band fastened at your ankles.
777us - Stand with one knee aligned to machine pivot and pad above heel.
`)
group('legs','l','Lower forward from knees with hips extended.|Bend knees to pull your torso back upright.','Start with a short range and coaching on the apparatus.',`
302a - Secure feet in a glute-ham machine, knees supported by the rounded pad.
`)
group('legs','l','Straighten the working knee and pause.|Lower without letting the plates drop.','Keep hips against the seat.',`
690us - Align knee and machine pivot with pad just above one ankle.
`)
group('legs','l','Slowly bend both knees, drawing the sled toward you.|Stop before hips roll up. Push through both feet to extend.','Keep knees soft at the top and re-engage the safety when finished.',`
480 - Set safety stops and place feet just inside hip width on the press platform.
`)
group('legs','l','Draw the working leg inward toward your center.|Let it open slowly back to the start.','Keep toes forward and chest upright.',`
39u g,f Stand sideways to a low anchor with band attached at near ankle and one hand supported.
116u a Stand side-on to a low pulley with cuff on near leg. Hold the frame.
`)
group('legs','l','Move the pads apart at a steady pace.|Pause and let thighs come back together.','Keep your back against the support.',`
828s - Sit with the pads outside your knees and feet on supports.|Seated hip abduction
`)
group('legs','l','Bring your knees inward against the pads.|Ease back to a comfortable width.','Start with a modest opening and light load.',`
829s - Sit with the pads inside your thighs and feet supported.|Seated hip adduction
`)
group('legs','l','Reach one heel behind you against resistance.|Pause as the glute tightens and ease forward again.','Keep hips facing forward and back still.',`
327u g,f Face a low anchor with band at one ankle. Brace one hand on a stable support.
512u a Face a low cable with cuff on one ankle. Hold the frame for balance.
`)
group('legs','l','Bring your knee forward and upward against resistance.|Lower slowly to standing.','Avoid tipping backward.',`
328u g,f Stand facing away from a low anchor, band secured to one ankle. Use hand support.
`)
group('legs','l','Push through the balls of your feet to lift the heels.|Pause briefly and lower gradually.','Keep weight even across the forefoot without bouncing.',`
58 b,pad Sit with a padded light bar across the lower thighs, feet flat.
136s - Sit in the calf press, legs nearly straight and forefeet supported.|Straight-leg machine calf press
137 - Set leg press stops with knees soft and forefeet securely supported.
139 - Stand on the center of an intact band with ends at shoulders.
244us s Sit with one light weight supported on your thigh above the knee.
710 - Adjust Smith stops and stand under the bar with feet flat, bar on upper back.
751 r Stand inside a rack with a light bar across upper back.
761s - Stand with shoulders under machine pads and feet secure on the step.|Standing machine calf raise
763s - Stand on level ground with weights at your sides.
`)
group('legs','l','Keep heels planted and lift your toes toward your shins.|Lower the forefeet slowly.','Use minimal load and a small range.',`
720 - Set Smith safeties, bar across upper back and feet just forward on flat ground.|Smith machine toe raise|Shins
`)
group('pull','a','Reach straight up by moving the shoulder blades forward.|Lower them slowly back onto the pad.','Keep the elbows nearly straight throughout.',`
54 i,r,x Recline holding a light bar over your chest.|Incline barbell scapular press
230 i Recline with weights over your chest, palms facing in.|Incline dumbbell scapular press
706 =gym,Smith_machine,i,x Set safety stops and recline beneath a light bar above upper chest.|Smith incline scapular press
`)
group('pull','a','Raise arms out to the sides up to shoulder level.|Pause and lower slowly.','Let elbows stay soft and keep shoulders away from ears.',`
131 s,j Sit between low cables and take the opposite handles.
413 - Stand securely on the middle of an intact light band, one end in each hand.
457u b Lie on one side with a light weight resting against the top thigh.
493u i Lean sideways against an inclined bench with weight in upper hand.
511us - Stand with one light weight beside a thigh and free hand on a fixed support.
660s s Sit with feet grounded, weights by your sides.
779u y Stand side-on to a low pulley holding the handle in your far hand.
`)
group('pull','a','Raise the load in front to about shoulder height.|Lower slowly with a soft elbow bend.','Keep the ribs down and avoid using momentum.',`
290 n Stand over a low cable facing away with the handle at thighs.
293 i Lie chest down on the incline holding light weights below shoulders.
295 =other,weight_plate Stand holding a light plate securely by the sides.
692 - Stand with one dumbbell held securely in both hands at waist height.|Two-hand dumbbell front raise
`)
group('pull','a','Raise arms in a shallow V to shoulder height.|Return smoothly to your sides.','Keep thumbs pointed up.',`
242s - Stand with light weights beside thighs, arms slightly forward.
`)
group('pull','a','Raise both arms to the front and lower.|Raise both to the sides and lower again.','Use light weights and stop at shoulder height.',`
14 - Stand with arms beside thighs and elbows soft.
`)
group('pull','a','Raise arms to the sides below shoulder level.|Sweep them forward, then lower in front. Reverse the path.','Keep your range small and pain free.',`
675 - Stand tall with very light weights held at your sides.
`)

group('core','p','Curl your torso toward your thighs as you breathe out.|Lower slowly without lifting your feet.','Keep your neck relaxed and avoid rocking upward.',`
0 - Lie on your back with knees bent. Stop three quarters of the way up.
286 - Lie back with soles together, knees open and hands reaching forward.|Butterfly sit-up
696 - Lie back with knees bent, feet flat and arms reaching forward.
`)
group('core','p','Curl your ribs toward your pelvis as you exhale.|Pause briefly and uncurl slowly.','Use a short range and keep your neck long.',`
2s - Sit with feet supported and shoulder pads adjusted to your height.|Abdominal crunch machine
113 o Kneel facing the high pulley, holding rope ends by your ears.|Kneeling cable crunch
130 b,o Sit facing away from a high cable with rope ends beside your ears.
183u - Lie on your back, knees bent. Turn one shoulder toward the opposite raised knee as you curl.
188 - Lie on your back, knees bent, arms extended toward the wall behind you.|Long-arm crunch
189 =ball Lie with calves resting on the ball and hips and knees bent.|Ball-supported leg crunch
198 d Secure feet at the top of a shallow decline, arms folded.
203u d Secure your feet on a shallow decline. Turn one shoulder toward the opposite knee as you curl.
262 - Rest your mid-back over the ball and plant both feet wide.|Stability ball crunch
400u o Kneel facing the high pulley, rope beside ears. Aim one shoulder toward opposite knee.
485u - Lie face up with both bent knees resting on one side and shoulders square.|Bent-knee oblique crunch
791 o Stand facing the high pulley with rope ends at shoulders and knees soft.
831 - Lie back with legs raised above hips, reaching hands toward your toes.|Vertical toe reach
842 - Lie on your back with knees bent toward chest and hands reaching for heels.
862 - Lie with knees bent and a light ball held against your chest.|Medicine ball crunch
`)
group('core','p','Bring thighs toward chest, lifting the tailbone slightly.|Lower your hips and ease your knees away without arching.','Keep the motion small and avoid using momentum.',`
126 a Lie with feet toward the low cable and both ankles in secure cuffs.
180 - Lie back, arms overhead. As knees rise, reach arms around your shins.|Cocoon tuck
205a d Lie head uphill on a shallow decline, holding fixed handles above you.
274 b Lie on a flat bench with legs beyond the end and hands on edges.
420 - Lie flat with hands by sides and heels hovering close to the floor.|Lying knee tuck
`)
group('core','p','Draw the knees toward your chest.|Pause and extend to the start without dropping your hips.','Brace your trunk and breathe out on the tuck.',`
263a - Start in a high plank with shins on the ball.|Stability ball knee tuck
653 b Sit on a flat bench, hands on edges, with knees soft and feet elevated.
817a =other,suspension_straps,g Brace in a high plank with feet in low, secure straps.|Suspended knee tuck
`)
group('core','p','Lift your legs in front toward hip height.|Pause and slowly lower until still.','Avoid swinging from the shoulders.',`
321a h Hang from a stable bar with hands over it and knees slightly bent.
397a parallel_bars Support your body on the bars and bend both knees before lifting.|Parallel bar knee raise
`)
group('core','p','Lift legs and shoulders toward each other.|Pause in balance, then lower slowly.','Bend your knees to shorten the lever.',`
367a - Lie face up with arms extending overhead and legs long.
673u - Lie on one side with lower arm extended on floor and legs stacked.
`)
group('core','p','Reach forward slowly, keeping a straight line from hips to shoulders.|Pull back before the lower back begins to arch.','Start with just a few centimeters of movement.',`
3a =other,ab_wheel Kneel with wheel beneath shoulders and both hands on the handles.|Kneeling ab wheel rollout
43a round_plates,collars Kneel with a light bar on matching round plates under shoulders.|Kneeling barbell rollout
815a =other,suspension_straps,g Stand facing away from the anchor with handles at chest height and arms extended.
`)
group('core','p','Draw one knee in while extending the opposite leg.|Turn the opposite shoulder toward the bent knee and alternate smoothly.','Keep your lower back supported.',`
7 - Lie flat, knees over hips, hands resting lightly by ears.|Bicycle crunch
`)
group('core','p','Reach one hand toward the same-side heel, bending gently to the side.|Return to center and alternate sides.','Keep your chin a little away from your chest.',`
10s - Lie back with knees bent, heels near hips and shoulders lifted slightly.
`)
group('core','p','Open legs slightly, then cross one ankle above the other.|Repeat with the opposite ankle above.','Raise both legs higher if your back starts to arch.',`
625t - Lie face up, arms at sides, legs raised diagonally.|Horizontal scissor kicks
`)
group('core','p','Lift your hips toward the ceiling.|Pause and lower until your body forms a straight line.','Press your forearms into the floor.',`
108 - Begin in a forearm plank with feet hip width.|Forearm plank pike
`)
group('core','p','Bend slightly to one side without turning your shoulders.|Return to upright under control.','Keep hips still and use a small range.',`
62u - Stand tall with a very light training bar across the upper back.
247u - Hold one weight beside your thigh. Bend toward that hand.
492u y Stand sideways to the cable with near hand at shoulder. Bend away from the pulley.
`)
group('core','p','Turn your rib cage a short distance to one side.|Return through center and turn the other way.','Keep the movement slow and stop before your back rounds.',`
548 =other,weight_plate Sit with knees bent, feet grounded and light plate close to chest.
622 - Sit leaning back slightly with feet flat and hands together.
832 - Sit tall on a stability ball, feet wide and arms crossed.
`)
group('core','p','Guide the handle across your body with both hands.|Turn hips and shoulders together and control the return.','Let the trailing foot pivot with you.',`
129u y Stand sideways to a chest-height cable, arms slightly bent.|Standing cable rotation
534u y Stand side-on to a chest-height pulley. Press arms forward before turning and draw them in on return.
759u y Stand beside a low cable and lift diagonally toward the opposite shoulder.
760u y Stand beside a high cable and draw down toward the opposite hip.
`)
group('core','c','Hinge forward from the hips, then lift your chest until your body forms a straight line.|Pause and fold forward slowly.','Stop at neutral without arching backward.',`
333 =other,back_extension_bench Secure ankles and set the pad below your hip crease.|Bench back extension
`)
group('core','c','Lift your legs slightly using your glutes.|Lower slowly without swinging.','Keep the lift small and your lower back comfortable.',`
600a - Lie face down on the reverse extension pad, holding the handles, hips just beyond the edge.
811 - Lie face down with arms long. Gently float your hands as your legs rise.|Prone arm and leg lift
`)
group('pull','a','Rotate the forearm outward while keeping the elbow still.|Return slowly through a small arc.','Keep a right angle at the elbow and use minimal resistance.',`
265us - Lie on your side with a light weight in the top hand and elbow at your waist.|Side-lying dumbbell external rotation
266us g Stand side-on with far elbow tucked, holding a light band anchored at elbow height.
267u y Stand sideways to an elbow-height pulley with far elbow tucked.
`)
group('pull','a','Bring your hand toward your abdomen without moving your elbow.|Ease back slowly.','Use light resistance and avoid turning your torso.',`
119u y Stand side-on to an elbow-height pulley, near elbow tucked and bent 90 degrees.
357us g Stand sideways to an elbow-height band anchor with near elbow at waist and bent 90 degrees.
`)
group('pull','a','Extend arms along the line of your torso.|Return slowly toward shoulder height.','Use a training bar and keep your neck in line with your spine.',`
23a i Lie chest down on an incline with a light bar below your chin, elbows bent.|Prone incline bar press
`)
group('pull','a','Turn the plate as if steering in one direction, return and reverse.|Rest by lowering the plate with control.','Keep elbows slightly bent.',`
144t =other,weight_plate Hold a light plate at chest height in both hands, arms reaching forward.|Steering wheel plate turn
`)
group('pull','c','Press palms together gently and breathe steadily.|Ease out of the squeeze.','Keep shoulders relaxed.',`
362st - Stand or sit with palms together in front of chest, elbows out.|Isometric chest squeeze
`)
group('core','p','Pass the bell around one thigh and between legs to the opposite hand.|Repeat on the other side to trace a figure eight.','Use a very light bell and pass it slowly.',`
377at - Stand wide and hinge forward with knees soft and back long.
`)
group('core','a','Circle the bell slowly around your head, keeping it clear of your neck.|Pause in front and reverse.','Use a light bell and keep your ribs down.',`
378a - Stand with the bell held securely by the horns in front of your chest.
`)

group('core','w','Lift one knee and drive the opposite arm forward.|Keep the rhythm smooth as you change sides.','Start with short, controlled steps and keep the trunk steady.',`
24st =other,supervised_pool Stand in waist-deep water near a rail with the pool floor under your feet.|Shallow-water jogging
271t - On a flat surface, step and hop lightly off one foot before setting the other down.|Rhythmic skipping
`)
group('core','w','Keep both palms pressed into the wall and lift one knee toward your chest.|Keep the rhythm smooth as you change sides.','Start with short, controlled steps and keep the trunk steady.',`
430t w Lean forward into a solid wall with arms straight and heels lifted.|Wall march drill
`)
group('core','w','Step back slowly, pushing through each forefoot to pull the sled.|Come to a full stop before turning to reset.','Keep the handles clear of your legs. Walk only on a clear lane.',`
32t =other,sled_and_straps Face a lightly loaded sled, grasp both handles and take up slack.|Backward sled drag
`)
group('core','w','Lean into the handles and take short alternating steps.|Maintain a steady pace and slow to a stop.','Keep the back long and clear the entire lane before starting.',`
702t =other,push_sled Grip the high handles of a light sled, feet staggered.
`)
group('core','l','Shift gently between feet while keeping the board almost level.|Step down with support, one foot at a time.','Use continuous support and keep the board away from obstacles.',`
34t =other,balance_board,fixed_rail Hold a fixed rail with both hands and carefully stand on a low balance board with soft knees.|Supported balance board shifts
`)
group('core','w','Lift one hand a little while the other drops to create alternating waves.|Set both ends down under control.','Keep wrists relaxed and avoid shrugging.',`
68t =other,battle_ropes,g Face the anchor with knees bent and one rope end in each hand.|Alternating rope waves
`)
group('core','w','Pedal in smooth circles, keeping knees in line with toes.|Ease the pace gradually before stopping.','Check that the knees stay slightly bent at the far end of the pedal stroke.',`
88t =other,bicycle,helmet Use a bike that fits on a clear, level cycling path. Check brakes and tires first.|Outdoor cycling
269t - Set the saddle height. Push and pull the moving handles in rhythm with your feet.
585st - Adjust the seat so your back stays against the support and feet rest securely on the pedals.
`)
group('core','w','Step both feet back into a high plank, one at a time.|Step back in, then stand tall and reach overhead.','Keep your hips level during the plank and pause before standing.',`
107t - With feet hip width, bend down and plant both hands on the floor.|Step-back burpee
`)
group('core','w','Step sideways and cross the trailing foot in front.|Step sideways again and cross it behind. Reverse direction in clear space.','Practise slowly before increasing speed.',`
145t - Stand with knees soft and arms out on a clear stretch of floor.|Grapevine steps
`)
group('core','w','Drive the pedals forward through a continuous oval path.|Use an easy resistance and slow to a stop before getting off.','Keep feet flat and avoid leaning on the handles.',`
261st - Hold the fixed handles and step onto the lower pedal first, then the other.
`)
group('core','w','Extend the hips and knees to jump a short distance.|Land softly on both feet and pause to regain balance.','Use a forgiving surface and stop if landings become heavy.',`
284a - Stand with feet shoulder width and sit back into a shallow squat. Jump straight up.|Bodyweight jump squat
285a - Set feet wide, bend hips and knees and let arms hang between thighs. Hop slightly forward.|Wide-stance frog hop
778a - Swing arms back as you hinge forward, then drive arms forward for a horizontal jump.|Standing broad jump
412a =other,flat_marker Stand beside a flat floor marker, knees soft. Jump sideways across it and back.|Side hops over a line
`)
group('core','w','Push off the supporting foot and hop onto the opposite foot.|Bend the landing knee, steady yourself and repeat on the other side.','Keep the landing knee aligned with the middle toes. Practise without jumping first.',`
12a - Start on one foot with hips back. Aim slightly forward and across a clear space.|Diagonal bounds
410a - Start on one foot, knee soft and hips back. Aim directly to the side.
`)
group('core','w','Jump only high enough to switch your feet in the air.|Land with both knees bent and pause to balance.','Train controlled split squats first and use a non-slip surface.',`
740a - Start in a short split stance, then bend both knees just a little.
`)
group('core','a','Lower the weights to your sides as you sit back into a shallow squat.|Stand before raising the weights out to your sides again.','Stop the raise below shoulder height. Keep elbows soft.',`
360a - Stand tall with very light dumbbells out to the sides and palms down.|Dumbbell squat and lateral raise
`)
group('core','w','Keep the elbows bent as one arm swings forward and the other back.|Alternate at a rhythm that keeps your torso still.','Keep hands relaxed and shoulders down.',`
399st - Kneel upright on padding with elbows at right angles.|Kneeling running arms
`)
group('core','c','Step forward and press the ball from your chest toward the target.|Let it fall and settle before picking it up to reset.','Clear the area and never try to catch a rebound.',`
468a =med,rated_wall Face a purpose-built throwing wall with a light, non-bouncing ball held at chest height.|Medicine ball wall pass
`)
group('core','l','Take small diagonal steps forward, maintaining gentle outward tension.|Pause and walk backward along the same path.','Keep knees aligned with toes throughout.',`
474t - Place a loop band above your knees, feet hip width. Soften knees and hinge slightly.
`)
group('core','w','Turn the rope forward from the wrists.|Hop just high enough for the rope to pass under both feet and land softly.','Keep elbows near your ribs and use a flat, clear surface.',`
615t =other,jump_rope Stand with the rope behind your heels, handles beside your hips.|Jump rope
`)
group('core','w','Push with both legs, tip the trunk back a little, then draw the handle to your ribs.|Straighten your arms, hinge forward and bend your knees to slide back.','Keep your back long and avoid jerking the handle.',`
619t - Sit on the rowing machine, strap in your feet and grip the handle with straight arms.|Indoor rowing
`)
group('core','w','Press through the feet and pull the oar handles toward your ribs.|Release the blades from the water and glide back into position.','Learn blade handling and water safety with a qualified coach before rowing.',`
618at =other,rowing_shell,oars,flotation_vest In a supervised boat on calm water, slide forward with arms long and place the blades in the water.|On-water rowing
`)
group('core','w','Build gradually into short running strides with relaxed arms.|Reduce speed to a walk before stopping.','Keep your gaze ahead and shorten the stride if balance changes.',`
621t - Attach the safety clip and start the treadmill at a walking pace.|Treadmill run
833t =other,trail_shoes Walk a clear, easy trail first, checking the surface before jogging.|Trail walk and jog
`)
group('core','w','Extend a relaxed straight punch and draw it back to guard.|Alternate hands, allowing a small pivot of the rear foot.','Avoid snapping the elbow straight. Keep the space around you clear.',`
664t - Stand with one foot slightly forward, knees soft and hands by your cheeks.
`)
group('core','w','Push one skate diagonally back as you glide on the other.|Repeat on the other side, then slow down using your practised brake.','Practise braking with an instructor before linking strides.',`
698at =other,inline_skates,helmet,pads Start on a clear level skating surface, legs slightly bent and feet in a narrow V.|Inline skating
`)
group('core','p','Step one foot toward the elbow on that side and move the opposite hand forward.|Repeat with the other hand and foot to crawl forward.','Take short steps, keeping your hips close to level.',`
735at - Start in a high plank with space to travel forward.
`)
group('core','w','Press through each foot in turn at a comfortable rate.|Slow down fully before stepping off.','Stand tall with only light pressure on the rails.',`
749t - Hold the rails and place both feet on the separate pedals. Begin at low resistance.|Pedal stair stepper
798t - Use the rails as you step onto the moving staircase at the slowest speed. Place each foot fully on a step.|Revolving step mill
`)
group('core','w','Use small alternating kicks from the hips and breathe regularly.|Keep your hips near the surface and pause at the wall.','Swim only in a supervised pool within your ability. Rest before fatigue affects form.',`
393t =other,supervised_pool,kickboard In shallow water grip the board in front of you with soft elbows. Keep your neck relaxed.|Kickboard flutter kicks
821t =other,supervised_pool Float on your back, eyes upward. Reach one arm overhead while the other pulls toward your hip. Alternate smoothly.|Backstroke
824t =other,supervised_pool Reach one arm ahead as the other pulls under your body. Alternate, rolling your body to breathe to the side.|Freestyle swimming
`)
group('core','w','Sweep your hands outward then inward under your chest to breathe.|Reach forward as the feet sweep back and together. Glide briefly before repeating.','Use a supervised pool, stay within your ability and avoid forcing the knees apart.',`
822t =other,supervised_pool Start in a long floating position with hands together. Draw heels gently toward the hips as the arms pull.|Breaststroke
`)
group('flex','m','Move slowly back and forth over a short section of muscle.|Use your supporting limbs to adjust pressure.','Stay away from bones, joints and tender or numb spots.',`
4ut - Lie face down on forearms. Bend one knee out to the side and place the roller under the inner thigh.|Inner thigh roll
22ut =roller Kneel on hands and knees with the roller beneath the muscle just outside one shin bone.|Front shin roll|Shins
142uts - Sit with one calf across the roller, hands behind you and the other foot planted.|Calf roll
281uts =other,massage_ball,z Sit and rest the arch of one foot on a soft massage ball.|Foot arch roll|Feet
313uts - Sit with one thigh on the roller, hands behind you and opposite foot flat.|Hamstring roll
414ut - Lie on your side with the roller along the broad back muscle below your armpit. Brace on the other hand and feet.|Lat roll
545uts - Sit on the roller with both feet planted and hands behind you. Lean slightly onto one buttock.|Glute roll
579ut - Prop yourself on forearms with one front thigh on the roller and other knee bent out for support.|Front thigh roll
`)
group('flex','m','Draw small smooth circles.|Reverse direction halfway through.','Stay within an easy range without forcing the joint.',`
20uts - Sit on the floor, support one calf in your hands and circle that foot.
256ts - Stand with fingertips resting on shoulders. Move the tips of both elbows.
326ut - Start on hands and knees. Lift one bent knee and circle it from the hip with your back level.|All-fours hip circles
396ts w Stand facing a wall with hands supported. Soften knees and trace a tiny circle with your hips while knees track toes.|Supported knee mobility|Quads, Calves
773ts - Stand with feet hip width and hands on hips. Shift your pelvis forward, sideways and back.
880ts - Bend elbows at your sides and loosely close both hands. Rotate from the wrists.
`)
group('flex','m','Ease toward a light stretch behind the thigh.|Breathe evenly, then soften the knee to release.','A slight bend in the knee is fine.',`
1uts - Lie on your back with one thigh vertical and knee bent to a right angle. Support the thigh and reach heel upward.|90/90 hamstring stretch
314uts =other,f Lie on your back and loop a strap around one foot. Use it to guide that leg up while the other knee stays bent.|Strap-assisted hamstring stretch
416uts =other,doorway Lie face up beside a doorway. Rest one leg up the wall and let the other lie through the opening.|Wall hamstring stretch
620uts - From half kneeling shift hips back over your rear knee. Extend the front leg with heel down.|Half-kneeling runner stretch
645ts - Sit with both legs forward and knees soft. Tip your chest forward from the hips.
772uts =home,w Stand with a hand against a wall. Place one heel forward, lift the toes and hinge back.|Supported standing hamstring stretch
827ts - Sit with legs apart in a comfortable V. Walk hands forward between legs, keeping your chest open.|Seated straddle stretch
`)
group('flex','m','Pause at the first gentle stretch along the front thigh.|Slowly ease the knee out of the bend.','Avoid tugging the foot or arching the back.',`
8ut - Kneel on all fours. Keep one thigh vertical and actively draw that heel toward your seat.|All-fours quad stretch
458uts - Lie face down, bend one knee and hold that ankle gently while keeping both hip bones down.|Prone quad stretch
489uts - Lie on one side with head supported on your arm. Bend the top knee and guide the ankle toward your seat.|Side-lying quad stretch
769ut =other,t,w Stand facing the wall with hands braced and rest the top of your rear foot on a low padded step. Tuck your pelvis gently.
`)
group('flex','m','Gently tuck your tailbone and shift forward a little.|Hold with your trunk tall before easing back.','Look for a mild stretch at the front of the rear hip.',`
404uts - Kneel on one knee with the other foot planted ahead. Tighten the glute on the kneeling side.|Half-kneeling hip flexor stretch
774uts =home,w Stand in a split stance with one hand against a wall. Raise the rear heel and soften both knees.|Standing hip flexor stretch|Hip flexors, Quads
`)
group('flex','m','Let the inner thighs relax as you exhale.|Bring the knees closer together slowly, supporting them as needed.','Avoid pushing on the knees.',`
5ts - Lie on your back, soles together and knees falling apart only as far as comfortable.|Reclined butterfly
308ts - Sit with soles together and hands on ankles. Hinge forward gently.|Seated butterfly fold
677ut - Lie on your side with both knees bent. Support your top thigh with your hand as it opens toward the ceiling.|Side-lying inner thigh stretch
`)
group('flex','m','Relax into a mild stretch across your outer hip.|Breathe quietly before returning to center.','Keep the pelvis supported. Avoid pressure on the knee.',`
21uts - On your back rest one ankle across the opposite thigh above the knee. Draw the supporting thigh toward your chest.|Reclined figure four
335ut =other,f Lie down face up and loop a strap around one foot. Raise that leg and guide it a few inches across your midline.|Strap-assisted outer hip stretch
395uts - Lie face up and support one bent thigh with both hands. Draw it toward the opposite shoulder.|Cross-body glute stretch
523uts - Lie face up, knees bent. Wrap hands behind one thigh and draw it toward your chest.|Single knee hug
647uts - Sit with feet on floor and hands braced behind. Cross one ankle over the opposite thigh and sit a little taller.|Seated figure four
`)
group('flex','m','Hold a mild calf stretch without lifting the heel.|Release gradually.','Stop if you feel discomfort in the Achilles tendon.',`
637uts =other,f Sit with one leg forward, a strap around its forefoot. Guide toes gently toward the shin.
792uts w Brace hands against a wall in a short staggered stance. Bend the back knee with that heel planted.|Bent-knee calf stretch
`)
group('flex','m','Take a few unhurried breaths into the back of your ribs.|Unfold slowly to return.','Keep the head supported or in line with the spine.',`
160ts - Kneel with knees comfortably apart. Sit toward heels and walk both hands forward on the floor.
330ts - Kneel facing a stability ball. Rest chest on the ball and wrap arms around it with knees grounded.|Kneeling ball hug
331ts - Lie on your back and bring both bent thighs toward your chest with hands supporting their backs.|Double knee hug
577t - Drape your hips over a stability ball. Keep hands and toes grounded and let your upper body relax over the curve.|Supported ball fold
849ts - Sit on the floor with knees bent and feet flat. Hug your thighs from underneath and round your upper back.|Seated thigh hug|Upper back
850ts - Stand with fingers linked in front. Reach your hands away and allow the shoulder blades to spread.
`)
group('flex','m','Turn your chest gently to one side, keeping the movement small.|Pause for an easy breath and return to center.','Follow the turn with your eyes without pulling on your head.',`
192uts - Sit upright with one bent leg crossed over the other and the hand on that side behind you. Turn toward the raised knee.|Seated twist
361uts - Lie on one side with bent knees stacked and arms reaching forward. Open the top arm toward the opposite side.|Side-lying open book|Mid-back, Chest
472uts - Stand with feet under hips, arms folded over your chest and hips facing forward.|Standing upper back rotation
879ut - From a low lunge with rear knee down, plant the hand opposite your front foot. Open toward that foot, lifting free arm.
`)
group('flex','m','Breathe in as you let your elbows open a few inches.|Exhale and bring the elbows forward.','Keep the ribs down and avoid pulling on the head.',`
70ts =home Stand tall and rest your fingertips behind your ears, elbows slightly forward.|Standing chest opener
`)
group('flex','m','Breathe out and gently round the spine, letting the head follow.|Inhale and return to a comfortable neutral position.','Move through your whole back without forcing the bend.',`
146ts - Start on hands and knees with hands under shoulders and knees under hips.|Kneeling cat stretch|Upper back, Lower back
`)
group('flex','m','Tip forward from your hips until the back of the extended thigh feels a gentle pull.|Breathe quietly before coming upright.','Keep the long leg relaxed and slightly bent.',`
150uts =other,z Sit toward the front of a stable chair with one heel forward, toes up and other foot flat.|Chair hamstring stretch
`)
group('flex','m','Send your hips back and lower your chest slowly between your arms.|Pause and then step closer to stand upright.','Use only a firm support that cannot slide or tip.',`
151ts =other,z,w Brace a high-backed chair against the wall. Stand behind it and rest your hands on the backrest.|Chair lat stretch
`)
group('flex','m','Reach your hands forward and slowly bend from your hips.|Rest for a breath and then uncurl to sitting.','Keep both feet flat and avoid rounding sharply.',`
153ts =other,z Sit with feet slightly wider than hips on a sturdy chair. Extend your arms over your thighs, palms facing in.|Seated forward reach|Upper back, Shoulders
`)
group('flex','m','Turn your chest away from the supported arm just until you feel a light stretch.|Pause and unwind slowly before lowering the arm.','Keep the shoulder down and avoid locking the elbow.',`
154uts =other,doorway Stand in a doorway and place one forearm vertically against the frame with elbow a little below shoulder height.|Doorway chest stretch
159ut w Kneel near a stability ball braced against a wall. Lay one forearm on top of the ball out to the side.|Kneeling ball chest opener
`)
group('flex','m','Nod very slightly, letting your chin drop toward your collarbone.|Pause, then slowly return your gaze to the horizon.','Keep your hands off your head. Stop for dizziness or tingling.',`
162ts - Sit tall on the floor with shoulders relaxed and gaze forward.|Gentle neck nods
`)
group('flex','m','Reach forward, allowing your shoulder blades to slide apart.|Bring your hands in toward your ribs with elbows close to your body.','Move with your breathing and keep your shoulders away from your ears.',`
252ts - Stand in a relaxed staggered stance with arms out in front at chest height, thumbs up.|Standing back reach
`)
group('flex','m','Open both arms to the sides at a comfortable height.|Return your hands toward the center without swinging.','Keep a soft bend in each elbow and avoid arching your back.',`
253ts - Stand with your knees soft and hands facing each other at chest height.|Dynamic chest opener
`)
group('flex','m','Lift the free leg forward from the hip until you feel mild tension behind your thigh.|Lower it slowly and touch the heel down between lifts.','Keep your trunk still and use a small range.',`
294uts w Stand beside a wall with one hand braced, weight over the nearer foot and both knees soft.|Supported front leg sweep
`)
group('flex','m','Walk your hands forward one at a time, stopping before your hips dip.|Walk them back toward your feet, bend your knees and stand.','Use a short range and pause if your wrists feel uncomfortable.',`
337t - Stand with feet apart and soften your knees. Hinge forward and place your hands on the floor.|Inchworm walkout
`)
group('flex','m','Keep palms down as you shift your hips slightly toward your heels.|Return to the start as soon as you feel a mild forearm stretch.','Keep the elbows soft. Never force your wrists into a deep angle.',`
402t - Kneel with hands on the floor ahead of the knees, fingers angled gently outward and most weight on the legs.|Kneeling wrist rocks
`)
group('flex','m','Ease your bent knees to one side while the opposite shoulder stays relaxed on the floor.|Breathe and return to the middle.','Use a small arc and keep the knees together.',`
448uts - Lie on your back with knees bent, feet flat and arms resting out to your sides.|Supine knee sway|Hips, Lower back
`)
group('flex','m','Press your hips gently back and away from the reaching hand.|Take a breath into your side before easing back.','Keep the reaching arm in a comfortable position without shrugging.',`
513uts w Stand facing a wall. Rest one palm on it above shoulder height and take a small step back.|Wall lat stretch
528ut =other,b Kneel facing a firm bench. Extend one arm along the bench, palm inward, while the other hand supports you.|Single-arm bench lat stretch
670uts - Lie on one side with knees bent. Support your head on the bottom arm and reach your top arm overhead along the floor.|Side-lying lat reach
`)
group('flex','m','Reach upward slowly through both hands, breathing into your sides.|Pause and lower your arms with control.','Keep your ribs over your hips without leaning backward.',`
531ts - Stand with feet below hips and palms facing each other. Raise both arms toward the ceiling.|Standing overhead reach|Shoulders, Sides
657ts - Sit cross-legged on the floor with your back tall and fingers interlaced. Turn palms up and raise hands overhead.|Seated overhead reach|Shoulders, Sides
`)
group('flex','m','Let your hand settle behind the upper back with your elbow pointing up.|Pause, then straighten your arm gradually before lowering.','Keep the neck relaxed. Avoid pushing down on the elbow.',`
532uts - Stand tall and reach one arm up, bending the elbow so the hand reaches toward the same shoulder blade.|Overhead triceps stretch
`)
group('flex','m','Turn the palms up and gently straighten your elbows, reaching back a little.|Relax your arms toward your sides.','Keep your shoulders down and avoid forcing the elbows straight.',`
633ts - Sit on the floor, feet flat and knees bent. Let both arms hover just behind your hips.|Seated biceps reach
`)
group('flex','m','Draw your upper arm gently across your chest.|Breathe steadily, then release and lower both arms.','Support the upper arm away from the elbow joint.',`
669uts - Stand tall, bring one arm across your body below shoulder height and cradle it with the other arm.|Cross-body shoulder stretch
`)
group('flex','m','Tilt one ear slightly toward the shoulder on that side.|Pause for one comfortable breath and return upright.','Do not pull on your head. Stop if you feel tingling or dizziness.',`
678uts - Stand comfortably, looking straight ahead with your jaw relaxed and both shoulders level.|Gentle side neck tilt
`)
const normalized = s => s.toLowerCase().replace(/[^a-z0-9]/g,'')
for (const key of ['id','title']) {
  const ids = new Set()
  for (const ex of all) {
    const value = normalized(ex[key])
    assert(!ids.has(value),'Duplicate ' + ex[key])
    ids.add(value)
  }
}
all.sort((a,b) => a.title < b.title ? -1 : a.title > b.title ? 1 : 0)
const rows = all.map(ex => JSON.stringify(ex)).join(',\n')
assert(!/[<>]/.test(rows))
fs.writeFileSync(path.join(__dirname,'../app/reference.js'), '// Generated by src/reference.cjs. See docs/exercises.md for provenance.\nwindow.extraExercises = [\n'+rows+'\n]\n')
console.log(all.length,'reference guides')
