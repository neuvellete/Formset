// Conservative defaults for people starting out, teenagers and older adults.
// This does not estimate ability, body composition or a suitable lifting load.
int tier(int age, int skill) {
    if (age < 18 || age >= 65) return 0;
    return skill;
}

// Choose lower impact alternatives when more body weight must be supported
// for a given stature. This only changes exercise choice.
int lowImpact(int age, int skill, double kg, double cm) {
    return tier(age, skill) == 0 || kg * 10000.0 >= 30.0 * cm * cm;
}

// Estimated seconds per set. Reps use a controlled three-second cadence.
// Fields in the packed value are reps, seconds, rest seconds and set cap.
int cost(unsigned dose, int each) {
    int work = (dose & 255) * 3 + ((dose >> 8) & 255);
    return work * (each ? 2 : 1) + ((dose >> 16) & 255);
}
