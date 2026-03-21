export type FoundationWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type WorkoutKey = "A" | "B";
export type Movement = "squat" | "push" | "pull" | "hinge" | "core";

export type ExerciseSlot = {
  slotId: string;
  movement: Movement;
  role: "primary" | "secondary" | "accessory";
  exerciseIds: string[];
  sets: number;
  reps: { min: number; max: number };
};

export type WorkoutTemplate = {
  key: WorkoutKey;
  name: string;
  slots: ExerciseSlot[];
};

export type WeekRule = {
  week: FoundationWeek;
  allowedEquipment: ("machine" | "bodyweight" | "dumbbell")[];
  sets: 2 | 3;
  allowSetIncrease: boolean;
  allowLoadIncrease: boolean;
};

const WORKOUT_A: WorkoutTemplate = {
  key: "A",
  name: "Full Body A",
  slots: [
    {
      slotId: "A1",
      movement: "squat",
      role: "primary",
      exerciseIds: ["leg_press", "bodyweight_squat", "goblet_squat"],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "A2",
      movement: "push",
      role: "primary",
      exerciseIds: [
        "chest_press_machine",
        "incline_chest_press_machine",
        "incline_push_up",
        "push_up",
      ],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "A3",
      movement: "pull",
      role: "primary",
      exerciseIds: ["lat_pulldown", "seated_row", "assisted_pull_up"],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "A4",
      movement: "hinge",
      role: "secondary",
      exerciseIds: [
        "seated_hamstring_curl",
        "lying_hamstring_curl",
        "glute_bridge",
        "back_extension_machine",
        "db_rdl",
      ],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "A5",
      movement: "core",
      role: "accessory",
      exerciseIds: ["plank", "dead_bug", "bird_dog", "side_plank"],
      sets: 2,
      reps: { min: 8, max: 12 },
    },
  ],
};

const WORKOUT_B: WorkoutTemplate = {
  key: "B",
  name: "Full Body B",
  slots: [
    {
      slotId: "B1",
      movement: "squat",
      role: "primary",
      exerciseIds: ["assisted_box_squat", "bodyweight_squat", "leg_press", "goblet_squat"],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "B2",
      movement: "push",
      role: "primary",
      exerciseIds: [
        "incline_chest_press_machine",
        "incline_push_up",
        "push_up",
        "chest_press_machine",
      ],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "B3",
      movement: "pull",
      role: "primary",
      exerciseIds: ["seated_row", "lat_pulldown", "assisted_pull_up"],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "B4",
      movement: "hinge",
      role: "secondary",
      exerciseIds: [
        "glute_bridge",
        "back_extension_machine",
        "seated_hamstring_curl",
        "lying_hamstring_curl",
        "db_rdl",
      ],
      sets: 2,
      reps: { min: 10, max: 12 },
    },
    {
      slotId: "B5",
      movement: "core",
      role: "accessory",
      exerciseIds: ["dead_bug", "plank", "bird_dog", "side_plank"],
      sets: 2,
      reps: { min: 8, max: 12 },
    },
  ],
};

export const FOUNDATION_WEEK_RULES: Record<FoundationWeek, WeekRule> = {
  1: {
    week: 1,
    allowedEquipment: ["machine", "bodyweight"],
    sets: 2,
    allowSetIncrease: false,
    allowLoadIncrease: false,
  },
  2: {
    week: 2,
    allowedEquipment: ["machine", "bodyweight"],
    sets: 2,
    allowSetIncrease: false,
    allowLoadIncrease: false,
  },
  3: {
    week: 3,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 2,
    allowSetIncrease: true,
    allowLoadIncrease: false,
  },
  4: {
    week: 4,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 3,
    allowSetIncrease: true,
    allowLoadIncrease: true,
  },
  5: {
    week: 5,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 3,
    allowSetIncrease: true,
    allowLoadIncrease: true,
  },
  6: {
    week: 6,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 3,
    allowSetIncrease: true,
    allowLoadIncrease: true,
  },
  7: {
    week: 7,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 3,
    allowSetIncrease: true,
    allowLoadIncrease: true,
  },
  8: {
    week: 8,
    allowedEquipment: ["machine", "bodyweight", "dumbbell"],
    sets: 3,
    allowSetIncrease: true,
    allowLoadIncrease: true,
  },
};

export const FOUNDATION_PROGRAM = {
  id: "foundation",
  name: "Foundation Phase",
  durationWeeks: 8,
  workouts: {
    A: WORKOUT_A,
    B: WORKOUT_B,
  },
  weeklyStructure: {
    1: ["A", "B", "A"],
    2: ["B", "A", "B"],
    3: ["A", "B", "A"],
    4: ["B", "A", "B"],
    5: ["A", "B", "A"],
    6: ["B", "A", "B"],
    7: ["A", "B", "A"],
    8: ["B", "A", "B"],
  } as Record<FoundationWeek, [WorkoutKey, WorkoutKey, WorkoutKey]>,
};