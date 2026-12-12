import { Season, TimeOfDay, Weather } from './enums';

const TIME_VISIBILITY: Record<TimeOfDay, number> = {
  [TimeOfDay.Dawn]: 0.6,
  [TimeOfDay.Morning]: 1.0,
  [TimeOfDay.Midday]: 1.0,
  [TimeOfDay.Afternoon]: 0.9,
  [TimeOfDay.Dusk]: 0.5,
  [TimeOfDay.Night]: 0.2,
};

const WEATHER_VISIBILITY: Record<Weather, number> = {
  [Weather.Fog]: 0.3,
  [Weather.HeavyRain]: 0.5,
  [Weather.LightRain]: 0.7,
  [Weather.Snow]: 0.6,
  [Weather.Overcast]: 0.85,
  [Weather.PartlyCloudy]: 1.0,
  [Weather.Clear]: 1.0,
  [Weather.PostRain]: 1.0,
  [Weather.Windy]: 1.0,
};

/** Current environmental conditions that drive spawns and difficulty. */
export class WorldContext {
  timeOfDay: TimeOfDay;
  weather: Weather;
  season: Season;
  /** 0.0 = no visibility, 1.0 = perfect visibility. Set by recalculateFactors(). */
  visibility = 0;
  /** Risk/reward multiplier. Set by recalculateFactors(). */
  difficultyMultiplier = 0;
  currentDate: Date | null;

  constructor(init: { timeOfDay: TimeOfDay; weather: Weather; season: Season; currentDate?: Date | null }) {
    this.timeOfDay = init.timeOfDay;
    this.weather = init.weather;
    this.season = init.season;
    this.currentDate = init.currentDate ?? null;
  }

  /** Recalculates visibility and difficulty. Call after changing timeOfDay or weather. */
  recalculateFactors(): void {
    const timeVisibility = TIME_VISIBILITY[this.timeOfDay] ?? 1.0;
    const weatherVisibility = WEATHER_VISIBILITY[this.weather] ?? 1.0;

    this.visibility = timeVisibility * weatherVisibility;
    this.difficultyMultiplier = Math.max(1.0, 2.0 - this.visibility);
  }
}
