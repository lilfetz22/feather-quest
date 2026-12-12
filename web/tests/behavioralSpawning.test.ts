import { describe, it, expect, beforeEach } from 'vitest';
import { SpawnRuleEngine } from '../src/core/logic/spawnRuleEngine';
import { WorldContext } from '../src/core/models/worldContext';
import { Season, SpawnPattern, TimeOfDay, Weather } from '../src/core/models/enums';

const ctx = (timeOfDay: TimeOfDay, weather: Weather, season: Season) =>
  new WorldContext({ timeOfDay, weather, season });

describe('BehavioralSpawningDemoTests', () => {
  let engine: SpawnRuleEngine;
  beforeEach(() => {
    engine = new SpawnRuleEngine();
  });

  it('AcceptanceCriteria_PostRainTriggersSwarmWithIncreasedRate', () => {
    const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring));
    expect(m.pattern, 'PostRain should trigger Swarm behavior').toBe(SpawnPattern.Swarm);
    expect(m.spawnRateMultiplier, 'PostRain should increase spawn rate').toBeGreaterThan(1.0);
    expect(m.groupSize, 'Swarm should spawn 5+ birds').toBeGreaterThanOrEqual(5);
  });

  it('AcceptanceCriteria_MiddayReducesSpawnFrequency', () => {
    const m = engine.evaluateSpawnRules(ctx(TimeOfDay.Midday, Weather.Clear, Season.Summer));
    expect(m.spawnRateMultiplier, 'Midday should reduce spawn rate').toBeLessThan(1.0);
    expect(m.spawnRateMultiplier, 'Midday should cut spawn rate in half').toBe(0.5);
  });

  it('AcceptanceCriteria_BirdSpawnerRespectsRules', () => {
    const baseInterval = 5.0;
    const scenarios = [
      { name: 'Morning (Optimal)', context: ctx(TimeOfDay.Morning, Weather.Clear, Season.Spring) },
      { name: 'Midday (Reduced)', context: ctx(TimeOfDay.Midday, Weather.Clear, Season.Summer) },
      { name: 'PostRain (Swarm)', context: ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring) },
      { name: 'HeavyRain (Hidden)', context: ctx(TimeOfDay.Afternoon, Weather.HeavyRain, Season.Fall) },
    ];

    for (const { context } of scenarios) {
      const m = engine.evaluateSpawnRules(context);
      const adjustedInterval = baseInterval / m.spawnRateMultiplier;
      expect(m, 'Modifier should be generated for all scenarios').not.toBeNull();
      expect(adjustedInterval, 'Adjusted interval must be positive').toBeGreaterThan(0);
    }
  });

  it('Scenario_PlayerExperience_DynamicWeatherChanges', () => {
    const m1 = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.Clear, Season.Spring));
    const m2 = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.LightRain, Season.Spring));
    const m3 = engine.evaluateSpawnRules(ctx(TimeOfDay.Morning, Weather.PostRain, Season.Spring));

    expect(m1.spawnRateMultiplier, 'Clear weather should be more active than rainy').toBeGreaterThan(m2.spawnRateMultiplier);
    expect(m3.spawnRateMultiplier, 'PostRain should be the most active').toBeGreaterThan(m1.spawnRateMultiplier);
    expect(m3.groupSize, 'PostRain swarms should be larger than regular flocks').toBeGreaterThan(m1.groupSize);
  });
});
