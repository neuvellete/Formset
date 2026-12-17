// All policy inputs are bounded and validated by program.in.js.
enum Goal { Lean, Muscle, Strength, Endurance };
enum Kind { Compound, Accessory, Core, Hold, Cardio, EasyCardio, Difficult };
struct Set {
    unsigned reps, seconds, rest, cap;
    unsigned packed() const {
        return reps | (seconds << 8) | (rest << 16) | (cap << 24);
    }
};

extern "C" unsigned dose(unsigned tier, unsigned goal, unsigned kind,
                         bool each, bool lighter) {
    const bool intro = tier == 0, advanced = tier == 2;
    const bool heavy = goal == Strength && !intro;
    const unsigned cap = intro || lighter ? 2 : advanced ? 4 : 3;
    const unsigned rest = lighter ? 30 : intro ? 60 : heavy ? 90 : goal == Muscle ? 75 : 50;
    Set s = {0, 0, rest, cap};
    switch (kind) {
    case Cardio:
        s.seconds = lighter ? 35 : intro ? (goal == Endurance ? 30 : 25) : goal == Endurance ? 40 : 35;
        s.rest = intro ? 45 : 30;
        s.cap = lighter || goal == Endurance ? 4 : 3;
        break;
    case EasyCardio:
        s.seconds = lighter ? 120 : goal == Endurance ? 90 : 60;
        s.rest = 30;
        s.cap = 3;
        break;
    case Hold:
        s.seconds = intro ? 12 : lighter ? 15 : advanced ? 30 : 20;
        if (each) s.seconds -= 5;
        s.rest = intro ? 50 : 40;
        break;
    case Core:
        s.reps = intro ? 6 : lighter ? 8 : advanced ? 12 : 8;
        if (each) s.reps -= 2;
        s.rest = lighter ? 30 : 45;
        break;
    case Difficult:
        s.reps = advanced ? 6 : 5;
        s.rest = 90;
        break;
    case Accessory:
        s.reps = intro ? 8 : lighter ? 8 : goal == Muscle || goal == Endurance ? 12 : 10;
        if (each) s.reps -= 2;
        s.rest = lighter ? 30 : intro ? 55 : 50;
        break;
    default:
        s.reps = intro ? (goal == Muscle ? 8 : 6) : heavy ? 6 : goal == Muscle ? 10 : goal == Endurance ? 12 : 8;
        if (each && s.reps > 6) s.reps -= 2;
        if (each && intro) s.reps = 4;
    }
    return s.packed();
}
