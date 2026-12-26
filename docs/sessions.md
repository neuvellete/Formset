# Formset routines

Open **Library → Routines** to choose from 980 guided workouts. Each of the seven equipment choices has **140 routines** with the same split of 47 beginner, 47 intermediate and 46 advanced options. Use the equipment, experience and duration filters together. Search by title, goal or movement.

## Find a routine

- Choose **Training series** for the 344 new workouts. Their names pair a main exercise block with a specific finish. For example, try **Goblet basics · steps** for a short dumbbell workout or **Goblet basics · floor work** for a longer session with extra strength and core work.
- Choose **Bodyweight** and search for **no equipment** if you lack a chair, counter or wall. **Bodyweight basics · steps** is a 15-minute beginner session. For the original 12 equipment-free programs, choose **Home sessions**.
- **Full gym** combines equipment from different stations. Check the setup notes for items like benches, bands, anchors, a rack or a spotter. Read the exercise guides before starting.
- Select **60 min** to find 77 hour-long sessions. The Training series also includes 15, 25 and 40 minute options. Choose a comfortable duration and leave time to change equipment.

## What's in the library

| Equipment | Previous routines | Training series | Total |
| --- | ---: | ---: | ---: |
| Bodyweight | 128 | 12 | 140 |
| Dumbbells | 86 | 54 | 140 |
| Gym machines | 86 | 54 | 140 |
| Resistance bands | 84 | 56 | 140 |
| Kettlebells | 84 | 56 | 140 |
| Barbell | 84 | 56 | 140 |
| Full gym | 84 | 56 | 140 |
| **All** | **636** | **344** | **980** |

Each workout has a distinct set of main exercises, even when the order, repetitions, rest times, warm-up and cool-down are ignored. The new [Training series](../app/training-series.js) uses the same 3D and GIF exercise guides as the rest of the library. The beginner options use up to two sets per movement. Longer sessions add complementary exercises and recovery time. Intermediate and advanced sessions can include three sets per movement. The 16 drills for the separate [Calisthenics levels](calis.md) stay in that section.

The first 636 routines retain their original order and exercises. The collection includes 12 original routines in `app/library.js`, 612 in `app/sessions.js` and 12 in `app/home-sessions.js`. The Training series follows those routines so previously saved references continue to work.

## Personal suggestions

When you have a profile, **Picked for you** can show up to three matching sessions above the routine search. Suggestions use your equipment, time, level and impact settings. Goal, favorites and recent session titles influence their order. Tap **More picks** to browse another set if available. Clearing filters and search brings suggestions back. The complete library stays available for browsing.

## Weekly plans

Open **My plan → Edit plan** to select one of [12 goals](goals.md), training days, session length and experience. Mobility and Calisthenics plans use bodyweight exercises. All other goals accept a choice of seven equipment setups. Bodyweight sessions can use a wall or stable chair. Check each guide first. Open the separate Calisthenics section for the ten levels of skill training.

The [planner](../app/planner.js) selects exercises by training pattern, skill level, impact and available equipment. Each installation saves a random starting value. Profiles with similar settings can get different movements. The planner favors exercises used less often during the week and compares the main exercises across days, ignoring order. Days emphasize the following patterns. Individual sessions can also include complementary movements.

| Days per week | Sequence |
| --- | --- |
| 2 | Full body, full body |
| 3 | Full body, upper, lower |
| 4 | Lower, upper, mobility/cardio/core, full body |
| 5 | Lower, upper, mobility/cardio/core, lower, upper |

Choose **New week** to preview every day. **More variety** favors movements outside the current week. **Familiar movements** favors exercises you already selected. **Favorites first** gives priority to eligible exercises you marked with a heart. Tap **Mix again** to reroll. The app counts distinct main exercises in the preview. It saves the exact mix you accept, so future changes to favorites leave that week alone. Two people can still get similar plans if they have the same goals, equipment and available exercises. You can stay on a week as long as you like. Existing custom plans and paused plan workouts from version 1.2.2 keep their original schedule until you choose a new week or change training settings. Your meals, logged practice and saved workout survive a change of week.

The [training engine](../engine/README.md) selects the beginner tier for ages 13–17 and 65 or older. Beginner plans and some profiles based on weight relative to height use low impact automatically. You can also request low impact at any level. Optional gender changes the draw among eligible movements. It does not set training difficulty. Your separate nutrition settings have no effect on exercise selection.

A planned 15, 25, 40 or 60 minutes includes warm-up, prescribed rests and cool-down. The estimate counts three seconds per repetition, doubles the active duration for exercises performed on both sides and adds rest once per set. Actual duration varies with pace, equipment setup, swaps and breaks. Space demanding sessions apart. Start light, use secured equipment and consult a qualified trainer for unfamiliar lifts. Minors should have qualified adult supervision.

## Verification

- Run `node check/personal.cjs` for equipment and duration recommendations, alternative mixes, favorites, workout resume and saved previews.

- `node check/planner.cjs` checks 12,096 profiles and 42,336 training days. It verifies duration, impact, equipment, goal variety, movement timers, unique mixes within each week and agreement with the JavaScript fallback.
- `node check/planner-ui.cjs` checks goal and equipment changes, the weekly preview, saved sessions and restarts on phone and desktop layouts.
- `node check/home-sessions.cjs` checks the 12 Home sessions.
- `node check/training-series.cjs` checks equipment and experience balance, distinct main exercises, timing, 3D guides, GIF previews and compatibility with the previous 636 routines.
- `node check/sessions.cjs` verifies the original routine collection and the legacy equipment planner for saved profiles.
