import { SpawnPattern, TimeOfDay, Weather } from '../models/enums';
import type { WorldContext } from '../models/worldContext';
import { defaultSpawnModifier, type SpawnModifier } from '../models/spawnModifier';

/** Maps world conditions to spawn behavior. Weather rules take priority over time rules. */
export class SpawnRuleEngine {
  evaluateSpawnRules(context: WorldContext): SpawnModifier {
    if (!context) {
      throw new TypeError('context is required');
    }

    return this.weatherRule(context.weather) ?? this.timeRule(context.timeOfDay) ?? defaultSpawnModifier();
  }

  private weatherRule(weather: Weather): SpawnModifier | null {
    switch (weather) {
      // Worms emerge, robins and thrushes swarm
      case Weather.PostRain:
        return { pattern: SpawnPattern.Swarm, spawnRateMultiplier: 2.0, groupSize: 5 };
      // Most birds hidden, challenge increased
      case Weather.HeavyRain:
        return { pattern: SpawnPattern.Hidden, spawnRateMultiplier: 0.2, groupSize: 1 };
      // Waterfowl active, most birds sheltering
      case Weather.LightRain:
        return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 0.5, groupSize: 1 };
      // Severely reduced visibility, birds less active
      case Weather.Fog:
        return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 0.4, groupSize: 1 };
      // Limited species, reduced activity
      case Weather.Snow:
        return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 0.6, groupSize: 1 };
      // Birds hunkered down, erratic flight
      case Weather.Windy:
        return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 0.7, groupSize: 1 };
      default:
        return null;
    }
  }

  private timeRule(timeOfDay: TimeOfDay): SpawnModifier | null {
    switch (timeOfDay) {
      // Peak birding time, high activity
      case TimeOfDay.Dawn:
      case TimeOfDay.Morning:
        return { pattern: SpawnPattern.Flock, spawnRateMultiplier: 1.5, groupSize: 3 };
      // Reduced activity, raptors hunting
      case TimeOfDay.Midday:
        return { pattern: SpawnPattern.Solitary, spawnRateMultiplier: 0.5, groupSize: 1 };
      // Second activity peak
      case TimeOfDay.Dusk:
        return { pattern: SpawnPattern.Flock, spawnRateMultiplier: 1.3, groupSize: 2 };
      // Owls and nightjars only
      case TimeOfDay.Night:
        return { pattern: SpawnPattern.Hidden, spawnRateMultiplier: 0.3, groupSize: 1 };
      default:
        return null;
    }
  }
}
