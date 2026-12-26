# Calisthenics

Open **My plan → Calisthenics** or **Library → Calisthenics**. If you are new to strength training, start with level 1. You can preview any level and return to an easier one at any time.

## Plan your week

Choose **A · Technique** to practise a new skill and **B · Strength** to develop the strength and control it needs. Alternate the two sessions at the same level, leaving at least one rest day between them. For example, try A on Monday and B on Wednesday. Repeat the level until both sessions feel comfortable and you can meet its form check without pain.

Tap the **3D** preview or an exercise in **Session guide**. Drag to rotate the model and tap a numbered step under **How to do it** to pause at a key position. Check the setup, work through the movement and practise the return. Select **GIF** for the original illustration. The [coaching guide](coaching.md) includes exercise variations, written sources and optional YouTube demonstrations.

Choose **Start day A** or **Start day B** when ready. Each session includes a warm-up, skill practice, strength work and a cool-down. Follow the sets, repetitions, holds and rest times in the guide. Keep a few repetitions in reserve and rest longer when needed. Stop for pain or dizziness. Anyone under 18 should train with qualified adult supervision.

## The ten levels

The table shows each day's main drill. Check the session guide for the other movements and equipment.

| Level | A · Technique | B · Strength | What to check |
| --- | --- | --- | --- |
| 1 · Wall foundations | Wall push-up | Chair squat | Keep your body straight during presses. Stand without pushing off with your hands. |
| 2 · Incline press | Incline push-up | Forearm knee plank | Use a fixed counter. Lower for two counts and keep your hips level. |
| 3 · Floor strength | Knee push-up | Plank | Keep a straight line from knees to head on presses and avoid sagging during the plank. |
| 4 · First full reps | Full push-up | Incline push-up | Aim for three sets of three full reps at a steady speed. |
| 5 · Stable shoulders | Close-grip push-up | High plank shoulder tap | Keep your hips level as you transfer weight to one arm. |
| 6 · Pause and brace | Paused push-up | Scapular push-up | Pause just above the floor. Keep the elbows straight when moving the shoulder blades. |
| 7 · Pike balance | Pike shoulder shift | Pike shoulder shrug | Shift toward your wrists with straight elbows and return under control. |
| 8 · Box pike | Box pike hold | Shallow box pike press | Hold for 10 seconds and step down smoothly before trying a shallow press. |
| 9 · Wall control | Wall L hold | Partial wall walk | Move one hand or foot at a time. Keep three points of contact as you climb and descend. |
| 10 · Wall handstand | Wall-supported handstand | Partial wall walk | Stop at an angle you can control, hold for up to five seconds and walk down before fatigue. |

Levels 6–10 include 16 dedicated drills. These stay separate from the 584 exercises in the regular library and [workout picker](swap.md).

## Choose a safe setup

- **Chair and counter work.** Brace a firm chair against a wall. Use a fixed counter with a dry surface for incline presses. Return to wall presses if you lose control.
- **Optional bar work at levels 3–6.** Turn on **Include bar work** to replace an upper-back movement with an inverted row, scapular pull-up, band-assisted pull-up or overhand pull-up, depending on the level. Check the setup instructions and use a secure, load-rated bar. Ask a coach to check the band and anchor before assisted reps. Choose full pull-ups only if you can already do several controlled reps.
- **Supported practice at levels 8–10.** Use a non-slip floor, a clear wall and a qualified spotter. Level 8 also needs a low fixed training box. Practise the exit first. Never kick up or put weight on your head. Choose **Use floor alternatives** for either day if you lack equipment or a spotter, or want to build strength with your feet on the floor.

## How progress works

- Complete every set on both sides where indicated. You can skip a rest. Skipping an exercise prevents the session from earning completion credit. Save an unfinished session to resume with its original movements.
- A level check mark means you finished at least one full session. The app displays the latest local date for A and B separately. The spacing reminder recognises an A/B pair with at least one calendar day between them. Use the form check to decide whether to move up. Formset cannot assess your technique.
- Floor sessions have a separate count. They leave the full session count and A/B dates unchanged. A full session with the optional bar exercise counts toward the selected day.
- Older completions stay in your totals. Workouts saved before the introduction of A/B days have no day label and do not fill the new dates.
- Calisthenics sessions leave your weekly plan day unchanged. Your selected level, dates and counts stay on this device. **Profile → Clear my data** removes these records with the rest of your local data.

## Developer checks

Run `node check/calis.cjs` and `node check/levels.cjs` from the repository root. They cover both days across all ten levels, equipment and floor options, 3D previews, GIF controls, navigation, resuming a workout and progress tracking.
