export type SetState = "pending" | "completed" | "skipped";
export type PerformanceReason =
  | "fatigue"
  | "time_constraint"
  | "pain"
  | "form_breakdown";

export type LoggedSet = {
  id: number;
  repsTarget: number;
  repsActual?: number;
  state: SetState;
  skipReason?: PerformanceReason;
  underTargetReason?: PerformanceReason;
};

export type ExerciseHistory = {
  recentFormBreakdownSessions?: number;
  recentPainSessions?: number;
};

export type ProgressionAction = "progress" | "hold" | "reduce";
export type RiskLevel = "low" | "moderate" | "high";
export type ConfidenceLevel = "low" | "medium" | "high";

export type ProgressionResult = {
  nextAction: ProgressionAction;
  warning?: string;
  performanceImpact: "positive" | "neutral" | "negative";
  adherenceImpact: "good" | "mixed" | "poor";
  riskLevel: RiskLevel;
  confidence: ConfidenceLevel;
  summary: string;
};

export function evaluateProgression(
  sets: LoggedSet[],
  history?: ExerciseHistory
): ProgressionResult {
  const completedSets = sets.filter((set) => set.state === "completed");
  const skippedSets = sets.filter((set) => set.state === "skipped");
  const pendingSets = sets.filter((set) => set.state === "pending");

  const fatigueSkips = skippedSets.filter(
    (set) => set.skipReason === "fatigue"
  ).length;

  const formBreakdownSkips = skippedSets.filter(
    (set) => set.skipReason === "form_breakdown"
  ).length;

  const painSkips = skippedSets.filter(
    (set) => set.skipReason === "pain"
  ).length;

  const timeConstraintSkips = skippedSets.filter(
    (set) => set.skipReason === "time_constraint"
  ).length;

  const fatigueUnderTarget = completedSets.filter(
    (set) => set.underTargetReason === "fatigue"
  ).length;

  const formBreakdownUnderTarget = completedSets.filter(
    (set) => set.underTargetReason === "form_breakdown"
  ).length;

  const painUnderTarget = completedSets.filter(
    (set) => set.underTargetReason === "pain"
  ).length;

  const timeConstraintUnderTarget = completedSets.filter(
    (set) => set.underTargetReason === "time_constraint"
  ).length;

  const completedCount = completedSets.length;
  const skippedCount = skippedSets.length;
  const pendingCount = pendingSets.length;

  const averageReps =
    completedCount > 0
      ? completedSets.reduce((sum, set) => sum + (set.repsActual ?? 0), 0) /
        completedCount
      : 0;

  const averageTarget =
    sets.length > 0
      ? sets.reduce((sum, set) => sum + set.repsTarget, 0) / sets.length
      : 0;

  const metTargetAverage = completedCount > 0 && averageReps >= averageTarget;

  const recentFormBreakdownSessions =
    history?.recentFormBreakdownSessions ?? 0;
  const recentPainSessions = history?.recentPainSessions ?? 0;

  const confidence: ConfidenceLevel =
    pendingCount > 0
      ? "low"
      : skippedCount === 0 && completedSets.every((set) => !set.underTargetReason)
      ? "high"
      : completedCount > 0
      ? "medium"
      : "low";

  const adherenceImpact: "good" | "mixed" | "poor" =
    timeConstraintSkips >= 1 || timeConstraintUnderTarget >= 1
      ? completedCount === 0
        ? "poor"
        : "mixed"
      : "good";

  if (recentPainSessions >= 2) {
    return {
      nextAction: "reduce",
      warning:
        "Pain has repeated across sessions. Reduce load and consider exercise modification if it continues.",
      performanceImpact: "negative",
      adherenceImpact,
      riskLevel: "high",
      confidence,
      summary:
        "Repeated pain history triggered a conservative load reduction.",
    };
  }

  if (recentFormBreakdownSessions >= 2) {
    return {
      nextAction: "reduce",
      warning:
        "Form breakdown has repeated across sessions. Reduce load and prioritise control.",
      performanceImpact: "negative",
      adherenceImpact,
      riskLevel: "high",
      confidence,
      summary:
        "Repeated technique issues across sessions triggered a load reduction.",
    };
  }

  if (painSkips >= 1) {
    return {
      nextAction: "hold",
      warning:
        "Pain affected this session. Hold load next session and monitor closely.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "high",
      confidence,
      summary:
        "Pain was logged, so progression is paused while the exercise is monitored.",
    };
  }

  if (painUnderTarget >= 1) {
    return {
      nextAction: "hold",
      warning:
        "Target reps were missed due to pain. Hold load and monitor closely next session.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "high",
      confidence,
      summary:
        "Pain affected completed work, so progression is paused without forcing a reduction.",
    };
  }

  if (formBreakdownSkips >= 2) {
    return {
      nextAction: "hold",
      warning:
        "Form broke down more than once. Hold load next session and focus on technique quality.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "moderate",
      confidence,
      summary:
        "Multiple technique issues were logged, so progression is paused rather than reduced.",
    };
  }

  if (formBreakdownSkips === 1 || formBreakdownUnderTarget >= 1) {
    return {
      nextAction: "hold",
      warning:
        "Form breakdown was logged. Hold load and aim for cleaner execution next session.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "moderate",
      confidence,
      summary:
        "A technique issue was detected, so load is held for another session.",
    };
  }

  if (fatigueSkips >= 1 || fatigueUnderTarget >= 1) {
    return {
      nextAction: "hold",
      warning:
        "Fatigue was logged. Hold load and review recovery, sleep, stress, and nutrition.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "moderate",
      confidence,
      summary:
        "Fatigue affected execution, so the engine holds load rather than progressing.",
    };
  }

  if (completedCount === 0) {
    return {
      nextAction: "hold",
      warning:
        "No completed sets were logged, so progression cannot be judged confidently yet.",
      performanceImpact: "neutral",
      adherenceImpact,
      riskLevel: "moderate",
      confidence,
      summary: "There is not enough usable performance data to progress or reduce.",
    };
  }

  if (timeConstraintSkips >= 1 || timeConstraintUnderTarget >= 1) {
    return {
      nextAction: metTargetAverage ? "progress" : "hold",
      warning:
        "Time constraint affected adherence, but performance was judged from completed work only.",
      performanceImpact: metTargetAverage ? "positive" : "neutral",
      adherenceImpact,
      riskLevel: "low",
      confidence,
      summary:
        "Performance and adherence were separated because time was the limiting factor.",
    };
  }

  if (metTargetAverage) {
    return {
      nextAction: "progress",
      performanceImpact: "positive",
      adherenceImpact,
      riskLevel: "low",
      confidence,
      summary: "Targets were met cleanly, so the exercise is ready to progress.",
    };
  }

  return {
    nextAction: "hold",
    performanceImpact: "neutral",
    adherenceImpact,
    riskLevel: "low",
    confidence,
    summary: "Targets were not clearly exceeded, so hold load for another session.",
  };
}