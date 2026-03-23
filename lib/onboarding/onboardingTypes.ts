export type Sex = "male" | "female";
export type GoalType =
  | "fat_loss"
  | "body_recomp"
  | "muscle_gain"
  | "performance";
export type AggressionType = "aggressive" | "balanced" | "recomp";
export type TrainingLevel = "foundation" | "intermediate" | "advanced";
export type DietType =
  | "balanced"
  | "high_protein"
  | "low_carb"
  | "carnivore"
  | "whole_foods"
  | "custom";

export type UnitSystem = "metric" | "imperial";

export type OnboardingForm = {
  sex: Sex;
  age: string;
  heightCm: string;
  weightKg: string;
  unitSystem: UnitSystem;

  goal: GoalType;
  aggression: AggressionType;
  trainingLevel: TrainingLevel;
  trainingDaysPerWeek: string;
  activityLevel: "low" | "moderate" | "high" | "very_high";

  dietType: DietType;
  mealsPerDay: string;

  likedFoods: string;
  dislikedFoods: string;
  excludedFoods: string;

  sleepHours: string;
  stressLevel: "low" | "moderate" | "high";
  cookingSkill: "basic" | "comfortable" | "advanced";
};

export const defaultOnboardingForm: OnboardingForm = {
  sex: "male",
  age: "",
  heightCm: "",
  weightKg: "",
  unitSystem: "metric",

  goal: "fat_loss",
  aggression: "balanced",
  trainingLevel: "foundation",
  trainingDaysPerWeek: "3",
  activityLevel: "moderate",

  dietType: "high_protein",
  mealsPerDay: "3",

  likedFoods: "",
  dislikedFoods: "",
  excludedFoods: "",

  sleepHours: "7",
  stressLevel: "moderate",
  cookingSkill: "comfortable",
};