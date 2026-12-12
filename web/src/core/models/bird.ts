import { CallType, DifficultyTier, Gender, PlumageType } from './enums';

export interface AssetReference {
  path: string;
}

export interface PlumageVariant {
  season: PlumageType;
  gender: Gender;
  spritePath: AssetReference;
  difficultyRating: DifficultyTier;
}

export interface BirdCall {
  type: CallType;
  audioPath: AssetReference;
  spectrogramPath: AssetReference;
}

export interface BirdDefinition {
  id: string;
  commonName: string;
  scientificName: string;
  tier: DifficultyTier;
  fieldMarks: string[];
  variants: PlumageVariant[];
  calls: BirdCall[];
}
