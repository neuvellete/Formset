// Fractions of a repetition in rig-lifts.js. The final note for an
// unmirrored single-arm demonstration has no corresponding pose.
;(() => {
  'use strict'
  const lifts=new Set([
    11,13,14,15,17,18,23,26,31,41,44,53,54,56,59,77,78,82,83,84,111,112,115,117,118,119,
    122,123,125,127,128,131,132,133,144,172,173,175,176,177,179,184,185,196,199,200,201,202,
    223,224,228,229,230,232,234,236,242,251,254,255,260,265,266,267,268,273,278,290,293,295,
    300,338,339,340,341,342,343,344,346,347,348,357,360,362,375,382,386,387,401,403,406,413,
    423,424,425,426,428,435,436,444,449,457,461,471,490,491,493,496,511,515,518,519,520,592,
    594,597,598,599,601,616,631,632,635,639,656,660,663,665,667,668,675,683,692,706,708,709,
    711,712,715,718,750,755,758,765,767,775,779,780,783,786,787,788,803,804,820,825,838,839,
    846,847,848,855,874,885
  ])
  ;(window.referenceSteps??=[]).push(function liftSteps(d){
    if(!d.steps||!d.id.startsWith('ref_')||!lifts.has(d.code))return null
    switch(d.code){
      // The alternating movements put one complete rep on each half of the loop.
      case 11: case 13: case 15: case 17: case 18: case 750:
        return [0,.25,.415,.75]
      case 14: return [0,.25,.75] // front, then lateral
      case 675: return [0,1/6,.36] // lateral, forward, reverse
      case 144: return [0,.25,null] // setting the plate down is outside the demo
      case 885: return [0,.54,.91] // curl, turn palms over, then lower
      // Bench flyes start with the weights over the chest. Capture the
      // closing sweep on the return arc and the open position at mid-rep.
      case 200: case 228: case 273: case 341: case 344: case 491:
        return [0,.81,.5]
      case 387: case 663: return [0,.5,.94] // seesaw presses
      default: return [0,.5,.82]
    }
  })
})()
