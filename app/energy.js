// Group-level MET proxies and method documented in docs/energy.md.
(function () {
  'use strict';

  const values = new Map();
  function group(value, ids) {
    for (const id of ids.trim().split(/\s+/)) {
      if (values.has(id)) throw new Error('Duplicate activity ' + id);
      values.set(id, value);
    }
  }

  // 2024 Adult Compendium. Match movements by type and expected effort.
  group(2.3, 'calfStretch armCircles shoulderRoll sideReach armSwings warmHinge');
  group(2.8, `sideLegRaise hamCurl calfRaise crunch heelTap reverseCrunch wallPush
    plank birdDog deadBug sidePlank proneY proneW reverseAngel sideBend`);
  group(3.0, `wallSit donkeyKick chairSquat goodMorning singleHinge bridge
    singleBridge flutterKick legRaise kneePush inclinePush bearHold`);
  group(3.8, `sumoSquat squat forwardLunge reverseLunge splitSquat lateralLunge
    pushup closePush pikePush crossKnee stepJack skaterStep`);
  group(6.0, 'mountainClimber highKnees fastFeet');
  group(7.5, 'jumpingJack');
  group(3.5, `dbLunge dbSplit dbBridge dbFloorPress legCurl legExtension legPress
    chestPress shoulderPress seatedRow pulldown cablePullThrough pallof dbLateralRaise
    dbFrontRaise dbHammerCurl dbShrug dbKickback dbOverheadExtension dbCurl dbPress
    dbRow dbReverseFly bbRow bbCurl bbShrug kbRow kbSplit kbCurl bandSquat
    bandPullApart bandCurl bandRow bandSideStep bandPress calfPress pecDeck`);
  group(5.0, 'gobletSquat dbRdl bbRdl bbDeadlift bbFrontSquat kbGoblet kbDeadlift');
  group(2.8, 'easyWalk warmMarch');
  group(3.5, 'march');
  group(4.5, 'dbCarry kbCarry');
  group(5.3, 'inclineWalk');
  group(5.0, 'bike');

  function met(id) {
    return values.get(id) ?? null;
  }

  // Input consists of active work intervals only. Rest and pauses are excluded
  // by the caller. An explicit MET allows new movements to use the same math.
  function estimate(segments, profile) {
    if (!Array.isArray(segments) || !profile) return null;
    const { age, kg, hideBurn } = profile;
    if (!Number.isInteger(age) || age < 18 || age > 99 ||
        !Number.isFinite(kg) || kg < 19.95 || kg > 450.05 ||
        hideBurn === true ||
        profile.pregnant || profile.breastfeeding || profile.clinical) return null;

    let seconds = 0, netMetSeconds = 0;
    for (const segment of segments) {
      if (!segment || typeof segment.id !== 'string' || !segment.id.trim()) continue;
      const duration = segment.seconds;
      if (!Number.isFinite(duration) || duration <= 0 || duration > 86400) continue;
      const intensity = segment.met === undefined ? met(segment.id) : segment.met;
      if (!Number.isFinite(intensity) || intensity <= 1 || intensity > 25) continue;
      seconds += duration;
      netMetSeconds += (intensity - 1) * duration;
    }
    if (seconds <= 0 || seconds > 86400) return null;

    const activeKcal = netMetSeconds * 3.5 * kg / (200 * 60);
    // Illustrate different effort levels. Round only after all sets are added.
    return {
      kcal: Math.round(activeKcal),
      low: Math.round(activeKcal * 0.7),
      high: Math.round(activeKcal * 1.3),
      minutes: seconds / 60,
      reason: 'Based on your weight and active time. Rest is excluded. Actual effort varies.'
    };
  }

  window.formsetEnergy = Object.freeze({ met, estimate });
})();
