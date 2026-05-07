"use client";

import { QuestionInput } from "../fields/QuestionInput";
import { CategorySelector } from "../fields/CategorySelector";
import { OutcomeBuilder } from "../fields/OutcomeBuilder";
import { ResolutionSourceInput } from "../fields/ResolutionSourceInput";
import { ResolutionConditionEditor } from "../fields/ResolutionConditionEditor";
import { DateTimePicker } from "../fields/DateTimePicker";
import { LiquidityInput } from "../fields/LiquidityInput";
import { CreatorFeeSlider } from "../fields/CreatorFeeSlider";
import type { LintResult, MarketDraftForm } from "../../types/market";

export function Stage1Form({
  draft,
  lints,
  onDraftChange,
  onSave,
  onLoadById,
}: {
  draft: MarketDraftForm;
  lints: LintResult[];
  onDraftChange: (patch: Partial<MarketDraftForm>) => void;
  onSave: () => void;
  onLoadById: () => void;
}) {
  return (
    <section className="panel factoryFormPanel">
      <h2 className="sectionTitle">Stage 1 — UGC Draft</h2>
      <QuestionInput value={draft.questionText} onChange={(v) => onDraftChange({ questionText: v })} lints={lints} />
      <CategorySelector
        domain={draft.categoryDomain}
        subcategory={draft.categorySubcategory}
        onChange={(domain, subcategory) => onDraftChange({ categoryDomain: domain, categorySubcategory: subcategory, categoryId: Math.max(1, domain.length + subcategory.length) })}
      />
      <OutcomeBuilder
        outcomeType={draft.outcomeType}
        outcomes={draft.outcomes}
        scalarMin={draft.scalarRange?.min}
        scalarMax={draft.scalarRange?.max}
        scalarUnit={draft.scalarRange?.unit}
        onChangeType={(v) => onDraftChange({ outcomeType: v })}
        onChangeOutcomes={(v) => onDraftChange({ outcomes: v })}
        onChangeScalar={(min, max, unit) => onDraftChange({ scalarRange: { min, max, unit } })}
      />
      <ResolutionSourceInput
        sourceType={draft.resolutionSourceType}
        url={draft.resolutionSourceUrl}
        secondaryUrl={draft.secondarySourceUrl}
        onChange={(type, url, secondaryUrl) => onDraftChange({ resolutionSourceType: type, resolutionSourceUrl: url, secondarySourceUrl: secondaryUrl })}
      />
      <ResolutionConditionEditor
        value={draft.resolutionCondition}
        outcomes={draft.outcomes}
        sourceDomain={draft.resolutionSourceUrl}
        endDateText={new Date(draft.closesAtUnix * 1000 || Date.now()).toLocaleString()}
        edgeCases={draft.edgeCases}
        onChange={(value, edgeCases) => onDraftChange({ resolutionCondition: value, edgeCases })}
      />
      <DateTimePicker
        closesAtIso={draft.closesAtUnix ? new Date(draft.closesAtUnix * 1000).toISOString().slice(0, 16) : ""}
        resolveDeadlineIso={draft.resolveDeadlineUnix ? new Date(draft.resolveDeadlineUnix * 1000).toISOString().slice(0, 16) : ""}
        onChange={(closesAtIso, resolveDeadlineIso) =>
          onDraftChange({
            closesAtUnix: closesAtIso ? Math.floor(new Date(closesAtIso).getTime() / 1000) : 0,
            resolveDeadlineUnix: resolveDeadlineIso ? Math.floor(new Date(resolveDeadlineIso).getTime() / 1000) : 0,
          })
        }
      />
      <LiquidityInput
        seedAmount={draft.seedAmount}
        seedAllocationBps={draft.seedAllocationBps}
        outcomes={draft.outcomes.length ? draft.outcomes : ["Yes", "No"]}
        onChange={(seedAmount, allocation) => onDraftChange({ seedAmount, seedAllocationBps: allocation })}
      />
      <CreatorFeeSlider creatorFeeBps={draft.creatorFeeBps} maxBps={150} onChange={(creatorFeeBps) => onDraftChange({ creatorFeeBps })} />
      <div className="panel">
        <p className="status">Draft ID: {draft.draftId ? draft.draftId.slice(0, 8) : "—"}</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={onSave}>Save draft</button>
          <button type="button" onClick={onLoadById}>I already have a draft ID</button>
        </div>
      </div>
    </section>
  );
}
