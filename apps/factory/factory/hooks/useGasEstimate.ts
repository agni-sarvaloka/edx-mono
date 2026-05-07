"use client";

import { useMemo } from "react";

export function useGasEstimate(balanceEth = 0, speed: "slow" | "standard" | "fast" = "standard") {
  const estimate = useMemo(() => {
    const base = speed === "fast" ? 0.0042 : speed === "slow" ? 0.002 : 0.0031;
    const submission = base;
    const curatorBond = 0.015;
    const oracle = 0.0015;
    const total = submission + curatorBond + oracle;
    return {
      submission,
      curatorBond,
      oracle,
      total,
      eta: speed === "fast" ? "~20s" : speed === "slow" ? "~2m" : "~45s",
      insufficient: balanceEth > 0 && balanceEth < total,
    };
  }, [balanceEth, speed]);

  return estimate;
}
