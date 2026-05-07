"use client";

import type { FieldStageStatus } from "../types/market";

export function WizardShell({
  stage,
  stageStatus,
  onSelectStage,
  children,
  whereYouAre,
}: {
  stage: number;
  stageStatus: FieldStageStatus[];
  onSelectStage: (n: number) => void;
  children: React.ReactNode;
  whereYouAre: React.ReactNode;
}) {
  const labels = ["Market Form", "Wallet + Sign", "Curator + Submit", "Assembly Review", "Live Market"];
  return (
    <section className="workspaceShell">
      <aside className="workspaceSidebar panel">
        <h2 className="sectionTitle">Stages</h2>
        <div className="sidebarStack">
          {labels.map((label, i) => (
            <button
              key={label}
              type="button"
              className={stage === i + 1 ? "tab tabActive" : "tab"}
              onClick={() => onSelectStage(i + 1)}
              title={stageStatus[i]}
            >
              {(i + 1).toString().padStart(2, "0")} · {label} · {stageStatus[i]}
            </button>
          ))}
        </div>
      </aside>
      <div className="workspaceCenter">{children}</div>
      <aside className="workspaceRail panel">
        <h2 className="sectionTitle">Where you are</h2>
        {whereYouAre}
      </aside>
    </section>
  );
}
