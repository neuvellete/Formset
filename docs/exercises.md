# Exercise library

All 584 regular exercises include a looping GIF and written cues. The 100 quick guides also appear in multi-exercise routines. The 484 detailed guides include a starting position, movement steps, a form cue, muscles, level and equipment. You can practise an individual movement from its guide or [customize a regular workout](swap.md). A separate set of 16 drills appears only in [Calisthenics](calis.md).

GIFs are drawn locally from pose data when you open a guide or practise a movement. Use Pause and Next frame to inspect the motion. With reduced motion enabled, use Play to begin. Library thumbnails are still images to keep browsing responsive. The stylized illustrations simplify equipment, grip and depth. Read the technique cues before training.

The equipment filter groups related items. Gym machines include cables. Barbell includes EZ bars and trap bars. Exercise ball includes stability and medicine balls. Check each guide for accessories, safe supports, anchors and spotters. A workout using body weight can still require a wall. Choose a movement appropriate for your ability and space. Get coaching for unfamiliar lifts. For outdoor or water activities, read the guide before you start and leave the device in a safe place.

## How the written guides were made

Exercise identifiers, some names and muscle tags come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), a public domain JSON collection adapted from [wrkout](https://github.com/wrkout/exercises.json). See the [Unlicense](../src/free-exercise-license.txt). Formset includes no photos from those databases. The written instructions, training levels, timing and equipment checks are maintained separately in this project. Related movements share technique cues. Variations can change grip, body position, load type or equipment.

The 36 additional home guides include 12 resistance movements, 12 cardio movements and 12 mobility or balance drills. Their intensity estimates are stored with their cues in `app/bodyweight.js`, `app/cardio.js` and `app/mobility.js`.

Activity intensities for the 448 reference guides are rough group estimates in METs. Mobility uses 2.3. Conditioning uses 4, 5.5 or 7 for the three levels. Other exercises use 3, 3.5 or 5. These are broad proxies. Individual activities and effort can differ substantially. See [energy calculations](energy.md).

## Rebuilding

The committed app/reference.js works offline. To regenerate it, supply a local copy of [dist/exercises.json](https://github.com/yuhonas/free-exercise-db/blob/main/dist/exercises.json) from Free Exercise DB. The audited snapshot contains 887 rows and has the SHA-256 digest below.

    11a126919fd0778c7fc9b696ecee9f003876bd854f830d9def5fe02727884755

Run the following from the repository root.

    node src/reference.cjs /path/to/exercises.json
    npm ci --prefix fonts --ignore-scripts
    node src/merge.cjs
    node check/reference.cjs
    node check/decode.cjs

The generator checks the exact input digest because selections use ordered offsets. If upstream changes, review the selected identities, equipment and form cues before updating the expected digest. The tests use the packaged files alone and check the two libraries together for duplicate titles and IDs.
