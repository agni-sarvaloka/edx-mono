"use client";

import { useCallback, useMemo, useState } from "react";
import type { MarketDraftForm } from "../types/market";
import { computeDraftId } from "../utils/hashDraft";
import { fetchDraftJsonFromIpfs, pinDraftJsonToIpfs } from "../utils/ipfs";

const KEY_PREFIX = "factory_draft_";
const INDEX_KEY = "factory_draft_index";

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function readDraftIndex(): Record<string, { ipfsCid?: string; updatedAt: number }> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(INDEX_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeDraftIndex(v: Record<string, { ipfsCid?: string; updatedAt: number }>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(INDEX_KEY, JSON.stringify(v));
}

export function useDraftPersistence(initialDraftId?: string) {
  const [draftId, setDraftId] = useState(initialDraftId || "");
  const [lastSavedAt, setLastSavedAt] = useState<number>(0);

  const key = useMemo(() => `${KEY_PREFIX}${draftId}`, [draftId]);

  const saveLocal = useCallback(
    async (draft: MarketDraftForm) => {
      if (typeof window === "undefined" || !draftId) return;
      localStorage.setItem(key, JSON.stringify(draft));
      const index = readDraftIndex();
      index[draftId] = { ...(index[draftId] || {}), updatedAt: Date.now() };
      writeDraftIndex(index);
      setLastSavedAt(Date.now());
    },
    [draftId, key],
  );

  const pinSignedDraft = useCallback(
    async (draft: MarketDraftForm) => {
      const cid = await pinDraftJsonToIpfs(draft);
      if (draftId) {
        const index = readDraftIndex();
        index[draftId] = { ...(index[draftId] || {}), ipfsCid: cid, updatedAt: Date.now() };
        writeDraftIndex(index);
      }
      return cid;
    },
    [draftId],
  );

  const createDraftIdIfNeeded = useCallback(
    (question: string, authorAddress: string) => {
      if (draftId) return draftId;
      const next = computeDraftId(question || "draft", authorAddress || "anon", Date.now());
      setDraftId(next);
      return next;
    },
    [draftId],
  );

  const load = useCallback(
    async (candidateId: string) => {
      if (typeof window === "undefined" || !candidateId) return { draft: null, resumeStage: 1 as const };
      const raw = localStorage.getItem(`${KEY_PREFIX}${candidateId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as MarketDraftForm;
        const expired = parsed.resolveDeadlineUnix > 0 && nowSec() > parsed.resolveDeadlineUnix + 30 * 24 * 60 * 60;
        if (!expired) return { draft: parsed, resumeStage: computeResumeStage(parsed) };
      }
      const index = readDraftIndex();
      const cid = index[candidateId]?.ipfsCid;
      if (cid) {
        const fromIpfs = await fetchDraftJsonFromIpfs<MarketDraftForm>(cid);
        if (fromIpfs) return { draft: fromIpfs, resumeStage: computeResumeStage(fromIpfs) };
      }
      return { draft: null, resumeStage: 1 as const };
    },
    [],
  );

  return { draftId, setDraftId, createDraftIdIfNeeded, saveLocal, load, pinSignedDraft, lastSavedAt };
}

function computeResumeStage(d: MarketDraftForm): 1 | 2 | 3 | 4 | 5 {
  if (!d.questionText || !d.categorySubcategory || !d.resolutionCondition || !d.closesAtUnix || !d.resolveDeadlineUnix) return 1;
  if (!d.authorSig) return 2;
  if (!d.submittedTxHash) return 3;
  if (!d.curatorAddress || !d.ipfsCid) return 4;
  return 5;
}
