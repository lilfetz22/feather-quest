import type { Vector2Simple } from '../models/vector';
import { magnitude } from '../models/vector';

/** Maximum possible distance from center to corner (sqrt(2)). */
const MAX_DISTANCE = 1.41421356;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Binocular sway offset at a given time. Two sine waves at different frequencies
 * on X and Y give an organic hand-shake instead of a circle.
 *
 * @param elapsedTime Seconds since the encounter started.
 * @param stability 0.0 = maximum sway, 1.0 = no sway.
 * @param swayAmplitude Maximum sway in normalized units.
 */
export function calculateSway(elapsedTime: number, stability: number, swayAmplitude = 0.2): Vector2Simple {
  const instability = 1.0 - clamp01(stability);
  const freqX = 1.5;
  const freqY = 2.0;

  return {
    x: Math.sin(elapsedTime * freqX) * swayAmplitude * instability,
    y: Math.sin(elapsedTime * freqY) * swayAmplitude * instability,
  };
}

/**
 * Photo quality from reticle position and stability.
 * quality = clamp01((1 - max(0, normalizedDistance - centerTolerance)) * stabilityAvg)
 *
 * @param finalReticlePos Reticle position at capture, centered on (0, 0).
 * @param stabilityAvg Average stability during the encounter, 0..1.
 * @param centerTolerance Distance from center still treated as perfect, 0..1.
 */
export function calculatePhotoQuality(
  finalReticlePos: Vector2Simple,
  stabilityAvg: number,
  centerTolerance = 0.0,
): number {
  const stability = clamp01(stabilityAvg);
  const tolerance = clamp01(centerTolerance);
  const normalizedDistance = magnitude(finalReticlePos) / MAX_DISTANCE;
  const adjustedDistance = Math.max(0, normalizedDistance - tolerance);

  return clamp01((1.0 - adjustedDistance) * stability);
}
