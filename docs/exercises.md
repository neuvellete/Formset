# Exercise library

All 584 regular exercises include a 3D demonstration, a looping GIF and written cues. The 100 quick guides also appear in multi-exercise routines. The 484 detailed guides include a starting position, movement steps, a form cue, muscles, level and equipment. You can practise an individual movement from its guide or [customize a regular workout](swap.md). A separate set of 16 drills appears only in [Calisthenics](calis.md).

## How to study a movement

1. Open an exercise in the library, in an active workout or from a calisthenics level. With reduced motion enabled, tap **Play** to start the demonstration.
2. Drag horizontally to look around the body and vertically to change elevation. With a keyboard, focus the model and use the arrow keys. **Best** restores the suggested angle. Open **Full body** to follow the upper body, lower body, hands or feet in close-up. **Joints** draws two lines through the shoulders, hips and limbs. These lines represent the model’s alignment. The app does not use a camera or assess your own form.
3. Choose **½×** or **¼×** to slow the movement, scrub the timeline or use **Next frame**. Tap the cue below the model or a numbered instruction to pause at that point. Some setup, dismount and side-change instructions appear as text because they happen outside the loop.
4. Check the written directions and form reminders before trying the exercise. The illustrations simplify grips, equipment and surroundings. A drill may demonstrate just one side. Do both sides when directed. The playback speed is for studying form, and the workout timer operates independently.
5. Choose **GIF** for the original illustration. Formset draws GIFs locally on demand. The thumbnails in the library are still images to keep browsing responsive.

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


## Maintaining the 3D guides

Each script named `app/rig-*.js` registers a pose function. It receives an exercise, the fraction of a full loop and the math helpers from `app/rig.js`. Each exercise has a single owner. The function describes joint centers and equipment in a common 3D coordinate system. `app/studio.js` samples the full range to frame the camera, builds the body and equipment meshes and renders them with a depth buffer. Rendering uses a local canvas with no external model or network download.

`app/technique.js` contains the short instructions and their pose times. The `app/steps-*.js` files link reference instructions to stills. Use a null time for an action outside the demonstration. `app/viewer.js` manages orbit controls, frame stepping, reduced motion, GIF switching and the viewer lifecycle.

Run `node check/rig.cjs` from the repository root to check all 600 registrations, phase markers, samples, joint lengths, camera framing and loop seams. Run `node check/studio.cjs` with Playwright and Chromium to draw each linked pose and exercise the controls at three widths. Use `IOS_WEBKIT=1` to test the controls in Playwright WebKit. These engineering tests do not certify exercise technique or suitability for an individual.
