// Enum values match the C# enum names so JSON string values parse directly.

export enum PlumageType {
  Breeding = 'Breeding',
  NonBreeding = 'NonBreeding',
  Molting = 'Molting',
  Juvenile = 'Juvenile',
}

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Unknown = 'Unknown',
}

export enum CallType {
  Song = 'Song',
  Call = 'Call',
  Alarm = 'Alarm',
  Flight = 'Flight',
}

export enum DifficultyTier {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Advanced = 'Advanced',
  Expert = 'Expert',
}

/** Breeding cycle and year period that affect plumage and migration. */
export enum Season {
  Spring = 'Spring',
  Summer = 'Summer',
  Fall = 'Fall',
  Winter = 'Winter',
}

export enum TimeOfDay {
  Dawn = 'Dawn',
  Morning = 'Morning',
  Midday = 'Midday',
  Afternoon = 'Afternoon',
  Dusk = 'Dusk',
  Night = 'Night',
}

export enum Weather {
  Clear = 'Clear',
  PartlyCloudy = 'PartlyCloudy',
  Overcast = 'Overcast',
  LightRain = 'LightRain',
  HeavyRain = 'HeavyRain',
  PostRain = 'PostRain',
  Fog = 'Fog',
  Snow = 'Snow',
  Windy = 'Windy',
}

export enum SpawnPattern {
  Solitary = 'Solitary',
  Flock = 'Flock',
  Swarm = 'Swarm',
  Hidden = 'Hidden',
}
