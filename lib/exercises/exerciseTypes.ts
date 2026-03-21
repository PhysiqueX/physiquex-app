export type TrainingLevel = "foundation" | "intermediate" | "advanced";

export type ExerciseMovement =
  | "squat"
  | "push"
  | "pull"
  | "hinge"
  | "core"
  | "carry";

export type ExerciseRole = "primary" | "secondary" | "accessory";

export type EquipmentType =
  | "machine"
  | "bodyweight"
  | "dumbbell"
  | "barbell"
  | "cable";

export type PrimaryMuscle =
  | "quads"
  | "glutes"
  | "hamstrings"
  | "chest"
  | "back"
  | "shoulders"
  | "triceps"
  | "biceps"
  | "core"
  | "calves"
  | "forearms";

export type ExerciseDifficulty =
  | "foundation"
  | "foundation_plus"
  | "intermediate"
  | "advanced";

export type ProgressionTag =
  | "normal"
  | "technique_first"
  | "restricted";

export type SwapRule = "same_only" | "same_or_lower";

export type Exercise = {
  id: string;
  name: string;
  primaryMuscle: PrimaryMuscle;
  secondaryMuscles?: PrimaryMuscle[];
  movement: ExerciseMovement;
  role: ExerciseRole;
  level: TrainingLevel;
  equipment: EquipmentType;
  difficulty: ExerciseDifficulty;
  progressionTag: ProgressionTag;
  swapRule: SwapRule;
  swapOptions: string[];
  cues: string[];
};