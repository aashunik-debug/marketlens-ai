import { describe, expect, it } from 'vitest';
import { DEMO_PRESETS } from '../data/presets';
import {
  buildInitialCampaignPlan,
  buildInitialGrowthDiagnostics,
} from '../services/geminiService';
import {
  buildSampleCampaignRows,
  computeAnalyticsSummary,
  computeHookComparison,
} from './analytics';
import {
  buildPresetWorkspaceState,
  createAnalyticsToUgcHandoff,
  createPlannerToUgcHandoff,
  isHandoffFresh,
  resolveActiveUgcTopic,
  safeParseStorageJson,
} from './workflow';

describe('workflow.ts Brand DNA sync, cross-tab handoffs & safe storage recovery', () => {
  it('syncs Brand DNA and Business Profile cleanly from a Demo Business preset without shared mutation', () => {
    const preset = DEMO_PRESETS[1];
    const snapshot = buildPresetWorkspaceState(preset);

    expect(snapshot.activePresetId).toBe(preset.id);
    expect(snapshot.businessProfile.businessName).toBe(preset.profile.businessName);
    expect(snapshot.brandDNA.colorPalette).toHaveLength(3);
    expect(snapshot.ugcHandoff).toBeNull();

    // Mutating returned snapshot must not mutate DEMO_PRESETS source
    snapshot.businessProfile.businessName = 'Modified Name';
    expect(preset.profile.businessName).not.toBe('Modified Name');
  });

  it('builds a Campaign Planner -> UGC Reel Studio handoff with exact topic, angle, sourceLabel, and triggerId', () => {
    const preset = DEMO_PRESETS[0];
    const plan = buildInitialCampaignPlan(
      preset.profile,
      preset.initialBrandDNA,
      'Weekend Footfall',
      7,
      'en'
    );
    const reelDay = plan.days.find((d) => d.channel === 'Instagram Reel');
    expect(reelDay).toBeDefined();

    const handoff = createPlannerToUgcHandoff(reelDay!, 1700000100);
    expect(handoff.topic).toContain(reelDay!.contentTheme);
    expect(handoff.angle).toBe(reelDay!.reelAngle);
    expect(handoff.sourceLabel).toBe(`Campaign Planner • Day ${reelDay!.dayNumber}`);
    expect(handoff.triggerId).toBe(1700000100);
  });

  it('builds a Campaign Analytics AI Coach -> UGC Reel Studio weak-hook handoff payload', () => {
    const preset = DEMO_PRESETS[2];
    const rows = buildSampleCampaignRows(preset.profile);
    const diagnostics = buildInitialGrowthDiagnostics(
      preset.profile,
      preset.initialBrandDNA,
      computeAnalyticsSummary(rows),
      computeHookComparison(rows),
      'en'
    );

    const handoff = createAnalyticsToUgcHandoff(diagnostics, 1700000200);
    expect(handoff.topic).toBe(diagnostics.weakHookBrief.trim());
    expect(handoff.angle).toBe(diagnostics.weakHookAngle.trim());
    expect(handoff.sourceLabel).toBe('Campaign Analytics • AI Coach');
    expect(handoff.triggerId).toBe(1700000200);
  });

  it('tracks handoff freshness via triggerId so repeated cross-tab clicks propagate cleanly', () => {
    const first = {
      topic: 'Day 1 Curiosity Reel',
      sourceLabel: 'Campaign Planner • Day 1',
      triggerId: 1000,
    };
    const second = {
      topic: 'Day 4 Pain-Point Reel',
      sourceLabel: 'Campaign Planner • Day 4',
      triggerId: 2000,
    };

    expect(isHandoffFresh(first, null)).toBe(true);
    expect(isHandoffFresh(first, 1000)).toBe(false);
    expect(isHandoffFresh(second, 1000)).toBe(true);
    expect(isHandoffFresh(null, 1000)).toBe(false);
  });

  it('prioritizes explicit cross-tab handoff topic over Brand DNA and profile defaults', () => {
    const preset = DEMO_PRESETS[0];
    const handoff = {
      topic: 'Fix Hook B: Rapid 0-3s Pour Shot',
      sourceLabel: 'Campaign Analytics • AI Coach',
      triggerId: 5000,
    };

    expect(resolveActiveUgcTopic(handoff, preset.profile, preset.initialBrandDNA)).toBe(
      'Fix Hook B: Rapid 0-3s Pour Shot'
    );
    expect(resolveActiveUgcTopic(null, preset.profile, preset.initialBrandDNA)).toBe(
      preset.profile.keyOffer
    );
  });

  it('recovers safely to fallback on corrupted JSON, null, or failed runtime shape checks', () => {
    const fallback = { businessName: 'Fallback Cafe', monthlyBudget: 8000 };

    expect(safeParseStorageJson('{corrupted json', fallback)).toEqual(fallback);
    expect(safeParseStorageJson(null, fallback)).toEqual(fallback);
    expect(safeParseStorageJson('', fallback)).toEqual(fallback);

    const valid = safeParseStorageJson(
      JSON.stringify({ businessName: 'Katha Coffee', monthlyBudget: 12000 }),
      fallback
    );
    expect(valid.businessName).toBe('Katha Coffee');

    const isProfileShape = (v: unknown): v is typeof fallback =>
      typeof v === 'object' &&
      v !== null &&
      typeof (v as { businessName?: unknown }).businessName === 'string';

    expect(safeParseStorageJson('{"wrong":true}', fallback, isProfileShape)).toEqual(fallback);
  });
});
