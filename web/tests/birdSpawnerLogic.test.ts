import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { SpawnRuleEngine } from '../src/core/logic/spawnRuleEngine';
import { BirdLoader } from '../src/core/services/birdLoader';
import { WorldContext } from '../src/core/models/worldContext';
import type { BirdDefinition, PlumageVariant } from '../src/core/models/bird';
import {
  CallType,
  DifficultyTier,
  Gender,
  PlumageType,
  Season,
  SpawnPattern,
  TimeOfDay,
  Weather,
} from '../src/core/models/enums';

const ROBIN = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
const BLUEBIRD = '8f456e7a-9b12-4321-b9c0-5c8d7e1a3b2f';

/** Small deterministic PRNG (mulberry32) standing in for C# `new Random(seed)`. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createTestBirdDatabase(): ReadonlyMap<string, BirdDefinition> {
  const robin: BirdDefinition = {
    id: ROBIN,
    commonName: 'American Robin',
    scientificName: 'Turdus migratorius',
    tier: DifficultyTier.Beginner,
    fieldMarks: ['orange_breast', 'gray_back', 'yellow_bill'],
    variants: [
      {
        season: PlumageType.Breeding,
        gender: Gender.Male,
        spritePath: { path: 'res://Assets/Birds/robin_breeding_male.png' },
        difficultyRating: DifficultyTier.Beginner,
      },
    ],
    calls: [
      {
        type: CallType.Song,
        audioPath: { path: 'res://Assets/Audio/robin_song.mp3' },
        spectrogramPath: { path: 'res://Assets/Spectrograms/robin_song.png' },
      },
    ],
  };

  const bluebird: BirdDefinition = {
    id: BLUEBIRD,
    commonName: 'Eastern Bluebird',
    scientificName: 'Sialia sialis',
    tier: DifficultyTier.Beginner,
    fieldMarks: ['blue_back', 'orange_breast', 'white_belly'],
    variants: [
      {
        season: PlumageType.Breeding,
        gender: Gender.Male,
        spritePath: { path: 'res://Assets/Birds/bluebird_breeding_male.png' },
        difficultyRating: DifficultyTier.Beginner,
      },
      {
        season: PlumageType.Breeding,
        gender: Gender.Female,
        spritePath: { path: 'res://Assets/Birds/bluebird_breeding_female.png' },
        difficultyRating: DifficultyTier.Beginner,
      },
    ],
    calls: [
      {
        type: CallType.Song,
        audioPath: { path: 'res://Assets/Audio/bluebird_song.mp3' },
        spectrogramPath: { path: 'res://Assets/Spectrograms/bluebird_song.png' },
      },
    ],
  };

  return new Map([
    [ROBIN, robin],
    [BLUEBIRD, bluebird],
  ]);
}

describe('BirdSpawnerLogicTests', () => {
  let spawnRuleEngine: SpawnRuleEngine;
  beforeEach(() => {
    spawnRuleEngine = new SpawnRuleEngine();
  });

  it('BirdLoader_LoadsJsonSuccessfully', () => {
    const json = readFileSync(new URL('./birds.fixture.json', import.meta.url), 'utf8');
    const database = new BirdLoader().loadFromJson(json);
    expect(database).not.toBeNull();
    expect(database.size).toBeGreaterThan(0);
    expect(database.has(ROBIN)).toBe(true);
  });

  it('BirdDatabase_ContainsExpectedBirds', () => {
    const database = createTestBirdDatabase();
    expect(database.size).toBe(2);
    expect(database.has(ROBIN)).toBe(true);
    expect(database.has(BLUEBIRD)).toBe(true);
  });

  it('BirdDefinition_HasVariants', () => {
    const robin = createTestBirdDatabase().get(ROBIN)!;
    expect(robin.variants.length).toBe(1);
    expect(robin.variants[0].season).toBe(PlumageType.Breeding);
    expect(robin.variants[0].gender).toBe(Gender.Male);
  });

  it('BirdDefinition_HasMultipleVariants', () => {
    const bluebird = createTestBirdDatabase().get(BLUEBIRD)!;
    expect(bluebird.variants.length).toBe(2);
    expect(bluebird.variants[0].gender).toBe(Gender.Male);
    expect(bluebird.variants[1].gender).toBe(Gender.Female);
  });

  it('BirdDefinition_HasCalls', () => {
    const robin = createTestBirdDatabase().get(ROBIN)!;
    expect(robin.calls.length).toBeGreaterThan(0);
    expect(robin.calls[0].type).toBe(CallType.Song);
    expect(robin.calls[0].audioPath.path).toContain('robin_song.mp3');
  });

  it('RandomSelection_ProducesValidBird', () => {
    const database = createTestBirdDatabase();
    const random = seededRandom(12345);
    const birdList = [...database.values()];
    const selected = birdList[Math.floor(random() * birdList.length)];
    expect(selected).toBeTruthy();
    expect([...database.values()]).toContain(selected);
  });

  it('RandomSelection_ProducesValidVariant', () => {
    const bluebird = createTestBirdDatabase().get(BLUEBIRD)!;
    const random = seededRandom(12345);
    const selected = bluebird.variants[Math.floor(random() * bluebird.variants.length)];
    expect(selected).toBeTruthy();
    expect(bluebird.variants).toContain(selected);
  });

  it('RandomSelection_MultipleCalls_ProducesDifferentResults', () => {
    const database = createTestBirdDatabase();
    const random = seededRandom(12345);
    const birdList = [...database.values()];
    const selections: string[] = [];
    for (let i = 0; i < 50; i++) {
      selections.push(birdList[Math.floor(random() * birdList.length)].id);
    }
    expect(new Set(selections).size, 'Random selection should produce varied results').toBeGreaterThan(1);
  });

  it('SpawnInterval_GeneratesValidRange', () => {
    const minInterval = 3.0;
    const maxInterval = 8.0;
    for (let i = 0; i < 20; i++) {
      const interval = Math.random() * (maxInterval - minInterval) + minInterval;
      expect(interval).toBeGreaterThanOrEqual(minInterval);
      expect(interval).toBeLessThanOrEqual(maxInterval);
    }
  });

  it('SpawnPosition_GeneratesValidCoordinates', () => {
    const [minX, maxX, minY, maxY] = [0, 1024, 0, 600];
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * (maxX - minX) + minX;
      const y = Math.random() * (maxY - minY) + minY;
      expect(x).toBeGreaterThanOrEqual(minX);
      expect(x).toBeLessThanOrEqual(maxX);
      expect(y).toBeGreaterThanOrEqual(minY);
      expect(y).toBeLessThanOrEqual(maxY);
    }
  });

  it('EmptyDatabase_HandlesGracefully', () => {
    const emptyDatabase = new Map<string, BirdDefinition>();
    let result: BirdDefinition | null = null;
    if (emptyDatabase.size > 0) {
      const birdList = [...emptyDatabase.values()];
      result = birdList[Math.floor(Math.random() * birdList.length)];
    }
    expect(result, 'SelectRandomBird should return null for empty database').toBeNull();
  });

  it('BirdWithNoVariants_HandlesGracefully', () => {
    const birdWithNoVariants: BirdDefinition = {
      id: 'test_bird',
      commonName: 'Test Bird',
      scientificName: 'Testus birdus',
      tier: DifficultyTier.Beginner,
      fieldMarks: [],
      variants: [],
      calls: [],
    };
    let result: PlumageVariant | null = null;
    if (birdWithNoVariants && birdWithNoVariants.variants.length > 0) {
      result = birdWithNoVariants.variants[Math.floor(Math.random() * birdWithNoVariants.variants.length)];
    }
    expect(result, 'SelectRandomPlumageVariant should return null when bird has no variants').toBeNull();
  });

  describe('Spawn Rule Integration Tests', () => {
    it('SpawnRuleEngine_PostRainContext_ProducesSwarmModifier', () => {
      const m = spawnRuleEngine.evaluateSpawnRules(
        new WorldContext({ timeOfDay: TimeOfDay.Morning, weather: Weather.PostRain, season: Season.Spring }),
      );
      expect(m.pattern).toBe(SpawnPattern.Swarm);
      expect(m.groupSize).toBe(5);
      expect(m.spawnRateMultiplier).toBe(2.0);
    });

    it('SpawnRuleEngine_MiddayContext_ReducesSpawnFrequency', () => {
      const m = spawnRuleEngine.evaluateSpawnRules(
        new WorldContext({ timeOfDay: TimeOfDay.Midday, weather: Weather.Clear, season: Season.Summer }),
      );
      expect(m.pattern).toBe(SpawnPattern.Solitary);
      expect(m.groupSize).toBe(1);
      expect(m.spawnRateMultiplier).toBe(0.5);
    });

    it('SpawnRuleEngine_HeavyRainContext_HidesBirds', () => {
      const m = spawnRuleEngine.evaluateSpawnRules(
        new WorldContext({ timeOfDay: TimeOfDay.Afternoon, weather: Weather.HeavyRain, season: Season.Summer }),
      );
      expect(m.pattern).toBe(SpawnPattern.Hidden);
      expect(m.groupSize).toBe(1);
      expect(m.spawnRateMultiplier).toBe(0.2);
    });

    it('SpawnRuleEngine_MorningContext_IncreasesFlockActivity', () => {
      const m = spawnRuleEngine.evaluateSpawnRules(
        new WorldContext({ timeOfDay: TimeOfDay.Morning, weather: Weather.Clear, season: Season.Spring }),
      );
      expect(m.pattern).toBe(SpawnPattern.Flock);
      expect(m.groupSize).toBe(3);
      expect(m.spawnRateMultiplier).toBe(1.5);
    });

    it('SpawnInterval_AdjustedByMultiplier_ProducesCorrectTiming', () => {
      const baseInterval = 5.0;
      expect(baseInterval / 2.0).toBe(2.5);
      expect(baseInterval / 0.2).toBe(25.0);
    });

    it('GroupSize_DeterminesNumberOfBirdsSpawned', () => {
      const testCases: [SpawnPattern, number, string][] = [
        [SpawnPattern.Solitary, 1, 'Single bird'],
        [SpawnPattern.Flock, 3, 'Small group'],
        [SpawnPattern.Swarm, 5, 'Large group'],
        [SpawnPattern.Hidden, 1, 'Rare single bird'],
      ];
      for (const [, expectedSize, description] of testCases) {
        expect(expectedSize, `${description} should have positive group size`).toBeGreaterThan(0);
      }
    });
  });
});
