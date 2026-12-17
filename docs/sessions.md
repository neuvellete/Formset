# Formset routines

Choose **Library → Routines** to browse 624 guided sessions. Search by title, exercise or goal, then narrow the list by focus, equipment, level or duration. For a bodyweight session that needs no chair, counter or wall, search for **no equipment**. Read the setup guidance before training. A full-gym session can combine several types of equipment.

## What's in the library

The original 12 routines are defined in `app/library.js`. The 612 additions in `app/sessions.js` use all 100 illustrated exercises. The written reference guides are available separately under **Exercises**.

| Equipment | New routines | Total with originals |
| --- | ---: | ---: |
| Bodyweight | 108 | 116 |
| Dumbbells | 84 | 86 |
| Gym machines | 84 | 86 |
| Resistance bands | 84 | 84 |
| Kettlebells | 84 | 84 |
| Barbell | 84 | 84 |
| Full gym | 84 | 84 |

Each of the 51 training blocks combines three opening sequences tailored to experience with four complementary sequences for strength, muscle, lean or endurance goals. Each of the new sessions uses a distinct combination of four or five primary exercises, even when ignoring the exercise order and any extra conditioning. The set includes 153 sessions per goal and 204 per experience level.

## Weekly plans

The original bodyweight, dumbbell and machine planner uses the [training engine](../engine/README.md). The four added equipment options use `findSession(profile, dayIndex)`, where the first day is 0. These plans use the same movement player, illustrated instructions and timers. Their weekly split is as follows.

| Days per week | Sequence |
| --- | --- |
| 2 | Full body, full body |
| 3 | Full body, upper, lower |
| 4 | Lower, upper, mobility/cardio/core, full body |
| 5 | Lower, upper, mobility/cardio/core, lower, upper |

The selected level and goal determine applicable sequences. Users under 18 or 65 and older receive beginner-level recommendations. The optional gender setting changes which of two eligible alternatives comes first. For nonbinary or skipped answers the app chooses the initial alternative using the weekly schedule and goal. This rotation provides variety without making assumptions about strength or restricting access to exercises. Body measurements and the separate nutrition reference have no role in selecting these four equipment plans.

A planned 15, 25 or 40 minutes includes warm-up, prescribed rests and cool-down. The timer model counts three seconds per repetition, doubles the active duration for exercises performed on both sides, and adds rest once per set. A longer session adds sets within level limits, complementary movements and low-impact intervals. Actual duration depends on pace, equipment setup and breaks. Start light, use properly secured equipment and consult a qualified trainer for unfamiliar lifts. Minors should have qualified adult supervision.

## Verification

Run `node check/sessions.cjs` from the repository root. It checks movement IDs, equipment, phases, counts, unique combinations, rest, precise planned durations, age boundaries and 4,032 preference combinations covering 14,112 training days. The tests check software behavior. They do not constitute professional exercise review.
