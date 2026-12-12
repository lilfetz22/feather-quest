import { describe, it, expect } from 'vitest';
import { calculateSway } from '../src/core/logic/focusCalculator';

describe('FocusCalculatorTests', () => {
  it('CalculateSway_FullStability_ReturnsMinimalSway', () => {
    const sway = calculateSway(1.0, 1.0);
    expect(Math.abs(sway.x)).toBeLessThan(0.01);
    expect(Math.abs(sway.y)).toBeLessThan(0.01);
  });

  it('CalculateSway_NoStability_ReturnsMaximumSway', () => {
    const sway = calculateSway(1.0, 0.0, 0.2);
    expect(Math.abs(sway.x)).toBeGreaterThan(0.1);
    expect(Math.abs(sway.y)).toBeGreaterThan(0.1);
  });

  it('CalculateSway_SameInputs_ReturnsSameOutput', () => {
    const sway1 = calculateSway(5.0, 0.5);
    const sway2 = calculateSway(5.0, 0.5);
    expect(sway1.x).toBe(sway2.x);
    expect(sway1.y).toBe(sway2.y);
  });

  it('CalculateSway_DifferentTimes_ProducesDifferentSway', () => {
    const sway1 = calculateSway(0.0, 0.5);
    const sway2 = calculateSway(1.0, 0.5);
    expect(sway1.x).not.toBe(sway2.x);
    expect(sway1.y).not.toBe(sway2.y);
  });

  it('CalculateSway_MediumStability_ProducesModerateSwayComparison', () => {
    const low = calculateSway(1.0, 0.2);
    const high = calculateSway(1.0, 0.8);
    expect(Math.abs(low.x)).toBeGreaterThan(Math.abs(high.x));
    expect(Math.abs(low.y)).toBeGreaterThan(Math.abs(high.y));
  });

  it('CalculateSway_XAndYAxesIndependent', () => {
    const sway = calculateSway(1.0, 0.5);
    expect(sway.x).not.toBe(sway.y);
  });

  it('CalculateSway_CustomAmplitude_AffectsSwayMagnitude', () => {
    const small = calculateSway(1.0, 0.0, 0.1);
    const large = calculateSway(1.0, 0.0, 0.5);
    expect(Math.abs(large.x)).toBeGreaterThan(Math.abs(small.x));
    expect(Math.abs(large.y)).toBeGreaterThan(Math.abs(small.y));
  });

  it('CalculateSway_StabilityBelowZero_ClampedToZero', () => {
    const invalid = calculateSway(1.0, -0.5);
    const valid = calculateSway(1.0, 0.0);
    expect(invalid.x).toBe(valid.x);
    expect(invalid.y).toBe(valid.y);
  });

  it('CalculateSway_StabilityAboveOne_ClampedToOne', () => {
    const invalid = calculateSway(1.0, 1.5);
    const valid = calculateSway(1.0, 1.0);
    expect(invalid.x).toBe(valid.x);
    expect(invalid.y).toBe(valid.y);
  });

  it('CalculateSway_ZeroTime_ReturnsZeroSway', () => {
    const sway = calculateSway(0.0, 0.0);
    expect(Math.abs(sway.x)).toBeLessThan(0.0001);
    expect(Math.abs(sway.y)).toBeLessThan(0.0001);
  });

  it('CalculateSway_SmoothContinuousMovement', () => {
    const stability = 0.5;
    const dt = 0.1;
    const s1 = calculateSway(0.0, stability);
    const s2 = calculateSway(dt, stability);
    const s3 = calculateSway(dt * 2, stability);
    expect(Math.abs(s2.x - s1.x)).toBeLessThan(0.2);
    expect(Math.abs(s3.x - s2.x)).toBeLessThan(0.2);
    expect(Math.abs(s2.y - s1.y)).toBeLessThan(0.2);
    expect(Math.abs(s3.y - s2.y)).toBeLessThan(0.2);
  });
});
