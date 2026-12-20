# Customize a workout

In **My plan**, select a day, scroll to **Workout overview**, then tap **Customize workout**. Choose the exercise to replace. Search by name, muscle or equipment.

**My gear & level** shows bodyweight movements and exercises for your equipment at or below your current training level. It starts with beginner options for ages 13–17 and 65+. On low-impact plans it also filters out jumps and similar moves. Check the equipment listed on each result. Some bodyweight movements use a wall or chair, and some lifts require a bench or rack. **All 584** opens the entire regular exercise library. The dedicated Calisthenics drills stay in their own section.

Check the replacement’s equipment, instructions, duration or reps, and rest time. Tap **Use this exercise** to save it. Each new exercise starts with a single practice set. The timer and per-side cues follow the movement you chose. Returning to the original exercise restores its original sets. **Reset day** restores all original movements on the selected day.

The automatic plan keeps its existing exercise selection rules. Manual choices can change the workout’s focus and duration. Choose an exercise you can do comfortably and safely. Ask a qualified trainer about unfamiliar exercises. Young people should train under qualified adult supervision.

## What changes

- Only the selected training day changes. Warm-ups, cool-downs, saved sessions in progress, and library routines keep their original movements.
- Choices are saved locally. A change to the equipment, goal, experience, weekly schedule, session duration, age, measurements, gender, low-impact setting or generated plan resets the substitutions. Editing food preferences leaves them in place.
- The app checks saved exercise IDs against the regular catalog when loading the plan.

Run `node check/swap.cjs` with Playwright and Chromium to check phone and desktop layouts, exercise selection, timers, persistence, and isolation from Calisthenics.
