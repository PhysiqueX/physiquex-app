import {
  foundationExercises,
  getExerciseById,
  type Exercise,
} from "../../exercises";
import {
  FOUNDATION_PROGRAM,
  FOUNDATION_WEEK_RULES,
  type FoundationWeek,
  type WorkoutKey,
} from "./foundationPhase";

export type FoundationMovement = "squat" | "push" | "pull" | "hinge" | "core";
export type FoundationEquipment = "machine" | "bodyweight" | "dumbbell";

export type FoundationResolvedSlot = {
  slotId: string;
  movement: FoundationMovement;
  role: "primary" | "secondary" | "accessory";
  exercise: Exercise;
  sets: number;
  reps: { min: number; max: number };
};

export type FoundationResolvedWorkout = {
  week: FoundationWeek;
  workoutKey: WorkoutKey;
  workoutName: string;
  slots: FoundationResolvedSlot[];
};

export type FoundationResolverPreferences = {
  availableEquipment?: FoundationEquipment[];
  excludedExerciseIds?: string[];
  preferredExerciseIds?: string[];
};

function getWorkoutTemplate(workoutKey: WorkoutKey) {
  return FOUNDATION_PROGRAM.workouts[workoutKey];
}

function isAllowedByWeekEquipment(
  exercise: Exercise,
  week: FoundationWeek,
): boolean {
  const rule = FOUNDATION_WEEK_RULES[week];
  return rule.allowedEquipment.includes(
    exercise.equipment as FoundationEquipment,
  );
}

function isAllowedByFoundationProgression(
  exercise: Exercise,
  week: FoundationWeek,
): boolean {
  if (week <= 2) {
    return exercise.equipment !== "dumbbell" && exercise.equipment !== "barbell";
  }

  return exercise.equipment !== "barbell";
}

function matchesUserEquipment(
  exercise: Exercise,
  availableEquipment?: FoundationEquipment[],
): boolean {
  if (!availableEquipment || availableEquipment.length === 0) return true;
  return availableEquipment.includes(exercise.equipment as FoundationEquipment);
}

function isExcluded(exercise: Exercise, excludedExerciseIds?: string[]): boolean {
  if (!excludedExerciseIds?.length) return false;
  return excludedExerciseIds.includes(exercise.id);
}

function scoreExercise(
  exercise: Exercise,
  preferredExerciseIds?: string[],
): number {
  let score = 0;

  if (preferredExerciseIds?.includes(exercise.id)) score += 100;
  if (exercise.progressionTag === "restricted") score += 8;
  if (exercise.progressionTag === "technique_first") score += 6;
  if (exercise.equipment === "machine") score += 5;
  if (exercise.equipment === "bodyweight") score += 4;
  if (exercise.equipment === "dumbbell") score += 3;

  return score;
}

function getCandidatesForSlot(params: {
  exerciseIds: string[];
  week: FoundationWeek;
  availableEquipment?: FoundationEquipment[];
  excludedExerciseIds?: string[];
}): Exercise[] {
  return params.exerciseIds
    .map((id) => getExerciseById(id))
    .filter((exercise): exercise is Exercise => Boolean(exercise))
    .filter((exercise) => exercise.level === "foundation")
    .filter((exercise) => isAllowedByWeekEquipment(exercise, params.week))
    .filter((exercise) => isAllowedByFoundationProgression(exercise, params.week))
    .filter((exercise) =>
      matchesUserEquipment(exercise, params.availableEquipment),
    )
    .filter((exercise) => !isExcluded(exercise, params.excludedExerciseIds));
}

function pickBestExercise(params: {
  candidates: Exercise[];
  preferredExerciseIds?: string[];
}): Exercise {
  if (params.candidates.length === 0) {
    throw new Error("No valid foundation exercise candidates found for slot.");
  }

  return [...params.candidates].sort((a, b) => {
    return (
      scoreExercise(b, params.preferredExerciseIds) -
      scoreExercise(a, params.preferredExerciseIds)
    );
  })[0];
}

