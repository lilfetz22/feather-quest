/** Engine-agnostic 2D vector used by the sway and quality math. */
export interface Vector2Simple {
  x: number;
  y: number;
}

export function magnitude(v: Vector2Simple): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}
