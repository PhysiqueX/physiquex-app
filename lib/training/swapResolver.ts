import { advancedExercises } from "../exercises/advancedExercises";
import { foundationExercises } from "../exercises/foundationExercises";
import { intermediateExercises } from "../exercises/intermediateExercises";
import { swapMap } from "../exercises/swapMap";

type Level = "foundation" | "intermediate" | "advanced";

type Constraints = {
  availableEquipment?: string[];
  avoidExercises?: string[];
};

type SwapResult = {
  original: string;
  resolved: string;
  swapped: boolean;
};

export function resolveExerciseSwap(
  original: string,
  level: Level,
  constraints?: Constraints
): SwapResult {
  const possibleSwaps = swapMap[original] ?? [];

  if (possibleSwaps.length === 0) {
    return {
      original,
      resolved: original,
      swapped: false,
    };
  }

  const pool = getExercisePool(level);

  const validSwaps = possibleSwaps.filter((swap) => {
    const existsInLevel = pool.includes(swap);

    const notAvoided =
      !constraints?.avoidExercises ||
      !constraints.avoidExercises.includes(swap);

    const allowedByEquipment =
      !constraints?.availableEquipment ||
      constraints.availableEquipment.length === 0 ||
      true; // placeholder for now

    return existsInLevel && notAvoided && allowedByEquipment;
  });

  if (validSwaps.length === 0) {
    return {
      original,
      resolved: original,
      swapped: false,
    };
  }

  return {
    original,
    resolved: validSwaps[0],
    swapped: validSwaps[0] !== original,
  };
}

/**
 * Returns full pool of allowed exercises based on level
 * IMPORTANT: Higher levels include lower levels
 */
function getExercisePool(level: Level): string[] {
  const foundation = foundationExercises.map((e) => e.id);
  const intermediate = intermediateExercises.map((e) => e.id);
  const advanced = advancedExercises.map((e) => e.id);

  if (level === "foundation") return foundation;
  if (level === "intermediate") return [...foundation, ...intermediate];
  return [...foundation, ...intermediate, ...advanced];
}

/**
 * Optional helper for UI (show swap options)
 */
export function getValidSwapOptions(
  original: string,
  level: Level,
  constraints?: Constraints
): string[] {
  const possibleSwaps = swapMap[original] ?? [];
  const pool = getExercisePool(level);

  return possibleSwaps.filter((swap) => {
    const existsInLevel = pool.includes(swap);

    const notAvoided =
      !constraints?.avoidExercises ||
      !constraints.avoidExercises.includes(swap);

    const allowedByEquipment =
      !constraints?.availableEquipment ||
      constraints.availableEquipment.length === 0 ||
      true;

    return existsInLevel && notAvoided && allowedByEquipment;
  });
}