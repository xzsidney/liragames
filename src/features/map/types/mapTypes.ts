import type {
  ActiveIdleMissionResponse,
  CharacterDetail,
} from '@/features/character/types/characterDetail';

export interface MapPoint {
  x: number;
  y: number;
}

export interface ResponsiveMapPoint {
  desktop: MapPoint;
  mobile: MapPoint;
}

export type NocturnaZoneSlug =
  | 'zona-norte'
  | 'zona-oeste'
  | 'zona-central'
  | 'zona-leste'
  | 'zona-sul';

export interface NocturnaZoneConfig {
  id: NocturnaZoneSlug;
  name: string;
  color: string;
  glow: string;
  desktopImage: string;
  mobileImage: string;
  description: string;
  macro: ResponsiveMapPoint;
  districtCoords: Record<string, ResponsiveMapPoint>;
}

export interface TransitCalculationResponse {
  fromLocationName: string;
  toLocationName: string;
  transitMinutesInGame: number;
  isSameDistrict: boolean;
  isSameZone: boolean;
}

export interface StartReconResponse {
  success: boolean;
  message: string;
  activeMission: ActiveIdleMissionResponse;
}

export type HotelTierStars = 1 | 2 | 3 | 4 | 5;

export interface HotelTierDefinition {
  stars: HotelTierStars;
  name: string;
  cost: number;
  willpowerHeal: number;
  hungerBonus: number;
  description: string;
}

export interface BookHotelResponse {
  success: boolean;
  message: string;
  hotelName: string;
  moneySpent: number;
  willpowerHealed: number;
  hungerReduced: number;
  character: CharacterDetail;
}

export interface HuntSewerRatsResponse {
  success: boolean;
  message: string;
  hungerReduced: boolean;
  diceRolls: number[];
  successes: number;
  character: CharacterDetail;
}

export type EmergencyShelterType =
  | 'GO_HOME'
  | 'BUY_MOTEL'
  | 'BREACH_SEWER'
  | 'ALLY_HAVEN';

export interface TakeEmergencyShelterResponse {
  success: boolean;
  message: string;
  damageTaken: number;
  moneySpent: number;
  character: CharacterDetail;
}
