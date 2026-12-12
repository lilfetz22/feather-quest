import { describe, it, expect } from 'vitest';
import { WorldContext } from '../src/core/models/worldContext';
import { Season, TimeOfDay, Weather } from '../src/core/models/enums';

const near = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThan(tol);

function make(timeOfDay: TimeOfDay, weather: Weather, season: Season): WorldContext {
  const c = new WorldContext({ timeOfDay, weather, season });
  c.recalculateFactors();
  return c;
}

describe('WorldContextTests', () => {
  it('WorldContext_ClearMorning_FullVisibility', () => {
    const c = make(TimeOfDay.Morning, Weather.Clear, Season.Spring);
    near(c.visibility, 1.0, 0.01);
    near(c.difficultyMultiplier, 1.0, 0.1);
  });

  it('WorldContext_FoggyDusk_LowVisibilityHighMultiplier', () => {
    const c = make(TimeOfDay.Dusk, Weather.Fog, Season.Fall);
    expect(c.visibility).toBeLessThan(0.3);
    expect(c.difficultyMultiplier).toBeGreaterThan(1.5);
  });

  it('WorldContext_NightTime_VeryLowVisibility', () => {
    const c = make(TimeOfDay.Night, Weather.Clear, Season.Winter);
    near(c.visibility, 0.2, 0.01);
    expect(c.difficultyMultiplier).toBeGreaterThan(1.5);
  });

  it('WorldContext_HeavyRainAtDawn_ModerateVisibility', () => {
    const c = make(TimeOfDay.Dawn, Weather.HeavyRain, Season.Spring);
    near(c.visibility, 0.3, 0.01);
    expect(c.difficultyMultiplier).toBeGreaterThan(1.5);
  });

  it('WorldContext_PartlyCloudyAfternoon_GoodVisibility', () => {
    const c = make(TimeOfDay.Afternoon, Weather.PartlyCloudy, Season.Summer);
    near(c.visibility, 0.9, 0.01);
    near(c.difficultyMultiplier, 1.1, 0.1);
  });

  it('WorldContext_MiddayInSnow_ReducedVisibility', () => {
    const c = make(TimeOfDay.Midday, Weather.Snow, Season.Winter);
    near(c.visibility, 0.6, 0.01);
    near(c.difficultyMultiplier, 1.4, 0.1);
  });

  it('WorldContext_PostRainMorning_FullVisibility', () => {
    const c = make(TimeOfDay.Morning, Weather.PostRain, Season.Spring);
    near(c.visibility, 1.0, 0.01);
    near(c.difficultyMultiplier, 1.0, 0.1);
  });

  it('WorldContext_OvercastDusk_ModeratelyLowVisibility', () => {
    const c = make(TimeOfDay.Dusk, Weather.Overcast, Season.Fall);
    near(c.visibility, 0.425, 0.01);
    expect(c.difficultyMultiplier).toBeGreaterThan(1.5);
  });

  it('WorldContext_DifficultyMultiplierNeverLessThanOne', () => {
    const conditions: [TimeOfDay, Weather][] = [
      [TimeOfDay.Morning, Weather.Clear],
      [TimeOfDay.Afternoon, Weather.PartlyCloudy],
      [TimeOfDay.Midday, Weather.PostRain],
    ];
    for (const [time, weather] of conditions) {
      const c = make(time, weather, Season.Summer);
      expect(c.difficultyMultiplier, `Multiplier should be >= 1.0 for ${time} and ${weather}`).toBeGreaterThanOrEqual(1.0);
    }
  });

  it('WorldContext_SerializesToJson', () => {
    const context = new WorldContext({
      timeOfDay: TimeOfDay.Afternoon,
      weather: Weather.PartlyCloudy,
      season: Season.Summer,
      currentDate: new Date(2026, 5, 15, 14, 30, 0),
    });
    context.visibility = 0.9;
    context.difficultyMultiplier = 1.1;

    const json = JSON.stringify(context);
    const parsed = JSON.parse(json);
    const deserialized = new WorldContext({
      timeOfDay: parsed.timeOfDay,
      weather: parsed.weather,
      season: parsed.season,
      currentDate: parsed.currentDate ? new Date(parsed.currentDate) : null,
    });
    deserialized.visibility = parsed.visibility;
    deserialized.difficultyMultiplier = parsed.difficultyMultiplier;

    expect(deserialized).not.toBeNull();
    expect(deserialized.timeOfDay).toBe(context.timeOfDay);
    expect(deserialized.weather).toBe(context.weather);
    expect(deserialized.season).toBe(context.season);
    near(deserialized.visibility, context.visibility, 0.01);
    near(deserialized.difficultyMultiplier, context.difficultyMultiplier, 0.01);
    expect(deserialized.currentDate!.getTime()).toBe(context.currentDate!.getTime());
  });

  it('WorldContext_SerializesWithNullDate', () => {
    const context = new WorldContext({
      timeOfDay: TimeOfDay.Dawn,
      weather: Weather.Fog,
      season: Season.Winter,
      currentDate: null,
    });
    const parsed = JSON.parse(JSON.stringify(context));
    expect(parsed).not.toBeNull();
    expect(parsed.timeOfDay).toBe(context.timeOfDay);
    expect(parsed.weather).toBe(context.weather);
    expect(parsed.season).toBe(context.season);
    expect(parsed.currentDate).toBeNull();
  });

  it('WorldContext_AllTimeOfDayValues_ProduceValidVisibility', () => {
    for (const timeOfDay of Object.values(TimeOfDay)) {
      const c = make(timeOfDay, Weather.Clear, Season.Spring);
      expect(c.visibility, `Visibility should be >= 0.0 for ${timeOfDay}`).toBeGreaterThanOrEqual(0.0);
      expect(c.visibility, `Visibility should be <= 1.0 for ${timeOfDay}`).toBeLessThanOrEqual(1.0);
    }
  });

  it('WorldContext_AllWeatherValues_ProduceValidVisibility', () => {
    for (const weather of Object.values(Weather)) {
      const c = make(TimeOfDay.Morning, weather, Season.Spring);
      expect(c.visibility, `Visibility should be >= 0.0 for ${weather}`).toBeGreaterThanOrEqual(0.0);
      expect(c.visibility, `Visibility should be <= 1.0 for ${weather}`).toBeLessThanOrEqual(1.0);
    }
  });

  it('WorldContext_WorstConditions_LowestVisibility', () => {
    const c = make(TimeOfDay.Night, Weather.Fog, Season.Winter);
    near(c.visibility, 0.06, 0.01);
    expect(c.difficultyMultiplier).toBeGreaterThan(1.9);
  });

  it('WorldContext_WindyConditions_NormalVisibility', () => {
    const c = make(TimeOfDay.Afternoon, Weather.Windy, Season.Fall);
    near(c.visibility, 0.9, 0.01);
  });

  it('WorldContext_LightRainMidday_ModerateVisibility', () => {
    const c = make(TimeOfDay.Midday, Weather.LightRain, Season.Summer);
    near(c.visibility, 0.7, 0.01);
    near(c.difficultyMultiplier, 1.3, 0.1);
  });
});
