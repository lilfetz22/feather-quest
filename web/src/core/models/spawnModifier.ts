import { SpawnPattern } from './enums';

/** Spawn behavior returned by SpawnRuleEngine. */
export interface SpawnModifier {
  pattern: SpawnPattern;
  /** 1.0 = normal, 0.5 = half rate, 2.0 = double rate. */
  spawnRateMultiplier: number;
  /** 1 for Solitary, 2-4 for Flock, 5+ for Swarm. */
  groupSize: number;
}

export function defaultSpawnModifier(): SpawnModifier {
  return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 1.0, groupSize: 1 };
}
