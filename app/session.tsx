import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  evaluateProgression,
  LoggedSet,
  PerformanceReason,
} from "../lib/progressionEngine";

const initialSets: LoggedSet[] = [
  { id: 1, repsTarget: 10, state: "pending" },
  { id: 2, repsTarget: 10, state: "pending" },
  { id: 3, repsTarget: 10, state: "pending" },
];

function getRepOptions(target: number) {
  const min = Math.max(1, target - 4);
  const max = target + 2;
  const options: number[] = [];

  for (let reps = min; reps <= max; reps += 1) {
    options.push(reps);
  }

  return options;
}

export default function SessionScreen() {
  const [sets, setSets] = useState<LoggedSet[]>(initialSets);
  const [activeSkipSetId, setActiveSkipSetId] = useState<number | null>(null);
  const [activeUnderTargetSetId, setActiveUnderTargetSetId] = useState<number | null>(null);
  const [pendingRepsSelection, setPendingRepsSelection] = useState<number | null>(null);

  function completeSet(id: number, reps: number, target: number) {
    if (reps < target) {
      setActiveUnderTargetSetId(id);
      setPendingRepsSelection(reps);
      setActiveSkipSetId(null);
      return;
    }

    setSets((prev) =>
      prev.map((set) =>
        set.id === id
          ? {
              ...set,
              state: "completed",
              repsActual: reps,
              skipReason: undefined,
              underTargetReason: undefined,
            }
          : set
      )
    );

    setActiveUnderTargetSetId(null);
    setPendingRepsSelection(null);
    if (activeSkipSetId === id) {
      setActiveSkipSetId(null);
    }
  }

  function confirmUnderTargetReason(id: number, reason: PerformanceReason) {
    if (pendingRepsSelection === null) return;

    setSets((prev) =>
      prev.map((set) =>
        set.id === id
          ? {
              ...set,
              state: "completed",
              repsActual: pendingRepsSelection,
              skipReason: undefined,
              underTargetReason: reason,
            }
          : set
      )
    );

    setActiveUnderTargetSetId(null);
    setPendingRepsSelection(null);
  }

  function startSkipSet(id: number) {
    setActiveSkipSetId(id);
    setActiveUnderTargetSetId(null);
    setPendingRepsSelection(null);
  }

  function confirmSkipSet(id: number, reason: PerformanceReason) {
    setSets((prev) =>
      prev.map((set) =>
        set.id === id
          ? {
              ...set,
              state: "skipped",
              skipReason: reason,
              repsActual: undefined,
              underTargetReason: undefined,
            }
          : set
      )
    );

    setActiveSkipSetId(null);
  }

  function undoSet(id: number) {
    setSets((prev) =>
      prev.map((set) =>
        set.id === id
          ? {
              ...set,
              state: "pending",
              repsActual: undefined,
              skipReason: undefined,
              underTargetReason: undefined,
            }
          : set
      )
    );

    if (activeSkipSetId === id) {
      setActiveSkipSetId(null);
    }
    if (activeUnderTargetSetId === id) {
      setActiveUnderTargetSetId(null);
      setPendingRepsSelection(null);
    }
  }

  function endSessionEarly() {
    setSets((prev) =>
      prev.map((set) =>
        set.state === "pending"
          ? {
              ...set,
              state: "skipped",
              skipReason: "time_constraint",
              repsActual: undefined,
              underTargetReason: undefined,
            }
          : set
      )
    );

    setActiveSkipSetId(null);
    setActiveUnderTargetSetId(null);
    setPendingRepsSelection(null);
  }

  function resetSession() {
    setSets(initialSets);
    setActiveSkipSetId(null);
    setActiveUnderTargetSetId(null);
    setPendingRepsSelection(null);
  }

  const completedCount = useMemo(
    () => sets.filter((set) => set.state === "completed").length,
    [sets]
  );

  const skippedCount = useMemo(
    () => sets.filter((set) => set.state === "skipped").length,
    [sets]
  );

  const pendingCount = useMemo(
    () => sets.filter((set) => set.state === "pending").length,
    [sets]
  );

  const allDone = useMemo(
    () => sets.every((set) => set.state !== "pending"),
    [sets]
  );

  const progression = useMemo(() => evaluateProgression(sets), [sets]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Workout Session</Text>
      <Text style={styles.subtitle}>
        No fake 0/0 logging. Missed target reps require a reason.
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>Completed: {completedCount}</Text>
        <Text style={styles.summaryText}>Skipped: {skippedCount}</Text>
        <Text style={styles.summaryText}>Pending: {pendingCount}</Text>
      </View>

      <View style={styles.topActions}>
        <Pressable style={styles.endButton} onPress={endSessionEarly}>
          <Text style={styles.buttonText}>End Session Early</Text>
        </Pressable>

        <Pressable style={styles.resetButton} onPress={resetSession}>
          <Text style={styles.buttonText}>Reset Session</Text>
        </Pressable>
      </View>

      {sets.map((set) => {
        const repOptions = getRepOptions(set.repsTarget);
        const isChoosingSkipReason =
          set.state === "pending" && activeSkipSetId === set.id;
        const isChoosingUnderTargetReason =
          set.state === "pending" && activeUnderTargetSetId === set.id;

        return (
          <View key={set.id} style={styles.card}>
            <Text style={styles.setTitle}>
              Set {set.id} · Target {set.repsTarget} reps
            </Text>

            <Text style={styles.stateText}>
              Status: {set.state}
              {typeof set.repsActual === "number"
                ? ` · Actual reps: ${set.repsActual}`
                : ""}
              {set.skipReason ? ` · Reason: ${set.skipReason}` : ""}
              {set.underTargetReason
                ? ` · Missed target due to: ${set.underTargetReason}`
                : ""}
            </Text>

            {set.state === "pending" &&
              !isChoosingSkipReason &&
              !isChoosingUnderTargetReason && (
                <>
                  <Text style={styles.sectionLabel}>Tap reps completed</Text>

                  <View style={styles.optionRow}>
                    {repOptions.map((reps) => (
                      <Pressable
                        key={reps}
                        style={styles.repOption}
                        onPress={() => completeSet(set.id, reps, set.repsTarget)}
                      >
                        <Text style={styles.optionText}>{reps}</Text>
                      </Pressable>
                    ))}
                  </View>

                  <Pressable
                    style={styles.skipButton}
                    onPress={() => startSkipSet(set.id)}
                  >
                    <Text style={styles.buttonText}>Skip Set</Text>
                  </Pressable>
                </>
              )}

            {isChoosingUnderTargetReason && (
              <>
                <Text style={styles.sectionLabel}>
                  Why was target missed? ({pendingRepsSelection}/{set.repsTarget})
                </Text>

                <View style={styles.optionRow}>
                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmUnderTargetReason(set.id, "fatigue")}
                  >
                    <Text style={styles.optionText}>Fatigue</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() =>
                      confirmUnderTargetReason(set.id, "time_constraint")
                    }
                  >
                    <Text style={styles.optionText}>Time</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmUnderTargetReason(set.id, "pain")}
                  >
                    <Text style={styles.optionText}>Pain</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() =>
                      confirmUnderTargetReason(set.id, "form_breakdown")
                    }
                  >
                    <Text style={styles.optionText}>Form</Text>
                  </Pressable>
                </View>

                <Pressable
                  style={styles.cancelButton}
                  onPress={() => {
                    setActiveUnderTargetSetId(null);
                    setPendingRepsSelection(null);
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </Pressable>
              </>
            )}

            {isChoosingSkipReason && (
              <>
                <Text style={styles.sectionLabel}>Choose skip reason</Text>

                <View style={styles.optionRow}>
                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmSkipSet(set.id, "fatigue")}
                  >
                    <Text style={styles.optionText}>Fatigue</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmSkipSet(set.id, "time_constraint")}
                  >
                    <Text style={styles.optionText}>Time</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmSkipSet(set.id, "pain")}
                  >
                    <Text style={styles.optionText}>Pain</Text>
                  </Pressable>

                  <Pressable
                    style={styles.reasonOption}
                    onPress={() => confirmSkipSet(set.id, "form_breakdown")}
                  >
                    <Text style={styles.optionText}>Form</Text>
                  </Pressable>
                </View>

                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setActiveSkipSetId(null)}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </Pressable>
              </>
            )}

            {set.state !== "pending" && (
              <Pressable
                style={styles.undoButton}
                onPress={() => undoSet(set.id)}
              >
                <Text style={styles.buttonText}>Undo</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      {allDone && (
        <>
          <View style={styles.completeBanner}>
            <Text style={styles.completeBannerText}>Session complete ✔</Text>
          </View>

          <View style={styles.engineCard}>
            <Text style={styles.engineTitle}>Progression Engine</Text>
            <Text style={styles.engineRow}>
              Next action: {progression.nextAction}
            </Text>
            <Text style={styles.engineRow}>
              Performance: {progression.performanceImpact}
            </Text>
            <Text style={styles.engineRow}>
              Adherence: {progression.adherenceImpact}
            </Text>
            <Text style={styles.engineRow}>Risk: {progression.riskLevel}</Text>
            <Text style={styles.engineRow}>
              Confidence: {progression.confidence}
            </Text>
            <Text style={styles.engineSummary}>{progression.summary}</Text>

            {progression.warning ? (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>{progression.warning}</Text>
              </View>
            ) : null}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0A0B0D",
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    color: "#F6F8FA",
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 10,
  },
  subtitle: {
    color: "#A7B0BA",
    fontSize: 14,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: "#141A21",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  summaryText: {
    color: "#F6F8FA",
    fontSize: 15,
    marginBottom: 4,
  },
  topActions: {
    gap: 10,
    marginBottom: 16,
  },
  endButton: {
    backgroundColor: "#F4B94A",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: "#6C7580",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  card: {
    backgroundColor: "#141A21",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  setTitle: {
    color: "#F6F8FA",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  stateText: {
    color: "#A7B0BA",
    fontSize: 14,
    marginBottom: 12,
  },
  sectionLabel: {
    color: "#A7B0BA",
    fontSize: 13,
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  repOption: {
    backgroundColor: "#2F9BFF",
    minWidth: 48,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  reasonOption: {
    backgroundColor: "#E25858",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  skipButton: {
    backgroundColor: "#E25858",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#6C7580",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  undoButton: {
    backgroundColor: "#2BCB73",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    color: "#F6F8FA",
    fontWeight: "700",
  },
  optionText: {
    color: "#F6F8FA",
    fontWeight: "700",
  },
  completeBanner: {
    backgroundColor: "rgba(43,203,115,0.12)",
    borderColor: "rgba(43,203,115,0.35)",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 8,
    marginBottom: 12,
  },
  completeBannerText: {
    color: "#2BCB73",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  engineCard: {
    backgroundColor: "#141A21",
    borderRadius: 16,
    padding: 16,
    marginTop: 4,
  },
  engineTitle: {
    color: "#F6F8FA",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  engineRow: {
    color: "#A7B0BA",
    fontSize: 14,
    marginBottom: 6,
    textTransform: "capitalize",
  },
  engineSummary: {
    color: "#F6F8FA",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  warningBox: {
    backgroundColor: "rgba(244,185,74,0.12)",
    borderColor: "rgba(244,185,74,0.35)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  warningText: {
    color: "#F4B94A",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
});