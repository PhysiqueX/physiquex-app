import type { OnboardingForm } from "./onboardingTypes";

let onboardingDraft: OnboardingForm | null = null;

export function setOnboardingDraft(data: OnboardingForm) {
  onboardingDraft = data;
}

export function getOnboardingDraft(): OnboardingForm | null {
  return onboardingDraft;
}

export function clearOnboardingDraft() {
  onboardingDraft = null;
}