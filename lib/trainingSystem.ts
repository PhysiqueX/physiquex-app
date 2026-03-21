export type SessionState = "not_started" | "in_progress" | "completed";

export type Day = {
  id: number;
  state: SessionState;
};

export type Microcycle = {
  days: Day[];
};

export function getCompletedSessions(microcycle: Microcycle) {
  return microcycle.days.filter((d) => d.state === "completed").length;
}

export function getNextAvailableDay(microcycle: Microcycle) {
  return microcycle.days.find((d) => d.state !== "completed");
}

export function isWeekComplete(microcycle: Microcycle) {
  return getCompletedSessions(microcycle) >= 3;
}