export function getFoundationWorkoutKeyForSession(
  week: FoundationWeek,
  sessionIndex: 0 | 1 | 2,
): WorkoutKey {
  return FOUNDATION_PROGRAM.weeklyStructure[week][sessionIndex];
}

export function getFoundationSetTarget(params: {
  week: FoundationWeek;
  adherencePct: number;
}): 2 | 3 {
  const { week, adherencePct } = params;

  if (week <= 2) return 2;
  if (week === 3) return adherencePct >= 80 ? 3 : 2;
  return 3;
}

export function resolveFoundationWorkout(params: {
  week: FoundationWeek;
  workoutKey: WorkoutKey;
  adherencePct: number;
  preferences?: FoundationResolverPreferences;
}): FoundationResolvedWorkout {
  const workout = getWorkoutTemplate(params.workoutKey);
  const setTarget = getFoundationSetTarget({
    week: params.week,
    adherencePct: params.adherencePct,
  });

  const slots: FoundationResolvedSlot[] = workout.slots.map((slot) => {
    const candidates = getCandidatesForSlot({
      exerciseIds: slot.exerciseIds,
      week: params.week,
      availableEquipment: params.preferences?.availableEquipment,
      excludedExerciseIds: params.preferences?.excludedExerciseIds,
    });

    const chosenExercise = pickBestExercise({
      candidates,
      preferredExerciseIds: params.preferences?.preferredExerciseIds,
    });

    return {
      slotId: slot.slotId,
      movement: slot.movement,
      role: slot.role,
      exercise: chosenExercise,
      sets: setTarget,
      reps: slot.reps,
    };
  });

  return {
    week: params.week,
    workoutKey: workout.key,
    workoutName: workout.name,
    slots,
  };
}

export function resolveFoundationSession(params: {
  week: FoundationWeek;
  sessionIndex: 0 | 1 | 2;
  adherencePct: number;
  preferences?: FoundationResolverPreferences;
}): FoundationResolvedWorkout {
  const workoutKey = getFoundationWorkoutKeyForSession(
    params.week,
    params.sessionIndex,
  );

  return resolveFoundationWorkout({
    week: params.week,
    workoutKey,
    adherencePct: params.adherencePct,
    preferences: params.preferences,
  });
}

export function validateFoundationResolvedWorkout(
  workout: FoundationResolvedWorkout,
): { valid: boolean; missingMovements: FoundationMovement[] } {
  const required: FoundationMovement[] = [
    "squat",
    "push",
    "pull",
    "hinge",
    "core",
  ];

  const present = new Set(workout.slots.map((slot) => slot.movement));
  const missingMovements = required.filter((movement) => !present.has(movement));

  return {
    valid: missingMovements.length === 0,
    missingMovements,
  };
}

export function getRecommendedFoundationLoadAction(params: {
  week: FoundationWeek;
  consistent: boolean;
  cleanPerformance: boolean;
  issue?: "fatigue" | "form_breakdown" | "pain" | "time_constraint";
}): "blocked" | "hold" | "flag" | "progress" {
  const { week, consistent, cleanPerformance, issue } = params;

  if (week <= 3) return "blocked";
  if (issue === "fatigue") return "hold";
  if (issue === "form_breakdown") return "hold";
  if (issue === "pain") return "flag";
  if (issue === "time_constraint") return "hold";
  if (consistent && cleanPerformance) return "progress";

  return "hold";
}

export function getFoundationLoadIncreasePct(params: {
  week: FoundationWeek;
  liftCategory: "upper" | "lower";
  consistent: boolean;
  cleanPerformance: boolean;
  issue?: "fatigue" | "form_breakdown" | "pain" | "time_constraint";
}): number {
  const action = getRecommendedFoundationLoadAction(params);

  if (action !== "progress") return 0;

  return params.liftCategory === "upper" ? 5 : 10;
}

export function getAllFoundationExercisesAvailableForWeek(
  week: FoundationWeek,
): Exercise[] {
  return foundationExercises.filter(
    (exercise) =>
      isAllowedByWeekEquipment(exercise, week) &&
      isAllowedByFoundationProgression(exercise, week),
  );
}