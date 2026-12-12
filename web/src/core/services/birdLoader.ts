import type { BirdDefinition } from '../models/bird';

/** Parses bird definitions from JSON and looks them up by ID. */
export class BirdLoader {
  private readonly birds = new Map<string, BirdDefinition>();

  /**
   * Parses JSON shaped as `{ "birds": [...] }` and replaces the database contents.
   * @throws Error if the input is empty or has no `birds` array.
   */
  loadFromJson(json: string): ReadonlyMap<string, BirdDefinition> {
    if (!json) {
      throw new Error('JSON content cannot be null or empty');
    }

    const data = JSON.parse(json) as { birds?: BirdDefinition[] };
    if (!Array.isArray(data.birds)) {
      throw new Error('Failed to parse bird data from JSON');
    }

    this.birds.clear();
    for (const bird of data.birds) {
      this.birds.set(bird.id, bird);
    }

    return new Map(this.birds);
  }

  /** @throws Error if no bird with this ID is loaded. */
  get(birdId: string): BirdDefinition {
    const bird = this.birds.get(birdId);
    if (!bird) {
      throw new Error(`Bird with ID '${birdId}' not found in database`);
    }
    return bird;
  }
}
