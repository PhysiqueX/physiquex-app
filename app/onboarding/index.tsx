import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { setOnboardingDraft } from "../../lib/onboarding/onboardingStore";
import {
    defaultOnboardingForm,
    type DietType,
    type GoalType,
    type OnboardingForm,
    type TrainingLevel
} from "../../lib/onboarding/onboardingTypes";

type StepKey =
  | "profile"
  | "goal"
  | "training"
  | "diet"
  | "foods"
  | "lifestyle";

const steps: StepKey[] = [
  "profile",
  "goal",
  "training",
  "diet",
  "foods",
  "lifestyle",
];

const stepTitles: Record<StepKey, string> = {
  profile: "Build your profile",
  goal: "Define your target",
  training: "Set your training reality",
  diet: "Choose your nutrition style",
  foods: "Tell us what you actually eat",
  lifestyle: "Recovery and routine",
};

const stepSubtitles: Record<StepKey, string> = {
  profile: "This gives PhysiqueX the base data needed to calculate your setup.",
  goal: "We use this to set calorie targets, macro strategy, and coaching direction.",
  training:
    "This keeps the plan realistic and aligned to your recovery and schedule.",
  diet: "We’ll generate a plan that fits the way you want to eat.",
  foods:
    "Likes, dislikes, and exclusions help us build a plan you can stick to.",
  lifestyle:
    "Sleep, stress, and cooking confidence help drive better recommendations.",
};

