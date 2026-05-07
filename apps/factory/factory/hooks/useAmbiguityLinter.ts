"use client";

import { useMemo } from "react";
import { lintQuestion } from "../utils/lintQuestion";

export function useAmbiguityLinter(question: string, condition: string, outcomes: string[], resolutionSource: string) {
  return useMemo(() => lintQuestion(question, condition, outcomes, resolutionSource), [question, condition, outcomes, resolutionSource]);
}
