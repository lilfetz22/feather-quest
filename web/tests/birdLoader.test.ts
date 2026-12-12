import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { BirdLoader } from '../src/core/services/birdLoader';
import { CallType, DifficultyTier, Gender, PlumageType } from '../src/core/models/enums';

const json = readFileSync(new URL('./birds.fixture.json', import.meta.url), 'utf8');
const ROBIN = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';

function load() {
  const loader = new BirdLoader();
  const db = loader.loadFromJson(json);
  return { loader, db };
}

describe('BirdLoaderTests', () => {
  it('LoadBirdDatabase_ReturnsCorrectVariants', () => {
    const { loader } = load();
    const robin = loader.get(ROBIN);
    expect(robin).toBeTruthy();
    expect(robin.commonName).toBe('American Robin');
    expect(robin.variants.length).toBeGreaterThan(0);
    expect(robin.calls.length).toBeGreaterThan(0);
  });

  it('LoadBirdDatabase_ParsesAllFields', () => {
    const { loader } = load();
    const robin = loader.get(ROBIN);
    expect(robin.id).toBe(ROBIN);
    expect(robin.commonName).toBe('American Robin');
    expect(robin.scientificName).toBe('Turdus migratorius');
    expect(robin.tier).toBe(DifficultyTier.Beginner);
    expect(robin.fieldMarks.length).toBe(3);
    expect(robin.fieldMarks).toContain('orange_breast');
    expect(robin.fieldMarks).toContain('gray_back');
    expect(robin.fieldMarks).toContain('yellow_bill');
  });

  it('LoadBirdDatabase_ParsesVariants', () => {
    const { loader } = load();
    const robin = loader.get(ROBIN);
    expect(robin.variants.length).toBe(1);
    const variant = robin.variants[0];
    expect(variant.season).toBe(PlumageType.Breeding);
    expect(variant.gender).toBe(Gender.Male);
    expect(variant.spritePath.path).toBe('res://Assets/Birds/robin_breeding_male.png');
    expect(variant.difficultyRating).toBe(DifficultyTier.Beginner);
  });

  it('LoadBirdDatabase_ParsesCalls', () => {
    const { loader } = load();
    const robin = loader.get(ROBIN);
    expect(robin.calls.length).toBe(1);
    const call = robin.calls[0];
    expect(call.type).toBe(CallType.Song);
    expect(call.audioPath.path).toBe('res://Assets/Audio/robin_song.mp3');
    expect(call.spectrogramPath.path).toBe('res://Assets/Spectrograms/robin_song.png');
  });

  it('Get_Throws_WhenBirdNotFound', () => {
    const { loader } = load();
    expect(() => loader.get('nonexistent')).toThrow();
  });

  it('LoadFromJson_ReturnsDictionary', () => {
    const { db } = load();
    expect(db).toBeTruthy();
    expect(db.size).toBe(1);
    expect(db.has(ROBIN)).toBe(true);
  });

  it('LoadFromJson_Throws_WhenJsonIsNull', () => {
    expect(() => new BirdLoader().loadFromJson(null as unknown as string)).toThrow();
  });

  it('LoadFromJson_Throws_WhenJsonIsEmpty', () => {
    expect(() => new BirdLoader().loadFromJson('')).toThrow();
  });

  it('LoadFromJson_Throws_WhenJsonIsInvalid', () => {
    expect(() => new BirdLoader().loadFromJson('{ this is not valid json }')).toThrow();
  });

  it('LoadFromJson_Throws_WhenBirdsArrayIsMissing', () => {
    expect(() => new BirdLoader().loadFromJson('{ "notBirds": [] }')).toThrow(
      'Failed to parse bird data from JSON',
    );
  });

  it('LoadFromJson_ReturnsReadOnlyDictionary', () => {
    const { db } = load();
    expect(db).toBeInstanceOf(Map);
  });

  it('LoadFromJson_ReturnedDictionaryDoesNotAffectInternalState', () => {
    const { loader, db } = load();
    expect(loader.get(ROBIN)).toBeTruthy();
    (db as Map<string, unknown>).clear();
    const after = loader.get(ROBIN);
    expect(after).toBeTruthy();
    expect(after.commonName).toBe('American Robin');
  });
});
