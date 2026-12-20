# Formset training engine

`../app/program.js` works offline. It contains the exercise selection logic, a compiled C and C++ WebAssembly module, and a JavaScript fallback for devices that restrict WebAssembly.

## Build and test

Run these commands in the engine directory on a machine with Bash, Node.js 18 or newer, Python 3 and pip.

```sh
bash build.sh
node test.cjs
```

The first build downloads the Zig 0.14.1 toolchain into `tools/` using pip. To use a local copy, set the `ZIG` environment variable to the executable's absolute path. Zig compiles `policy.c` and `dose.cpp` into `build/core.wasm`. Node embeds the module in `program.in.js` and saves the result as `../app/program.js`. Keep the JavaScript fallback in sync when editing either native file. The tests compare complete programs across both paths using the exercise catalogue in `../app/motion.js`.

## Current weekly planner

[planner.js](../app/planner.js) calls `window.trainingPolicy` to set the experience tier, impact and exercise doses. The app calls `weeklyPlan(profile)` with a saved plan seed, a week number and training settings. It supports all seven equipment types, [12 goals](../docs/goals.md), low-impact sessions and durations up to 60 minutes. See [routine design](../docs/sessions.md) and run `node check/planner.cjs` from the repository root to verify the current planner.

## Prior schedules

The app keeps the original scheduling functions for users who have customized or paused an earlier plan. `classicWeek` in [explore.js](../app/explore.js) uses `findSession` for bands, kettlebells, barbells and full-gym plans. The three other equipment types use this interface.

Call `window.makeProgram` with a profile containing age in years, weight in kilograms, height in centimeters, equipment, goal, experience, days per week and minutes per session.

```js
const sessions = window.makeProgram({
  age: 30, kg: 72, cm: 175, type: "home", goal: "strength",
  skill: "regular", days: 3, minutes: 25
})
```

| Field | Supported values |
| --- | --- |
| type | home, db, gym |
| gender (optional) | skip, woman, man, nonbinary |
| goal | lean, muscle, strength, endurance |
| skill | start, regular, advanced |
| days | 2, 3, 4, 5 |
| minutes | 15, 25, 40 |

Each session has a title and an ordered list called `moves`. Each movement has a catalogue ID, phase, number of sets, reps or timed seconds per set, an `each` flag for performing both sides, and rest seconds after each set. The schedule estimates three seconds per rep and excludes setup time. The engine never selects a lifting weight.

The planner uses conservative volume for beginners, teenagers and adults aged 65 and older. It also favors lower-impact movements when body weight is higher relative to height. These are broad defaults. A trainer can help adjust a session for individual needs. Space demanding workouts apart and allow adequate recovery.
