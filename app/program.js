// Formset offline program generator. Regenerate with engine/build.sh.
(() => {
  "use strict";
  const goals = ['lean','muscle','strength','endurance'];
  const types = ['home','db','gym'];
  const skills = ['start','regular','advanced'];

  // This fallback matches policy.c and dose.cpp on WebViews with Wasm disabled.
  function portablePolicy() {
    const tier = (age, skill) => age < 18 || age >= 65 ? 0 : skill;
    const lowImpact = (age, skill, kg, cm) => Number(!tier(age, skill) || (kg*10000 >= 30*cm*cm));
    const cost = (packed, each) => ((packed&255)*3 + ((packed>>>8)&255))*(each?2:1) + ((packed>>>16)&255);
    function dose(level, goal, kind, each, light) {
      const first = !level, advanced = level === 2;
      let reps = 0, sec = 0;
      let rest = light ? 30 : first ? 60 : goal === 2 ? 90 : goal === 1 ? 75 : 50;
      let cap = first || light ? 2 : advanced ? 4 : 3;
      switch(kind) {
        case 0: reps = first ? (goal===1 ? 8 : 6) : [8,10,6,12][goal];
          if (each && reps>6) reps -= 2;
          if (each && first) reps = 4;
          break;
        case 1: reps = (first || light ? 8 : goal===1 || goal===3 ? 12 : 10) - (each ? 2 : 0);
          rest = light ? 30 : first ? 55 : 50; break;
        case 2: reps = (first ? 6 : light ? 8 : advanced ? 12 : 8) - (each ? 2 : 0);
          rest = light ? 30 : 45; break;
        case 3: sec = (first ? 12 : light ? 15 : advanced ? 30 : 20) - (each ? 5 : 0);
          rest = first ? 50 : 40; break;
        case 4: sec = light ? 35 : first ? (goal===3 ? 30 : 25) : goal===3 ? 40 : 35;
          rest = first ? 45 : 30; cap = light || goal===3 ? 4 : 3; break;
        case 5: sec = light ? 120 : goal===3 ? 90 : 60; rest = 30; cap = 3; break;
        case 6: reps = advanced ? 6 : 5; rest = 90; break;
      }
      return reps | sec << 8 | rest << 16 | cap << 24;
    }
    return { tier, lowImpact, dose, cost };
  }

  const policy = (() => {
    try {
      const bytes = Uint8Array.from(atob('AGFzbQEAAAABGANgAn9/AX9gBH9/fHwBf2AFf39/f38BfwMFBAABAAIFAwEAEAYJAX8BQYCAwAALBysFBm1lbW9yeQIABHRpZXIAAAlsb3dJbXBhY3QAAQRjb3N0AAIEZG9zZQADCpYFBBAAQQAgASAAQb9/akFRSRsLOwEBf0EBIQQCQCAAQb9/akFRSQ0AIAFFDQAgAkQAAAAAAIjDQKIgA0QAAAAAAAA+QKIgA6JmIQQLIAQLJQAgAEH/AXFBA2wgAEEIdkH/AXFqIAFBAEd0IABBEHZB/wFxagugBAEFf0GAgPgAIQUgAEUgBHIhBkEAIQdBAkEEQQMgAEECRiIIGyAEG0ECIAAbIQkCQAJAAkACQAJAAkACQAJAIAJBf2oOBgUDAgABBAYLQSMhBwJAIAQNAAJAIAANAEEeQRkgAUEDRhshBwwBC0EoQSMgAUEDRhshBwtBgID4AEGAgLQBIAAbIQVBBEEEQQMgBBsgAUEDRhshCUEAIQAMBgtB+ABB2gBBPCABQQNGGyAEGyEHQQAhAEEDIQkMBQtBgICgAUGAgMgBIAAbIQVBD0EeQRQgCBsgBBtBDCAAGyIAQXtqIAAgAxshB0EAIQAMBAtBgID4AEGAgLQBIAQbIQVBCEEMQQggCBsgBBtBBiAAGyIAQX5qIAAgAxshAAwDC0EGQQUgCBshAEGAgOgCIQUMAgtBgID4AEGAgMgBQYCA3AEgABsgBBshBUEIQQxBCiABQX1xQQFGGyAGGyIAQX5qIAAgAxshAAwBC0GAgPgAQYCA6AJBgIDwASAAGyAEGyICQYCArAJBgIDIASABQQFGGyAGGyEIIAFBAkYhBQJAAkAgAA0AQQhBBiABQQFGGyEEDAELAkAgAUEBRiAAQQBHIAVxckUNAEEGQQogAUECRhshBAwBC0EMQQggAUEDRhshBAsgAiAIIAUbIQUgBEF+aiAEIAMbIAQgBEEGSxsiBEEEIAQgAxsgABshAAsgCUEYdCAFciAAciAHQQh0cgs='), s => s.charCodeAt(0));
      return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
    } catch {
      return portablePolicy();
    }
  })();

  const perSide = new Set(('reverseLunge splitSquat dbLunge dbSplit lateralLunge singleHinge singleBridge ' +
    'birdDog deadBug sidePlank pallof forwardLunge sideLegRaise hamCurl donkeyKick heelTap dbOverheadExtension').split(' '));
  const movementKind = new Map();
  const assign = (kind, words) => words.split(' ').forEach(id => movementKind.set(id, kind));
  assign(1,'calfRaise hamCurl sideLegRaise donkeyKick legExtension legCurl proneY proneW reverseAngel dbCurl dbReverseFly dbLateralRaise dbFrontRaise dbHammerCurl dbShrug dbKickback dbOverheadExtension');
  assign(2,'birdDog deadBug pallof crunch heelTap legRaise reverseCrunch');
  assign(3,'wallSit sidePlank plank bearHold flutterKick');
  assign(4,'stepJack highKnees fastFeet jumpingJack skaterStep mountainClimber sideReach crossKnee dbCarry');
  assign(5,'bike inclineWalk march');
  assign(6,'pikePush closePush');

  // Rotate major movement patterns before adding assistance or conditioning.
  // The later days in a five-day week include a lower-intensity session.
  const templates = {
    2: ['fullA','fullB'],
    3: ['fullA','upperB','lowerB'],
    4: ['lowerA','upperA','move','fullB'],
    5: ['lowerA','upperA','move','lowerB','upperB']
  };
  const titles = {
    fullA:'Full body', fullB:'Total body',
    upperA:'Upper body', upperB:'Upper & core',
    lowerA:'Lower body', lowerB:'Legs & core', move:'Light cardio'
  };
  function candidates(profile, key, level, impactGuard) {
    const first = level === 0, advanced = level === 2;
    const home = profile.type === 'home', gym = profile.type === 'gym';
    const gain = profile.goal === 'muscle', strength = profile.goal === 'strength';
    const engine = profile.goal === 'endurance', cardio = engine || profile.goal === 'lean';
    const second = key.endsWith('B');
    const choice = (a,b,c) => home ? a : gym ? c : b;
    const push = first ? 'wallPush' : impactGuard ? 'inclinePush' : 'pushup';
    const pushAlt = first ? 'inclinePush' : impactGuard ? 'kneePush' : advanced ? 'closePush' : 'pushup';
    const squat = first ? 'chairSquat' : 'squat';
    const brace = first ? 'birdDog' : gym ? 'pallof' : strength ? 'plank' : gain ? 'deadBug' : 'bearHold';
    const abs = first ? 'heelTap' : advanced ? gain ? 'legRaise' : 'reverseCrunch' : 'crunch';
    const trunk = first ? 'deadBug' : advanced && engine ? 'flutterKick' : 'sidePlank';
    const interval = impactGuard ? second ? 'sideReach' : 'stepJack'
      : second ? engine ? (advanced && !key.startsWith('upper') ? 'highKnees' : 'fastFeet') : 'skaterStep'
      : engine ? 'jumpingJack' : 'crossKnee';
    const finisher = choice(interval, cardio && second ? interval : 'dbCarry', second ? 'inclineWalk' : 'bike');
    const picks = [];
    const take = (...ids) => picks.push(...ids);
    if (key === 'move') {
      take(gym ? 'bike' : 'march', 'sideReach', 'birdDog', 'stepJack', 'heelTap',
        gym ? 'inclineWalk' : 'crossKnee', 'sideLegRaise', 'hamCurl', 'proneW');
    } else if (key.startsWith('full')) {
      if (!second) {
        take(choice(squat,'gobletSquat','legPress'), choice(push,'dbFloorPress','chestPress'),
          choice('proneW','dbRow','seatedRow'), choice(first ? 'bridge' : 'goodMorning',first ? 'dbBridge' : 'dbRdl','legCurl'));
        take(cardio ? finisher : brace, cardio ? brace : choice('calfRaise','dbCurl','pulldown'));
        take(choice('sideLegRaise',first?'dbHammerCurl':'dbLateralRaise','legExtension'), 'heelTap');
      } else {
        take(choice(first ? 'sumoSquat' : strength ? 'splitSquat' : 'reverseLunge',first ? 'gobletSquat' : 'dbSplit','legPress'),
          choice(pushAlt,first ? 'dbFloorPress' : 'dbPress','shoulderPress'),
          choice('reverseAngel','dbRow','pulldown'),choice(first ? 'bridge' : 'singleBridge','dbBridge',first ? 'legCurl' : 'cablePullThrough'));
        take(cardio ? finisher : trunk, cardio ? trunk : choice('calfRaise','dbHammerCurl','chestPress'));
        take(choice('hamCurl','dbShrug','legExtension'),abs);
      }
    } else if (key.startsWith('upper')) {
      if (home) {
        take(second ? pushAlt : push, second ? 'proneY' : 'proneW', second ? abs : brace,
          first ? 'reverseAngel' : advanced && !impactGuard && !second ? 'pikePush' : 'reverseAngel');
        take(cardio ? finisher : trunk,second ? 'birdDog' : 'heelTap');
        take(advanced && !impactGuard ? 'mountainClimber' : 'sideReach',first ? 'crossKnee' : 'plank');
      } else if (gym) {
        take(second ? 'pulldown' : 'seatedRow', second ? 'shoulderPress' : 'chestPress', 'pallof',
          second ? 'seatedRow' : 'pulldown', cardio ? finisher : second ? 'chestPress' : 'shoulderPress',
          second ? abs : 'birdDog','proneW','sideReach');
      } else {
        take(second && !first ? 'dbPress' : 'dbFloorPress','dbRow',second ? 'dbHammerCurl' : 'dbCurl',
          second ? abs : brace, cardio ? finisher : second ? 'dbReverseFly' : 'dbLateralRaise');
        take(second ? first ? 'dbKickback' : 'dbOverheadExtension' : 'dbKickback',
          second ? 'dbShrug' : gain ? 'dbFrontRaise' : 'dbReverseFly', trunk);
      }
    } else {
      const lunge = first ? 'sideLegRaise' : second ? advanced && gain ? 'forwardLunge' : 'reverseLunge' : 'lateralLunge';
      take(choice(second ? 'sumoSquat' : squat,'gobletSquat','legPress'),
        choice(second ? first ? 'goodMorning' : 'singleBridge' : 'bridge',second || first ? 'dbBridge' : 'dbRdl',second ? 'legCurl' : 'legExtension'),
        choice(lunge, first ? 'hamCurl' : second ? 'dbLunge' : 'dbSplit', first ? 'hamCurl' : 'cablePullThrough'),
        second ? trunk : brace, cardio ? finisher : 'calfRaise');
      take(choice(second ? 'donkeyKick' : first ? 'hamCurl' : 'wallSit',second ? 'donkeyKick' : 'calfRaise',second ? 'legExtension' : 'legCurl'),
        first ? 'heelTap' : second ? 'singleHinge' : 'hamCurl',second ? 'calfRaise' : 'sideLegRaise');
    }
    // If there is more time, fill it with easy movement instead of heavy sets.
    if (!picks.includes('march')) take('march');
    return [...new Set(picks)];
  }

  function session(p, key, day, tier, guard) {
    const size = [15,25,40].indexOf(p.minutes);
    const light = key === 'move';
    const timed = (id, seconds, phase='Warm-up', each=false) =>
      ({id,sets:1,reps:0,seconds,each,rest:0,phase});
    const warm = [timed('warmMarch',[90,150,180][size])];
    const preparation = key.startsWith('lower') ? 'warmHinge'
      : key === 'move' ? 'shoulderRoll' : day%2 ? 'armSwings' : 'armCircles';
    warm.push(timed(preparation,[30,45,60][size]));
    if (size === 2) warm.push(timed(key.startsWith('upper') ? 'shoulderRoll' : 'sideBend',60));
    const cool = [timed('easyWalk',[60,120,180][size],'Cool-down'),
      timed('calfStretch',[20,25,30][size],'Cool-down',true)];
    let remaining = p.minutes*60 - warm.concat(cool).reduce((n,m) => n+m.seconds*(m.each?2:1),0);
    const ordered = candidates(p,key,tier,guard);
    const main = [];
    const maxMoves = [5,6,8][size];
    const append = id => {
      const each = perSide.has(id);
      const packed = policy.dose(tier, goals.indexOf(p.goal), movementKind.get(id)||0, +each,+light);
      const time = policy.cost(packed,+each);
      if (remaining < time) return;
      const move = { id, sets:1, reps:packed&255, seconds:(packed>>>8)&255,
        each, rest:(packed>>>16)&255, phase:'Workout' };
      remaining -= time;
      main.push({ move, time, cap:packed>>>24 });
    };
    for (const id of ordered.slice(0,maxMoves)) append(id);
    // Spread volume evenly so short sessions still include all key patterns.
    const addSets = () => {
      let added;
      do {
        added = false;
        for (const row of main) {
          if (row.move.sets < row.cap && remaining >= row.time) {
            row.move.sets++;
            remaining -= row.time;
            added = true;
          }
        }
      } while (added);
    };
    addSets();
    if (remaining >= 90 && !main.some(row => row.move.id==='march')) {
      append('march');
      addSets();
    }
    // A little extra walking makes up for rounding to whole reps and sets.
    cool[0].seconds += 5 * Math.floor(remaining / 10);
    warm[0].seconds += 5 * Math.floor(remaining / 10);
    return {title:titles[key], moves:warm.concat(main.map(row => row.move),cool)};
  }

  function makeProgram(profile) {
    const p = {...profile};
    for (const field of ['age','kg','cm','days','minutes']) p[field] = Number(p[field]);
    if (![p.age,p.kg,p.cm].every(x => Number.isFinite(x) && x > 0) ||
        !types.includes(p.type) || !goals.includes(p.goal) || !skills.includes(p.skill) ||
        ![2,3,4,5].includes(p.days) || ![15,25,40].includes(p.minutes))
      throw new RangeError('Invalid workout profile');
    const skill = skills.indexOf(p.skill);
    const level = policy.tier(p.age,skill);
    const guard = !!policy.lowImpact(p.age,skill,p.kg,p.cm);
    // Rotate comparable A/B sessions only. Effort, impact and volume still use the same policy.
    return templates[p.days].map((key,i) => {
      const swap = p.gender === 'woman' || (p.gender === 'man' && !key.startsWith('full')) ||
        (p.gender === 'nonbinary' && key.startsWith('full'));
      const variant = swap ? key.replace(/[AB]$/, letter => letter === 'A' ? 'B' : 'A') : key;
      return session(p,variant,i,level,guard);
    });
  }
  // The adaptive planner reuses the same compiled policy for all equipment types.
  window.trainingPolicy = policy;
  window.makeProgram = makeProgram;
})();