function SegmentedPill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active && styles.pillActive]}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric";
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#627083"
        keyboardType={keyboardType ?? "default"}
        style={styles.input}
      />
    </View>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<OnboardingForm>(defaultOnboardingForm);

  const currentStep = steps[stepIndex];
  const progressLabel = useMemo(
    () => `${stepIndex + 1} / ${steps.length}`,
    [stepIndex],
  );

  function update<K extends keyof OnboardingForm>(
    key: K,
    value: OnboardingForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function next() {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
      return;
    }

    setOnboardingDraft(form);
    router.push("/onboarding/results");
  }

  function back() {
    if (stepIndex === 0) return;
    setStepIndex((prev) => prev - 1);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.screen}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>PhysiqueX</Text>
            <Text style={styles.progress}>{progressLabel}</Text>
          </View>
          <View style={styles.progressRow}>
            {steps.map((step, idx) => (
              <View
                key={step}
                style={[
                  styles.progressDot,
                  idx <= stepIndex && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{stepTitles[currentStep]}</Text>
          <Text style={styles.subtitle}>{stepSubtitles[currentStep]}</Text>

          {currentStep === "profile" && (
            <>
              <View style={styles.row}>
                <SegmentedPill
                  label="Male"
                  active={form.sex === "male"}
                  onPress={() => update("sex", "male")}
                />
                <SegmentedPill
                  label="Female"
                  active={form.sex === "female"}
                  onPress={() => update("sex", "female")}
                />
              </View>

              <View style={styles.toggleCard}>
                <View>
                  <Text style={styles.toggleTitle}>Unit system</Text>
                  <Text style={styles.toggleSub}>
                    PhysiqueX stores your setup in metric for macro accuracy.
                  </Text>
                </View>
                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Metric</Text>
                  <Switch
                    value={form.unitSystem === "imperial"}
                    onValueChange={(value) =>
                      update("unitSystem", value ? "imperial" : "metric")
                    }
                  />
                  <Text style={styles.toggleLabel}>Imperial</Text>
                </View>
              </View>

              <Field
                label="Age"
                value={form.age}
                onChangeText={(value) => update("age", value)}
                placeholder="30"
                keyboardType="numeric"
              />
              <Field
                label="Height (cm)"
                value={form.heightCm}
                onChangeText={(value) => update("heightCm", value)}
                placeholder="180"
                keyboardType="numeric"
              />
              <Field
                label="Weight (kg)"
                value={form.weightKg}
                onChangeText={(value) => update("weightKg", value)}
                placeholder="92"
                keyboardType="numeric"
              />
            </>
          )}

          {currentStep === "goal" && (
            <>
              <Text style={styles.sectionLabel}>Primary goal</Text>
              <View style={styles.wrapRow}>
                {[
                  ["fat_loss", "Fat loss"],
                  ["body_recomp", "Body recomp"],
                  ["muscle_gain", "Muscle gain"],
                  ["performance", "Performance"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.goal === value}
                    onPress={() => update("goal", value as GoalType)}
                  />
                ))}
              </View>

              <Text style={styles.sectionLabel}>Fat loss pace</Text>
              <View style={styles.cardStack}>
                <Pressable
                  style={[
                    styles.optionCard,
                    form.aggression === "aggressive" && styles.optionCardActive,
                  ]}
                  onPress={() => update("aggression", "aggressive")}
                >
                  <Text style={styles.optionTitle}>Aggressive</Text>
                  <Text style={styles.optionText}>
                    ~1kg per week • around 1100 calories below estimated need
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.optionCard,
                    form.aggression === "balanced" && styles.optionCardActive,
                  ]}
                  onPress={() => update("aggression", "balanced")}
                >
                  <Text style={styles.optionTitle}>Balanced</Text>
                  <Text style={styles.optionText}>
                    ~0.5kg per week • around 550 calories below estimated need
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.optionCard,
                    form.aggression === "recomp" && styles.optionCardActive,
                  ]}
                  onPress={() => update("aggression", "recomp")}
                >
                  <Text style={styles.optionTitle}>Recomp / Conservative</Text>
                  <Text style={styles.optionText}>
                    ~0.25kg per week • around 275 calories below estimated need
                  </Text>
                </Pressable>
              </View>
            </>
          )}

          {currentStep === "training" && (
            <>
              <Text style={styles.sectionLabel}>Training level</Text>
              <View style={styles.row}>
                {[
                  ["foundation", "Foundation"],
                  ["intermediate", "Intermediate"],
                  ["advanced", "Advanced"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.trainingLevel === value}
                    onPress={() =>
                      update("trainingLevel", value as TrainingLevel)
                    }
                  />
                ))}
              </View>

              <Text style={styles.sectionLabel}>Activity level</Text>
              <View style={styles.wrapRow}>
                {[
                  ["low", "Low"],
                  ["moderate", "Moderate"],
                  ["high", "High"],
                  ["very_high", "Very high"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.activityLevel === value}
                    onPress={() =>
                      update(
                        "activityLevel",
                        value as OnboardingForm["activityLevel"],
                      )
                    }
                  />
                ))}
              </View>

              <Field
                label="Training days per week"
                value={form.trainingDaysPerWeek}
                onChangeText={(value) => update("trainingDaysPerWeek", value)}
                placeholder="3"
                keyboardType="numeric"
              />

              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Foundation phase rule</Text>
                <Text style={styles.infoText}>
                  Foundation users must choose a starting weight that allows 4–6
                  reps in reserve and complete warm-up sets before working sets.
                </Text>
              </View>
            </>
          )}

          {currentStep === "diet" && (
            <>
              <Text style={styles.sectionLabel}>Diet style</Text>
              <View style={styles.wrapRow}>
                {[
                  ["balanced", "Balanced"],
                  ["high_protein", "High protein"],
                  ["low_carb", "Low carb"],
                  ["carnivore", "Carnivore"],
                  ["whole_foods", "Whole foods"],
                  ["custom", "Custom"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.dietType === value}
                    onPress={() => update("dietType", value as DietType)}
                  />
                ))}
              </View>

              <Field
                label="Meals per day"
                value={form.mealsPerDay}
                onChangeText={(value) => update("mealsPerDay", value)}
                placeholder="3"
                keyboardType="numeric"
              />

              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>High protein is enforced</Text>
                <Text style={styles.infoText}>
                  PhysiqueX keeps protein high during fat loss to reduce muscle
                  loss, improve recovery, and support training performance.
                </Text>
              </View>
            </>
          )}

          {currentStep === "foods" && (
            <>
              <Field
                label="Foods you like"
                value={form.likedFoods}
                onChangeText={(value) => update("likedFoods", value)}
                placeholder="Steak, eggs, chicken, greek yoghurt..."
              />
              <Field
                label="Foods you dislike"
                value={form.dislikedFoods}
                onChangeText={(value) => update("dislikedFoods", value)}
                placeholder="Mushrooms, tuna, oats..."
              />
              <Field
                label="Foods to exclude"
                value={form.excludedFoods}
                onChangeText={(value) => update("excludedFoods", value)}
                placeholder="Allergies, intolerances, hard exclusions..."
              />

              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Nutrition personalization</Text>
                <Text style={styles.infoText}>
                  Your meal plan, recipe selection, and future meal swaps will
                  use these preferences to keep adherence high.
                </Text>
              </View>
            </>
          )}

          {currentStep === "lifestyle" && (
            <>
              <Field
                label="Average sleep hours"
                value={form.sleepHours}
                onChangeText={(value) => update("sleepHours", value)}
                placeholder="7"
                keyboardType="numeric"
              />

              <Text style={styles.sectionLabel}>Stress level</Text>
              <View style={styles.row}>
                {[
                  ["low", "Low"],
                  ["moderate", "Moderate"],
                  ["high", "High"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.stressLevel === value}
                    onPress={() =>
                      update("stressLevel", value as OnboardingForm["stressLevel"])
                    }
                  />
                ))}
              </View>

              <Text style={styles.sectionLabel}>Cooking skill</Text>
              <View style={styles.row}>
                {[
                  ["basic", "Basic"],
                  ["comfortable", "Comfortable"],
                  ["advanced", "Advanced"],
                ].map(([value, label]) => (
                  <SegmentedPill
                    key={value}
                    label={label}
                    active={form.cookingSkill === value}
                    onPress={() =>
                      update(
                        "cookingSkill",
                        value as OnboardingForm["cookingSkill"],
                      )
                    }
                  />
                ))}
              </View>
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={back}
            style={[styles.secondaryButton, stepIndex === 0 && styles.disabled]}
            disabled={stepIndex === 0}
          >
            <Text style={styles.secondaryButtonText}>Back</Text>
          </Pressable>

          <Pressable onPress={next} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>
              {stepIndex === steps.length - 1 ? "View results" : "Continue"}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#06080C",
  },
  screen: {
    flex: 1,
    backgroundColor: "#06080C",
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 20,
    gap: 16,
  },
  brand: {
    color: "#F7FAFC",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  progress: {
    marginTop: 4,
    color: "#7B8898",
    fontSize: 12,
    fontWeight: "600",
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
  },
  progressDot: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#1B222C",
  },
  progressDotActive: {
    backgroundColor: "#2F9BFF",
  },
  scrollContent: {
    paddingBottom: 24,
  },
  title: {
    color: "#F7FAFC",
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 10,
    color: "#97A4B3",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 26,
  },
  sectionLabel: {
    color: "#C9D2DD",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
    marginTop: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  wrapRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  pill: {
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
    justifyContent: "center",
  },
  pillActive: {
    backgroundColor: "#13253A",
    borderColor: "#2F9BFF",
  },
  pillText: {
    color: "#A8B2BD",
    fontSize: 14,
    fontWeight: "700",
  },
  pillTextActive: {
    color: "#F7FAFC",
  },
  fieldWrap: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: "#C9D2DD",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
    paddingHorizontal: 16,
    color: "#F7FAFC",
    fontSize: 15,
    fontWeight: "600",
  },
  toggleCard: {
    borderRadius: 22,
    backgroundColor: "#0C1118",
    borderWidth: 1,
    borderColor: "#1B2430",
    padding: 18,
    marginBottom: 18,
    gap: 16,
  },
  toggleTitle: {
    color: "#F7FAFC",
    fontSize: 16,
    fontWeight: "700",
  },
  toggleSub: {
    marginTop: 6,
    color: "#8D9AA9",
    fontSize: 13,
    lineHeight: 19,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  toggleLabel: {
    color: "#C9D2DD",
    fontSize: 13,
    fontWeight: "700",
  },
  cardStack: {
    gap: 12,
  },
  optionCard: {
    borderRadius: 22,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
    padding: 18,
  },
  optionCardActive: {
    borderColor: "#2F9BFF",
    backgroundColor: "#13253A",
  },
  optionTitle: {
    color: "#F7FAFC",
    fontSize: 16,
    fontWeight: "800",
  },
  optionText: {
    marginTop: 6,
    color: "#97A4B3",
    fontSize: 14,
    lineHeight: 20,
  },
  infoCard: {
    marginTop: 18,
    borderRadius: 22,
    backgroundColor: "#0B1320",
    borderWidth: 1,
    borderColor: "#1A2A3F",
    padding: 18,
  },
  infoTitle: {
    color: "#F7FAFC",
    fontSize: 15,
    fontWeight: "800",
  },
  infoText: {
    marginTop: 8,
    color: "#9DB0C3",
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 18,
    paddingTop: 8,
  },
  primaryButton: {
    flex: 1,
    minHeight: 56,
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
  secondaryButton: {
    width: 110,
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: "#0F151D",
    borderWidth: 1,
    borderColor: "#1B2430",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#C9D2DD",
    fontSize: 15,
    fontWeight: "800",
  },
  disabled: {
    opacity: 0.35,
  },
});