import { advancedExercises } from "./advancedExercises";
import type { Exercise, TrainingLevel } from "./exerciseTypes";
import { foundationExercises } from "./foundationExercises";
import { intermediateExercises } from "./intermediateExercises";

export { advancedExercises } from "./advancedExercises";
export * from "./exerciseTypes";
export { foundationExercises } from "./foundationExercises";
export { intermediateExercises } from "./intermediateExercises";

export const exerciseLibrary: Exercise[] = [
  ...foundationExercises,
  ...intermediateExercises,
  ...advancedExercises,
];

export function getExerciseById(id: string): Exercise | undefined {
  return exerciseLibrary.find((exercise) => exercise.id === id);
}

export function getExercisesByLevel(level: TrainingLevel): Exercise[] {
  return exerciseLibrary.filter((exercise) => exercise.level === level);
}

export function getExercisesAvailableToLevel(level: TrainingLevel): Exercise[] {
  const rank: Record<TrainingLevel, number> = {
    foundation: 1,
    intermediate: 2,
    advanced: 3,
  };

  return exerciseLibrary.filter(
    (exercise) => rank[exercise.level] <= rank[level],
  );
}