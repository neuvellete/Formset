// Frozen examples for the written instructions in the reference library.
// A switch-sides instruction has no frame if the clip only models one side.
;(window.referenceSteps??=[]).push(d=>{
 if(!d.id.startsWith('ref_'))return null
 switch(d.id.slice(4)){
  case 'Hip_Circles_prone': return [.12,.26,.71,null]
  case 'All_Fours_Quad_Stretch': return [0,.5,.88,null]
  case 'Lying_Prone_Quadriceps': return [.13,.5,.94,null]
  case 'Childs_Pose': return [.12,.5,.96]
  case 'Clock_Push_Up': return [.17,.5,.83]
  case 'Alternating_Renegade_Row': return [0,.25,.47,.75]
  case 'Inchworm': return [.23,.5,.99]
  case 'Kettlebell_Figure_8': return [0,.31,.81]
  case 'Kettlebell_Halo': return [0,.25,.5]
  case 'Push_Up_to_Side_Plank': return [0,.17,.33,null]
  case 'Isometric_Wipers': return [.34,.50,.96]
  case 'Spider_Crawl': return [.25,.5,.99]
  case 'Burpees': return [.23,.5,.99]
  case 'V_Bar_Pullup': return [0,.25,.49]
  case 'Band_Assisted_Pull_Up':
  case 'Dips___Chest_Version':
  case 'Decline_Push_Up':
  case 'Dip_Machine':
  case 'Butt_Ups':
  case 'Hanging_Leg_Raise':
  case 'Incline_Push_Up_Close_Grip':
  case 'Incline_Push_Up_Wide':
  case 'Inverted_Row':
  case 'Inverted_Row_with_Straps':
  case 'Ab_Roller':
  case 'Barbell_Ab_Rollout___On_Knees':
  case 'Kneeling_Forearm_Stretch':
  case 'Knee_Hip_Raise_On_Parallel_Bars':
  case 'Body_Up':
  case 'Superman':
  case 'Push_Up_Wide':
  case 'Push_Ups_With_Feet_On_An_Exercise_Ball':
  case 'Scapular_Pull_Up':
  case 'Exercise_Ball_Pull_In':
  case 'Body_Tricep_Press':
  case 'Suspended_Fallout':
  case 'Suspended_Push_Up':
  case 'Suspended_Reverse_Crunch':
  case 'Dips___Triceps_Version': return [0,.5,.91]
  default: return null
 }
})
