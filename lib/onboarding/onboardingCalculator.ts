import type {
    AggressionType,
    DietType,
    GoalType,
    OnboardingForm,
    Sex,
} from "./onboardingTypes";

export type MacroSplit = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type OnboardingResult = {
  maintenance: MacroSplit;
  target: MacroSplit;
  deficit: number;
  proteinPerKg: number;
  strategyTitle: string;
  strategyDescription: string;
};

function toNumber(value: string, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getActivityMultiplier(
  level: OnboardingForm["activityLevel"],
): number {
  switch (level) {
    case "low":
      return 1.35;
    case "moderate":
      return 1.5;
    case "high":
      return 1.65;
    case "very_high":
      return 1.8;
    default:
      return 1.5;
  }
}

function getAggressionDeficit(aggression: AggressionType): number {
  switch (aggression) {
    case "aggressive":
      return 1100;
    case "balanced":
      return 550;
    case "recomp":
      return 275;
    default:
      return 550;
  }
}

function calculateBmr(params: {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
}): number {
  const { sex, age, heightCm, weightKg } = params;

  if (sex === "male") {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }

  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

function roundCalories(value: number): number {
  return Math.round(value / 25) * 25;
}

function roundMacro(value: number): number {
  return Math.round(value);
}

function buildMaintenanceMacros(
  calories: number,
  weightKg: number,
): MacroSplit {
  const protein = roundMacro(weightKg * 1.8);
  const fats = roundMacro(weightKg * 0.8);
  const remainingCalories = calories - protein * 4 - fats * 9;
  const carbs = roundMacro(Math.max(0, remainingCalories / 4));

  return {
    calories,
    protein,
    carbs,
    fats,
  };
}

function buildTargetMacros(params: {
  calories: number;
  weightKg: number;
  goal: GoalType;
  aggression: AggressionType;
  dietType: DietType;
}): { macros: MacroSplit; proteinPerKg: number } {
  const { calories, weightKg, goal, aggression, dietType } = params;

  let proteinPerKg = 2.2;
  if (goal === "body_recomp") proteinPerKg = 2.0;
  if (goal === "muscle_gain") proteinPerKg = 1.9;
  if (aggression === "aggressive") proteinPerKg = 2.4;

  let protein = roundMacro(weightKg * proteinPerKg);
  let fats = roundMacro(weightKg * 0.8);

  if (dietType === "low_carb") {
    fats = roundMacro(weightKg * 1.0);
  }

  if (dietType === "carnivore") {
    fats = roundMacro(weightKg * 1.2);
  }

  const remainingCalories = calories - protein * 4 - fats * 9;
  let carbs = roundMacro(Math.max(0, remainingCalories / 4));

  if (dietType === "carnivore") {
    carbs = 20;
    const recalcFatCalories = calories - protein * 4 - carbs * 4;
    fats = roundMacro(Math.max(0, recalcFatCalories / 9));
  }

  if (dietType === "low_carb") {
    carbs = Math.min(carbs, 100);
    const recalcFatCalories = calories - protein * 4 - carbs * 4;
    fats = roundMacro(Math.max(0, recalcFatCalories / 9));
  }

  return {
    macros: {
      calories,
      protein,
      carbs,
      fats,
    },
    proteinPerKg,
  };
}

function getStrategyCopy(params: {
  goal: GoalType;
  aggression: AggressionType;
  dietType: DietType;
}): { title: string; description: string } {
  const { goal, aggression, dietType } = params;

  const goalLabel =
    goal === "fat_loss"
      ? "fat loss"
      : goal === "body_recomp"
        ? "body recomposition"
        : goal === "muscle_gain"
          ? "muscle gain"
          : "performance";

  const paceLabel =
    aggression === "aggressive"
      ? "aggressive"
      : aggression === "balanced"
        ? "balanced"
        : "conservative";

  const dietLabel =
    dietType === "high_protein"
      ? "high-protein"
      : dietType === "whole_foods"
        ? "whole-food"
        : dietType.replace("_", "-");

  return {
    title: `Your PhysiqueX ${goalLabel} strategy`,
    description: `You selected a ${paceLabel} approach with a ${dietLabel} nutrition style. PhysiqueX keeps protein high to help preserve muscle, support recovery, and improve training performance while your calories are controlled.`,
  };
}

export function calculateOnboardingResult(
  form: OnboardingForm,
): OnboardingResult {
  const age = toNumber(form.age, 30);
  const heightCm = toNumber(form.heightCm, 175);
  const weightKg = toNumber(form.weightKg, 80);

  const bmr = calculateBmr({
    sex: form.sex,
    age,
    heightCm,
    weightKg,
  });

  const maintenanceCalories = roundCalories(
    bmr * getActivityMultiplier(form.activityLevel),
  );

  const deficit =
    form.goal === "fat_loss" || form.goal === "body_recomp"
      ? getAggressionDeficit(form.aggression)
      : 0;

  const targetCalories =
    form.goal === "muscle_gain"
      ? roundCalories(maintenanceCalories + 250)
      : roundCalories(Math.max(maintenanceCalories - deficit, 1400));

  const maintenance = buildMaintenanceMacros(maintenanceCalories, weightKg);
  const { macros: target, proteinPerKg } = buildTargetMacros({
    calories: targetCalories,
    weightKg,
    goal: form.goal,
    aggression: form.aggression,
    dietType: form.dietType,
  });

  const copy = getStrategyCopy({
    goal: form.goal,
    aggression: form.aggression,
    dietType: form.dietType,
  });

  return {
    maintenance,
    target,
    deficit: Math.max(0, maintenanceCalories - targetCalories),
    proteinPerKg,
    strategyTitle: copy.title,
    strategyDescription: copy.description,
  };
}