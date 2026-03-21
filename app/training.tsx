import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    getCompletedSessions,
    getNextAvailableDay,
    isWeekComplete,
    Microcycle,
} from "../lib/trainingSystem";

export default function TrainingScreen() {
  const microcycle: Microcycle = {
    days: [
      { id: 1, state: "completed" },
      { id: 2, state: "completed" },
      { id: 3, state: "not_started" },
    ],
  };

  const completed = getCompletedSessions(microcycle);
  const nextDay = getNextAvailableDay(microcycle);
  const total = 3;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mission Control</Text>

      <Text style={styles.context}>
  {isWeekComplete(microcycle)
    ? "Week complete. Ready for review."
    : `You're on track. ${
        total - completed === 1
          ? "1 session left"
          : `${total - completed} sessions left`
      }`}
</Text>

      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressFill,
            { width: `${(completed / total) * 100}%` },
          ]}
        />
      </View>

      <Text style={styles.progressText}>
        {completed} / {total} sessions completed
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Current Phase</Text>
        <Text style={styles.value}>Fat Loss Foundation</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Microcycle Week</Text>
        <Text style={styles.value}>Week 1</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Current Day</Text>
        <Text style={styles.value}>Day {nextDay?.id ?? "Complete"}</Text>
      </View>

      <Pressable style={styles.button} onPress={() => router.push("/session")}>
        <Text style={styles.buttonText}>Continue Workout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0B0D",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    color: "#F6F8FA",
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 10,
  },
  context: {
    color: "#A7B0BA",
    fontSize: 14,
    marginBottom: 20,
  },
  progressContainer: {
    height: 8,
    backgroundColor: "#18202A",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2F9BFF",
  },
  progressText: {
    color: "#6C7580",
    fontSize: 13,
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#141A21",
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
  label: {
    color: "#A7B0BA",
    fontSize: 13,
    marginBottom: 6,
  },
  value: {
    color: "#F6F8FA",
    fontSize: 22,
    fontWeight: "700",
  },
  button: {
    backgroundColor: "#2F9BFF",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#F6F8FA",
    fontSize: 16,
    fontWeight: "700",
  },
});