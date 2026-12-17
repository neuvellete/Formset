# Body fat estimate

Open **Body fat** in **My plan**, **Food** or **Progress**. In **Profile**, choose **Estimate body fat**. Use a soft tape and check the height shown in the calculator. Change it in **Profile → Edit details** if necessary. If you selected Male or Female at setup, the calculator starts with that formula. You can switch it without changing your profile.

## Ages 13–19

Stand relaxed. Hold the tape level around your bare waist at the top of the right hip bone. Read it after a normal breath out. Use the waist location shown for this method. Check your units before calculating.

Formset uses [Woolcott and Bergman, Scientific Reports (2019)](https://doi.org/10.1038/s41598-019-51701-z). Both equations use the ratio of height to waist circumference in the same units. The reference variable is 0 for male and 1 for female.

    Ages 13–14   RFMp = 74 − 22 × height / waist + 5 × reference
    Ages 15–19   RFM  = 64 − 20 × height / waist + 12 × reference

The study used U.S. survey data. Results may vary across populations and stages of puberty. The authors advise against estimation for a height-to-waist ratio of 3 or more. The app also screens for measurement errors. Only a clinician can assess your growth and individual health needs. These estimates should never set an eating or weight goal.

## Ages 20 and up

1. Stand relaxed and hold the tape snugly without compressing the skin. Measure neck circumference just below the voice box.
2. Measure after a normal exhale, with the tape level. For the male formula, use the abdomen at the navel. For the female formula, use the natural waist, usually its narrowest point, and measure the hips around the widest part of the buttocks.
3. Use the same units for each circumference. The calculator can convert entered values between centimetres and inches. Recheck your measurements before calculating.

### Adult calculation

The traditional U.S. Navy circumference method uses separate population equations for adult men and women. The calculator uses the following log-linear equations, with every measurement converted to inches. The equations produce percentage points.

    male   = 86.010 log10(abdomen − neck) − 70.041 log10(height) + 36.76
    female = 163.205 log10(waist + hips − neck) − 97.684 log10(height) − 78.387

The app rounds the estimate to a whole percentage. It flags missing, inconsistent and out-of-range measurements. Its limits for input errors and extreme outputs have no medical meaning. See [the calculator](../app/body.js) and [its tests](../check/body.cjs).

## Limits and privacy

This is a rough fitness estimate. Tape placement, build and differences from the populations used to fit these equations can change the result by several percentage points. Skip during pregnancy. Do not use this number to diagnose a health condition or set a medical or dietary target. Ask a qualified healthcare professional if you need an assessment.

The tool works offline without the camera. The app discards the tape values and result when you close the calculator. Neither affects your plan, calorie estimates or meal suggestions.
