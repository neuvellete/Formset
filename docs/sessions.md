# Formset routines

Choose **Library → Routines** to browse 636 guided sessions. Search by title, exercise or goal, then narrow the list by focus, equipment, level or duration. For a bodyweight session that needs no chair, counter or wall, search for **no equipment**. Read the setup guidance before training. A full-gym session can combine several types of equipment.

## What's in the library

The original 12 routines are defined in `app/library.js`. The 612 routines in `app/sessions.js` use the 100 original quick guides. The 12 **Home sessions** in `app/home-sessions.js` include all 36 new bodyweight guides across the series. Choose **60 min** in the duration filter to find the three longest home sessions.

| Equipment | New routines | Total with originals |
| --- | ---: | ---: |
| Bodyweight | 108 + 12 | 128 |
| Dumbbells | 84 | 86 |
| Gym machines | 84 | 86 |
| Resistance bands | 84 | 84 |
| Kettlebells | 84 | 84 |
| Barbell | 84 | 84 |
| Full gym | 84 | 84 |

In the collection of 612, each of the 51 training blocks combines three opening sequences tailored to experience with four complementary sequences for strength, muscle, lean or endurance goals. Each of these 612 sessions uses a distinct combination of four or five primary exercises, even when ignoring the exercise order and any extra conditioning. The set includes 153 sessions per goal and 204 per experience level.

## Weekly plans

Open **My plan → Edit plan** to select one of [12 goals](goals.md), training days, session length and experience. Mobility and Calisthenics plans use bodyweight exercises. All other goals accept a choice of seven equipment setups. Bodyweight sessions can use a wall or stable chair. Check each guide first. Open the separate Calisthenics section for the ten levels of skill training.

The [planner](../app/planner.js) selects exercises by training pattern, skill level, impact and available equipment. Each installation saves a random starting value. Profiles with similar settings can get different movements. The planner favors exercises used less often during the week and compares the main exercises across days, ignoring order. Days emphasize the following patterns. Individual sessions can also include complementary movements.

| Days per week | Sequence |
| --- | --- |
| 2 | Full body, full body |
| 3 | Full body, upper, lower |
| 4 | Lower, upper, mobility/cardio/core, full body |
| 5 | Lower, upper, mobility/cardio/core, lower, upper |

Choose **New week** to preview every day and confirm a different mix. You can stay on a week as long as you like. Existing custom plans and paused plan workouts from version 1.2.2 keep their original schedule until you choose a new week or change training settings. Your meals, logged practice and saved workout survive a change of week.

The [training engine](../engine/README.md) selects the beginner tier for ages 13–17 and 65 or older. Beginner plans and some profiles based on weight relative to height use low impact automatically. You can also request low impact at any level. Optional gender changes the draw among eligible movements. It does not set training difficulty. Your separate nutrition settings have no effect on exercise selection.

A planned 15, 25, 40 or 60 minutes includes warm-up, prescribed rests and cool-down. The estimate counts three seconds per repetition, doubles the active duration for exercises performed on both sides and adds rest once per set. Actual duration varies with pace, equipment setup, swaps and breaks. Space demanding sessions apart. Start light, use secured equipment and consult a qualified trainer for unfamiliar lifts. Minors should have qualified adult supervision.

## Verification

- `node check/planner.cjs` checks 12,096 profiles and 42,336 training days. It verifies duration, impact, equipment, goal variety, movement timers, unique mixes within each week and agreement with the JavaScript fallback.
- `node check/planner-ui.cjs` checks goal and equipment changes, the weekly preview, saved sessions and restarts on phone and desktop layouts.
- `node check/home-sessions.cjs` checks the 12 additional routines.
- `node check/sessions.cjs` verifies the original routine collection and the legacy equipment planner for saved profiles.
