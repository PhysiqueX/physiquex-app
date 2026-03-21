import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>PHYSIQUEX</Text>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>
        Premium training dashboard built for progression, nutrition, and performance.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Current Focus</Text>
        <Text style={styles.cardValue}>Fat Loss Foundation</Text>
        <Text style={styles.cardSub}>Week 1 • Day 1 ready</Text>
      </View>

      <Pressable style={styles.button} onPress={() => router.push("/training")}>
        <Text style={styles.buttonText}>Go to Training</Text>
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
  eyebrow: {
    color: "#2F9BFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    color: "#F6F8FA",
    fontSize: 36,
    fontWeight: "800",
    marginBottom: 10,
  },
  subtitle: {
    color: "#A7B0BA",
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 28,
  },
  card: {
    backgroundColor: "#141A21",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  cardLabel: {
    color: "#A7B0BA",
    fontSize: 13,
    marginBottom: 6,
  },
  cardValue: {
    color: "#F6F8FA",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardSub: {
    color: "#6C7580",
    fontSize: 14,
  },
  button: {
    backgroundColor: "#2F9BFF",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "#F6F8FA",
    fontSize: 16,
    fontWeight: "700",
  },
});