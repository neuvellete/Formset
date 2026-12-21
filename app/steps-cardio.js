// Seek to the corresponding part of the repeating demonstration.
// Dismounts, equipment checks, off-screen exits and side changes stay in text.
;(window.referenceSteps??=[]).push(function conditioningSteps(d){
 if(!d.id?.startsWith('ref_')||!d.steps)return null
 const id=d.id.slice(4)
 let times
 switch(id){
  // Free weights, cables and supported wrists start at the lower position.
  case 'Barbell_Curls_Lying_Against_An_Incline':
  case 'Dumbbell_Prone_Incline_Curl':
  case 'Lying_High_Bench_Barbell_Curl':
  case 'Spider_Curl':
  case 'High_Cable_Curls':
  case 'Lying_Cable_Curl':
  case 'Lying_Close_Grip_Bar_Curl_On_High_Pulley':
  case 'Lying_Supine_Dumbbell_Curl':
  case 'Reverse_Plate_Curls':
  case 'Finger_Curls':
  case 'Cable_Wrist_Curl':
  case 'Seated_Two_Arm_Palms_Up_Low_Pulley_Wrist_Curl':
  case 'Palms_Down_Dumbbell_Wrist_Curl_Over_A_Bench':
  case 'Palms_Down_Wrist_Curl_Over_A_Bench':
  case 'Palms_Up_Barbell_Wrist_Curl_Over_A_Bench':
  case 'Palms_Up_Dumbbell_Wrist_Curl_Over_A_Bench':
   times=[0,.5,.95];break
  case 'Drag_Curl':times=[0,.3,.55];break
  case 'Plate_Pinch':times=[0,.5,.999,null];break
  case 'Dumbbell_Lying_Pronation':
  case 'Dumbbell_Lying_Supination':
   times=[0,.5,.95,null];break
  case 'Wrist_Rotations_with_Straight_Bar':
  case 'Wrist_Roller':
   times=[0,.375,.625];break

  // The second half reverses the direction of the circular motion.
  case 'Elbow_Circles':
  case 'Standing_Hip_Circles':
  case 'Wrist_Circles':
   times=[0,.22,.68];break
  case 'Dynamic_Back_Stretch':times=[.34,.5,.95];break
  case 'Dynamic_Chest_Stretch':times=[0,.5,.95];break
  case 'Chin_To_Chest_Stretch':times=[0,.5,.99];break
  case 'Overhead_Stretch':times=[.1,.5,.96];break
  case 'Upper_Back_Stretch':times=[.14,.5,.99];break
  case 'Overhead_Triceps':times=[.095,.5,.99,null];break
  case 'Kneeling_Hip_Flexor':times=[0,.15,.58,null];break
  case 'Side_Neck_Stretch':
  case 'Shoulder_Stretch':
   times=[0,.5,.99,null];break

  // Two alternating actions per loop. The first change of side is at .5.
  case 'Fast_Skipping':
  case 'Shadow_Boxing':
  case 'Kneeling_Arm_Drill':
  case 'Linear_Acceleration_Wall_Drill':
  case 'Skating':
  case 'Aqua_Jogging':
   times=[0,.25,.75];break
  case 'Carioca_Quick_Step':times=[0,.25,.5];break
  case 'Alternate_Leg_Diagonal_Bound':
  case 'Lateral_Bound':
  case 'Lateral_Cone_Hops':
   times=[0,.25,.5];break
  case 'Standing_Long_Jump':times=[.15,.46,.74];break
  case 'Rope_Jumping':times=[0,.31,.76];break
  case 'Medicine_Ball_Chest_Pass':times=[0,.34,.89];break
  case 'Swimming_Breaststroke':times=[0,.38,.85];break
  case 'Swimming_Backstroke':
  case 'Swimming_Freestyle':
  case 'Kickboard_Swimming':
   times=[0,.42,null];break
  case 'Rowing_Stationary':
  case 'Rowing_On_Water':
   times=[0,.45,.85];break

  // Continuous cycles don't demonstrate coming to a stop.
  case 'Battling_Ropes':
  case 'Backward_Drag':
  case 'Sled_Push':
  case 'Stairmaster':
  case 'Step_Mill':
  case 'Elliptical_Trainer':
  case 'Fan_Bike':
  case 'Recumbent_Bike':
   times=[0,.25,null];break
  case 'Bicycling':
  case 'Running_Treadmill':
  case 'Trail_Running_Walking':
   times=[null,.33,null];break
 }
 return times?.length===d.steps.length?times:null
})
