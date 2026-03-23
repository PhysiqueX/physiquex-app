export const swapMap: Record<string, string[]> = {
  leg_press: ["bodyweight_squat", "assisted_box_squat", "goblet_squat"],
  bodyweight_squat: ["assisted_box_squat", "leg_press", "goblet_squat"],
  assisted_box_squat: ["bodyweight_squat", "leg_press", "goblet_squat"],
  goblet_squat: ["leg_press", "bodyweight_squat", "assisted_box_squat"],

  chest_press_machine: [
    "incline_chest_press_machine",
    "incline_push_up",
    "push_up",
  ],
  incline_chest_press_machine: [
    "chest_press_machine",
    "incline_push_up",
    "push_up",
  ],
  incline_push_up: [
    "push_up",
    "chest_press_machine",
    "incline_chest_press_machine",
  ],
  push_up: [
    "incline_push_up",
    "chest_press_machine",
    "incline_chest_press_machine",
  ],

  lat_pulldown: ["assisted_pull_up", "seated_row"],
  assisted_pull_up: ["lat_pulldown", "seated_row"],
  seated_row: ["lat_pulldown", "assisted_pull_up"],

  seated_hamstring_curl: [
    "lying_hamstring_curl",
    "glute_bridge",
    "back_extension_machine",
  ],
  lying_hamstring_curl: [
    "seated_hamstring_curl",
    "glute_bridge",
    "back_extension_machine",
  ],
  glute_bridge: [
    "seated_hamstring_curl",
    "lying_hamstring_curl",
    "back_extension_machine",
  ],
  back_extension_machine: [
    "glute_bridge",
    "seated_hamstring_curl",
    "lying_hamstring_curl",
  ],

  plank: ["dead_bug", "bird_dog", "side_plank"],
  dead_bug: ["plank", "bird_dog", "side_plank"],
  bird_dog: ["plank", "dead_bug", "side_plank"],
  side_plank: ["plank", "dead_bug", "bird_dog"],
};