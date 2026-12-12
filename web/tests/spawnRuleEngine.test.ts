import { describe, it, expect, beforeEach } from 'vitest';
import { SpawnRuleEngine } from '../src/core/logic/spawnRuleEngine';
import { WorldContext } from '../src/core/models/worldContext';
import { Season, SpawnPattern, TimeOfDay, Weather } from '../src/core/models/enums';

const ctx = (timeOfDay: TimeOfDay, weather: Weather, season: Season) =>
  new WorldContext({ timeOfDay, weather, season });

describe('SpawnRuleEngineTests', () => {
  let engine: SpawnRuleEngine;
  beforeEach(() => {
    engine = new SpawnRuleEngine();
  });

  describe('Weather-Based Rules', () => {
    it('PostRain_TriggersSwarmBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Swarm);
      expect(m.spawnRateMultiplier).toBe(2.0);
      expect(m.groupSize).toBe(5);
    });

    it('HeavyRain_TriggersHiddenBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Afternoon, Weather.HeavyRain, Season.Summer));
      expect(m.pattern).toBe(SpawnPattern.Hidden);
      expect(m.spawnRateMultiplier).toBe(0.2);
      expect(m.groupSize).toBe(1);
    });

    it('LightRain_ReducesSpawnRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.LightRain, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(0.5);
      expect(m.groupSize).toBe(1);
    });

    it('Fog_SignificantlyReducesSpawnRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Dawn, Weather.Fog, Season.Fall));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(0.4);
      expect(m.groupSize).toBe(1);
    });

    it('Snow_ReducesSpawnRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Midday, Weather.Snow, Season.Winter));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(0.6);
      expect(m.groupSize).toBe(1);
    });

    it('Windy_ReducesSpawnRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Afternoon, Weather.Windy, Season.Fall));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(0.7);
      expect(m.groupSize).toBe(1);
    });
  });

  describe('Time of Day Rules', () => {
    it('Dawn_TriggersFlocksWithIncreasedRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Dawn, Weather.Clear, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Flock);
      expect(m.spawnRateMultiplier).toBe(1.5);
      expect(m.groupSize).toBe(3);
    });

    it('Morning_TriggersFlocksWithIncreasedRate', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.Clear, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Flock);
      expect(m.spawnRateMultiplier).toBe(1.5);
      expect(m.groupSize).toBe(3);
    });

    it('Midday_ReducesSpawnFrequency', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Midday, Weather.Clear, Season.Summer));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(0.5);
      expect(m.groupSize).toBe(1);
    });

    it('Dusk_TriggersSmallFlocksWithModerateIncrease', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Dusk, Weather.Clear, Season.Fall));
      expect(m.pattern).toBe(SpawnPattern.Flock);
      expect(m.spawnRateMultiplier).toBe(1.3);
      expect(m.groupSize).toBe(2);
    });

    it('Night_TriggersHiddenBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Night, Weather.Clear, Season.Summer));
      expect(m.pattern).toBe(SpawnPattern.Hidden);
      expect(m.spawnRateMultiplier).toBe(0.3);
      expect(m.groupSize).toBe(1);
    });
  });

  describe('Weather Priority Over Time', () => {
    it('PostRain_OverridesMorningFlockBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Swarm);
      expect(m.spawnRateMultiplier).toBe(2.0);
      expect(m.groupSize).toBe(5);
    });

    it('HeavyRain_OverridesDawnFlockBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Dawn, Weather.HeavyRain, Season.Fall));
      expect(m.pattern).toBe(SpawnPattern.Hidden);
      expect(m.spawnRateMultiplier).toBe(0.2);
    });
  });

  describe('Default and Edge Cases', () => {
    it('ClearAfternoon_ReturnsNormalBehavior', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Afternoon, Weather.Clear, Season.Summer));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBe(1.0);
      expect(m.groupSize).toBe(1);
    });

    it('PartlyCloudyMorning_TriggersFlocksAsNormal', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PartlyCloudy, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Flock);
      expect(m.spawnRateMultiplier).toBe(1.5);
      expect(m.groupSize).toBe(3);
    });

    it('NullContext_Throws', () => {
      expect(() => engine.evaluateSpawnRules(null as unknown as WorldContext)).toThrow();
    });

    it('AllSeasons_ProducesValidModifiers', () => {
      for (const season of Object.values(Season)) {
        const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.Clear, season));
        expect(m).not.toBeNull();
        expect(m.spawnRateMultiplier).toBeGreaterThan(0);
        expect(m.groupSize).toBeGreaterThan(0);
      }
    });
  });

  describe('Realistic Scenarios', () => {
    it('PostRainSpringMorning_OptimalBirdingConditions', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring));
      expect(m.pattern).toBe(SpawnPattern.Swarm);
      expect(m.spawnRateMultiplier).toBeGreaterThan(1.5);
      expect(m.groupSize).toBeGreaterThanOrEqual(5);
    });

    it('FoggySummerMidday_WorstBirdingConditions', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Midday, Weather.Fog, Season.Summer));
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.spawnRateMultiplier).toBeLessThan(0.5);
    });

    it('WinterNightClear_NocturnalBirdsOnly', () => {
      const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Night, Weather.Clear, Season.Winter));
      expect(m.pattern).toBe(SpawnPattern.Hidden);
      expect(m.spawnRateMultiplier).toBeLessThanOrEqual(0.3);
    });
  });
});
