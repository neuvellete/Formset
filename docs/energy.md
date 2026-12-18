# Estimated active calories

Formset uses active movement time and profile weight to estimate energy above resting expenditure. Rest periods, pauses and planned work that never took place contribute no calories. The estimate is for reflection after exercise. It should never be added to a food target or used to decide how much to eat.

The timer records active seconds separately for each side. If you confirm a set without running the timer, the app uses the planned seconds or three seconds per repetition for that set. It labels the time as estimated on the summary and in history. Skipping a movement adds no planned time. The app retains any actual active seconds before a skip. A session with no completed sets is discarded. The weight in effect at the start is used, even if your profile changes later.

## Calculation

One standard metabolic equivalent (MET) represents a resting oxygen uptake of 3.5 mL per kilogram per minute. Using roughly 5 kcal per liter of oxygen, Formset subtracts one resting MET and sums the remaining energy for all active intervals.

```
active kcal = Σ [(gross MET − 1) × 3.5 × weight in kg × active seconds / (200 × 60)]
```

For example, 10 minutes of cycling at 5 MET with a body weight of 80 kg gives an estimate of 56 active kcal. The lower and upper numbers, 39 and 73 kcal, show how that value changes if effort above rest varies by 30% in either direction. This is an illustrative sensitivity check. It has no statistical confidence level and real values can fall outside it. All rounding takes place after summation.

The timer measures elapsed work time. It cannot detect movement, actual loads, pace, fitness, form or individual resting metabolism. The [2024 Adult Compendium](https://pacompendium.com/adult-compendium/) describes adults aged 19–59. Applying these activity averages to age 18 and to adults aged 60 and above involves additional uncertainty. The calculation does not use gender or make a medical assessment.

## Activity assumptions

The module assigns each of the 100 quick movements a gross MET value using the closest activity category. For example, several core holds share a light calisthenics value. The same varied-resistance proxy covers band work, machine isolation exercises and most free-weight lifts. Loaded squats and deadlifts use a higher value. No individual movement receives a personalized intensity measurement.

The 16 drills in levels 6–10 of Calisthenics use approximate intensity values in `app/calis-drills.js`. Mobility drills use 2.3 MET, holds use 3.0 MET and other movements use 3.8 MET. These broad assumptions can miss the effort involved in balancing or supporting body weight.

| Activity proxy | Gross MET | 2024 Compendium code |
| --- | ---: | --- |
| Gentle mobility and stretching | 2.3 | 02101 |
| Light calisthenics and holds | 2.8 | 02024 |
| General bodyweight resistance | 3.0 | 02056 |
| Moderate calisthenics | 3.8 | 02022 |
| Fast bodyweight drills | 6.0 | 02032 |
| Vigorous jumping jacks | 7.5 | 02020 |
| Varied resistance exercises | 3.5 | 02054 |
| Loaded squats and deadlifts | 5.0 | 02052 |
| Easy walk or warm-up march | 2.8 | 17346 |
| March at an ordinary walking pace | 3.5 | 17352 |
| Slow loaded carry | 4.5 | 17018 |
| Moderate uphill walk, 1–5% grade | 5.3 | 17034 |
| Stationary bike, light to moderate | 5.0 | 01216 |

Sources include the Compendium's [MET definition](https://pacompendium.com/), [conditioning exercises](https://pacompendium.com/conditioning-exercise/), [walking](https://pacompendium.com/walking/) and [bicycling](https://pacompendium.com/bicycling/) tables. The oxygen-to-energy conversion follows the standard approximation used in *ACSM's Guidelines for Exercise Testing and Prescription*, 11th edition.

## Integration

`window.formsetEnergy.met(id)` returns a gross MET or `null` for unknown IDs. Pass active intervals as `{ id, seconds }` to `window.formsetEnergy.estimate(segments, profile)`. Extended activities can supply a numeric gross `met` on the segment to override the lookup. Use only active intervals, excluding rests. Avoid double counting overlapping intervals.

The result contains `kcal`, `low`, `high`, unrounded `minutes` and a short `reason`. The function ignores invalid intervals, including missing activity IDs, unknown activities without a supplied MET, invalid times and gross METs outside (1, 25]. It returns `null` if no valid work remains or the total exceeds a day. Use an unavailable state in that case.

A numeric age of 18–99 in whole years and a valid profile weight in kilograms are required. Adults can see estimates by default in either meal guidance mode. Set `hideBurn` to `true` to opt out independently. The estimator also skips profiles flagged for pregnancy, breastfeeding or clinical care. The calculation runs on device and makes no network calls.

Run `node check/energy.cjs` from the repository root to check movement coverage, worked examples and invalid input handling.
