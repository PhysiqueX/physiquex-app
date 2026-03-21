import { StyleSheet, Text, View } from "react-native";

export default function NutritionScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nutrition</Text>
      <Text style={styles.subtitle}>
        Meal plans, macros, recipes, and shopping lists go here.
      </Text>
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
  subtitle: {
    color: "#A7B0BA",
    fontSize: 16,
    lineHeight: 24,
  },
});