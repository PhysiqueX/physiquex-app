import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { calculateOnboardingResult } from "../../lib/onboarding/onboardingCalculator";
import { getOnboardingDraft } from "../../lib/onboarding/onboardingStore";

const DASHBOARD_ROUTE = "/dashboard";

function MacroCard({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>
        {value}
        {suffix ?? ""}
      </Text>
    </View>
  );
}

export default function OnboardingResultsScreen() {
  const router = useRouter();
  const form = getOnboardingDraft();

  const result = useMemo(() => {
    return form ? calculateOnboardingResult(form) : null;
  }, [form]);

  if (!form || !result) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No onboarding data found</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/onboarding")}
          >
            <Text style={styles.primaryButtonText}>Start onboarding</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>Transformation blueprint ready</Text>
        <Text style={styles.title}>Your PhysiqueX setup</Text>
        <Text style={styles.subtitle}>
          This is your starting nutrition strategy based on your profile, goal,
          training level, and preferred diet style.
        </Text>

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>{result.strategyTitle}</Text>
          <Text style={styles.heroText}>{result.strategyDescription}</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Goal</Text>
            <Text style={styles.summaryValue}>
              {form.goal.replace("_", " ")}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Diet style</Text>
            <Text style={styles.summaryValue}>
              {form.dietType.replace("_", " ")}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Meals / day</Text>
            <Text style={styles.summaryValue}>{form.mealsPerDay}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Current estimated maintenance</Text>
        <View style={styles.metricGrid}>
          <MacroCard label="Calories" value={result.maintenance.calories} />
          <MacroCard label="Protein" value={result.maintenance.protein} suffix="g" />
          <MacroCard label="Carbs" value={result.maintenance.carbs} suffix="g" />
          <MacroCard label="Fats" value={result.maintenance.fats} suffix="g" />
        </View>

        <Text style={styles.sectionTitle}>PhysiqueX suggested target</Text>
        <View style={styles.metricGrid}>
          <MacroCard label="Calories" value={result.target.calories} />
          <MacroCard label="Protein" value={result.target.protein} suffix="g" />
          <MacroCard label="Carbs" value={result.target.carbs} suffix="g" />
          <MacroCard label="Fats" value={result.target.fats} suffix="g" />
        </View>

        <View style={styles.deltaCard}>
          <Text style={styles.deltaLabel}>Daily difference</Text>
          <Text style={styles.deltaValue}>-{result.deficit} kcal</Text>
          <Text style={styles.deltaText}>
            Protein is intentionally kept high at approximately{" "}
            {result.proteinPerKg.toFixed(1)}g/kg to help reduce muscle loss,
            support recovery, and keep performance higher while dieting.
          </Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>What happens next</Text>
          <Text style={styles.noteText}>
            Once you unlock the dashboard, PhysiqueX will generate your
            structured training path, daily macro targets, meal plan direction,
            and weekly coaching flow.
          </Text>
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.replace(DASHBOARD_ROUTE)}
        >
          <Text style={styles.primaryButtonText}>Unlock dashboard</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#06080C",
  },
  content: {
    padding: 20,
    paddingBottom: 34,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    color: "#F7FAFC",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 16,
  },
  eyebrow: {
    color: "#2F9BFF",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 8,
    color: "#F7FAFC",
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 38,
  },
  subtitle: {
    marginTop: 10,
    color: "#98A5B5",
    fontSize: 15,
    lineHeight: 22,
  },
  heroCard: {
    marginTop: 24,
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#0B1320",
    borderWidth: 1,
    borderColor: "#1A2A3F",
  },
  heroTitle: {
    color: "#F7FAFC",
    fontSize: 18,
    fontWeight: "800",
  },
  heroText: {
    marginTop: 10,
    color: "#A1B4C7",
    fontSize: 14,
    lineHeight: 22,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  summaryCard: {
    flex: 1,
    minHeight: 86,
    borderRadius: 20,
    padding: 14,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
  },
  summaryLabel: {
    color: "#8190A1",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  summaryValue: {
    marginTop: 10,
    color: "#F7FAFC",
    fontSize: 15,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 12,
    color: "#F7FAFC",
    fontSize: 18,
    fontWeight: "800",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricCard: {
    width: "48.5%",
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
  },
  metricLabel: {
    color: "#8190A1",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  metricValue: {
    marginTop: 12,
    color: "#F7FAFC",
    fontSize: 24,
    fontWeight: "800",
  },
  deltaCard: {
    marginTop: 20,
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#101A27",
    borderWidth: 1,
    borderColor: "#203348",
  },
  deltaLabel: {
    color: "#A5B6C8",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  deltaValue: {
    marginTop: 8,
    color: "#F7FAFC",
    fontSize: 30,
    fontWeight: "800",
  },
  deltaText: {
    marginTop: 10,
    color: "#A7B8CA",
    fontSize: 14,
    lineHeight: 22,
  },
  noteCard: {
    marginTop: 18,
    borderRadius: 22,
    padding: 18,
    backgroundColor: "#0C1118",
    borderWidth: 1,
    borderColor: "#1B2430",
  },
  noteTitle: {
    color: "#F7FAFC",
    fontSize: 15,
    fontWeight: "800",
  },
  noteText: {
    marginTop: 8,
    color: "#97A4B3",
    fontSize: 14,
    lineHeight: 21,
  },
  primaryButton: {
    marginTop: 24,
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: "#2F9BFF",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#F7FAFC",
    fontSize: 15,
    fontWeight: "800",
  },
});