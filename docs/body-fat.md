# Body fat estimate

Adults can open **Estimate body fat** from **Progress** or **Profile**. Use a soft tape and check the height shown in the calculator. Change it in **Profile → Edit details** if necessary. If you selected Male or Female at setup, the calculator starts with that formula. You can switch it without changing your profile.

1. Stand relaxed and hold the tape snugly without compressing the skin. Measure neck circumference just below the voice box.
2. Measure after a normal exhale, with the tape level. For the male formula, use the abdomen at the navel. For the female formula, use the natural waist, usually its narrowest point, and measure the hips around the widest part of the buttocks.
3. Use the same units for each circumference. The calculator can convert entered values between centimetres and inches. Recheck your measurements before calculating.

## How it works

The traditional U.S. Navy circumference method uses separate population equations for adult men and women. The calculator uses the following log-linear equations, with every measurement converted to inches. The equations produce percentage points.

    male   = 86.010 log10(abdomen − neck) − 70.041 log10(height) + 36.76
    female = 163.205 log10(waist + hips − neck) − 97.684 log10(height) − 78.387

The app rounds the estimate to a whole percentage. It flags missing, inconsistent and out-of-range measurements. Its limits for input errors and extreme outputs have no medical meaning. See [the calculator](../app/body.js) and [its tests](../check/body.cjs).

## Limits and privacy

This is a rough fitness estimate. Tape placement, build and differences from the populations used to fit these equations can change the result by several percentage points. Skip during pregnancy. The calculator is unavailable for users under 18. Do not use this number to diagnose a health condition or set a medical or dietary target. Ask a qualified healthcare professional if you need an assessment.

The tool works offline without the camera. The app discards the tape values and result when you close the calculator. Neither affects your plan, calorie estimates or meal suggestions.
