import { describe, it, expect } from 'vitest';
import { calculatePhotoQuality } from '../src/core/logic/focusCalculator';

const near = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('PhotoQualityTests', () => {
  it('CalculatePhotoQuality_CenteredAndStable_ReturnsOne', () => {
    near(calculatePhotoQuality({ x: 0, y: 0 }, 1.0), 1.0, 0.01);
  });

  it('CalculatePhotoQuality_CenteredButUnstable_ReturnsZero', () => {
    near(calculatePhotoQuality({ x: 0, y: 0 }, 0.0), 0.0, 0.01);
  });

  it('CalculatePhotoQuality_OffCenterAndStable_ReturnsDegradedScore', () => {
    const q = calculatePhotoQuality({ x: 0.5, y: 0.5 }, 1.0);
    expect(q).toBeGreaterThan(0.0);
    expect(q).toBeLessThan(1.0);
  });

  it('CalculatePhotoQuality_CornerPosition_ReturnsLowScore', () => {
    expect(calculatePhotoQuality({ x: 1.0, y: 1.0 }, 1.0)).toBeLessThan(0.4);
  });

  it('CalculatePhotoQuality_WithTolerance_AllowsSlightlyOffCenter', () => {
    expect(calculatePhotoQuality({ x: 0.1, y: 0.1 }, 1.0, 0.15)).toBeGreaterThan(0.9);
  });

  it('CalculatePhotoQuality_HalfStability_ReturnsHalfQuality', () => {
    near(calculatePhotoQuality({ x: 0, y: 0 }, 0.5), 0.5, 0.01);
  });

  it('CalculatePhotoQuality_InvalidStability_ClampedToValidRange', () => {
    near(calculatePhotoQuality({ x: 0, y: 0 }, -0.5), 0.0, 0.01);
    near(calculatePhotoQuality({ x: 0, y: 0 }, 1.5), 1.0, 0.01);
  });

  it('CalculatePhotoQuality_DegradationIsMonotonic', () => {
    const q1 = calculatePhotoQuality({ x: 0.0, y: 0.0 }, 1.0);
    const q2 = calculatePhotoQuality({ x: 0.3, y: 0.0 }, 1.0);
    const q3 = calculatePhotoQuality({ x: 0.6, y: 0.0 }, 1.0);
    const q4 = calculatePhotoQuality({ x: 1.0, y: 0.0 }, 1.0);
    expect(q1).toBeGreaterThan(q2);
    expect(q2).toBeGreaterThan(q3);
    expect(q3).toBeGreaterThan(q4);
  });

  it('CalculatePhotoQuality_EdgePosition_HandlesGracefully', () => {
    const q = calculatePhotoQuality({ x: 1.0, y: 0.0 }, 1.0);
    expect(q).toBeGreaterThanOrEqual(0.0);
    expect(q).toBeLessThanOrEqual(1.0);
  });

  it('CalculatePhotoQuality_BronzeTierThreshold', () => {
    expect(calculatePhotoQuality({ x: 0.9, y: 0.9 }, 1.0)).toBeLessThan(0.4);
  });

  it('CalculatePhotoQuality_SilverTierThreshold', () => {
    const q = calculatePhotoQuality({ x: 0.4, y: 0.4 }, 1.0);
    expect(q).toBeGreaterThan(0.4);
    expect(q).toBeLessThan(0.7);
  });

  it('CalculatePhotoQuality_GoldTierThreshold', () => {
    expect(calculatePhotoQuality({ x: 0.1, y: 0.1 }, 1.0)).toBeGreaterThanOrEqual(0.7);
  });

  it('CalculatePhotoQuality_CombinedFactors_RealisticScenario', () => {
    const q = calculatePhotoQuality({ x: 0.2, y: 0.15 }, 0.85);
    expect(q).toBeGreaterThan(0.5);
    expect(q).toBeLessThan(0.95);
  });

  it('CalculatePhotoQuality_NeverExceedsOne', () => {
    expect(calculatePhotoQuality({ x: 0.0, y: 0.0 }, 1.0, 0.5)).toBeLessThanOrEqual(1.0);
  });

  it('CalculatePhotoQuality_ToleranceAffectsScore', () => {
    const none = calculatePhotoQuality({ x: 0.15, y: 0.15 }, 1.0, 0.0);
    const withTol = calculatePhotoQuality({ x: 0.15, y: 0.15 }, 1.0, 0.2);
    expect(withTol).toBeGreaterThan(none);
  });

  it('CalculatePhotoQuality_NegativeCoordinates_WorksCorrectly', () => {
    const neg = calculatePhotoQuality({ x: -0.5, y: -0.5 }, 1.0);
    const pos = calculatePhotoQuality({ x: 0.5, y: 0.5 }, 1.0);
    near(neg, pos, 0.01);
  });
});
